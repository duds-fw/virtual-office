'use strict';
/**
 * ecosystem.js — the employees' living communication layer.
 *
 * This module owns one thing: a conversation turn is a real OpenCode turn.
 * Nothing here writes an employee's answer; every reply comes back from the
 * employee's own session through opencode-bridge.js, is recorded in the
 * conversation (comm-orchestrator.js), and only then is it published.
 *
 * It connects the pieces the office already has:
 *
 *   employee-registry  who works here, and which session is theirs
 *   opencode-bridge    the runtime that answers as them
 *   slack-bridge       the human surface (#foundry / #harbor)
 *   comm-orchestrator  conversation state, caps, loop guards, audit
 *   memory-store       private, office and cross-office memory
 *   interoffice        the signed exchange to the other office
 *
 * Rules kept here:
 *   - one session per employee, never another employee's;
 *   - one turn per employee at a time (serialised), capped per hour;
 *   - an employee may only do what its communication policy allows;
 *   - cross-office traffic is a signed envelope with a hop budget, never a
 *     direct call into the other office;
 *   - cross-office memory is written only for projects really linked across
 *     the two offices, and only by their participants;
 *   - proactive turns fire on a changed board, never on a timer alone, and
 *     the employee decides whether anyone needs to hear about it.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { AsyncLocalStorage } = require('async_hooks');
const ctx = require('./office-context');

/** Envelope kinds this module owns on the interoffice exchange. */
const ECOSYSTEM_MESSAGE_KINDS = new Set(['employee_message', 'meeting_turn', 'task_delegation', 'task_delegation_result']);
/** Action kinds an employee answer may request. */
const ACTION_KINDS = new Set(['delegate_task', 'message_employee', 'report_blocker', 'share_memory', 'escalate']);
const DEFAULT_MODEL = { providerID: 'kiro', id: 'claude-haiku-4.5' };
const SEEN_LIMIT = 5000;
const SEEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
function makeId(prefix) { return `${prefix}_${crypto.randomBytes(6).toString('hex')}`; }
function errorText(e) { return String((e && e.message) || e).slice(0, 300); }
function clip(value, max) { const s = typeof value === 'string' ? value : JSON.stringify(value); return s && s.length > max ? `${s.slice(0, max)}…` : (s || ''); }
function normalize(name) { return String(name || '').trim().toLowerCase(); }

/**
 * Pull the machine-readable tail off an employee answer: the last
 * `ACTION: {json}` line and a `STATUS: done|continue` line. Everything else
 * is the reply the employee meant a person to read.
 */
function parseAnswer(text) {
  const kept = [];
  let action = null;
  let actionError = null;
  let status = null;
  for (const line of String(text || '').split('\n')) {
    const a = line.match(/^\s*ACTION:\s*(\{.*\})\s*$/);
    if (a) {
      try { const parsed = JSON.parse(a[1]); if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) action = parsed; else actionError = 'action must be an object'; }
      catch (e) { actionError = 'action is not valid JSON'; }
      continue;
    }
    const s = line.match(/^\s*STATUS:\s*(done|continue)\s*$/i);
    if (s) { status = s[1].toLowerCase(); continue; }
    kept.push(line);
  }
  return { reply: kept.join('\n').trim(), action, actionError, status };
}

function createEcosystem(options = {}) {
  const officeId = options.officeId || ctx.OFFICE_ID;
  const officeName = options.officeName || ctx.OFFICE_NAME;
  const peer = options.peerOffice || (ctx.PEER_OFFICES && ctx.PEER_OFFICES[0]) || null;
  const registry = options.registry || require('./employee-registry');
  const bridge = options.bridge || require('./opencode-bridge').createOpencodeBridge();
  const memory = options.memory || require('./memory-store');
  const comm = options.comm || require('./comm-orchestrator');
  const interoffice = options.interoffice === undefined ? null : options.interoffice;
  const slack = options.slack || null;
  const agency = options.agency || null;
  const linkedProjects = typeof options.linkedProjects === 'function' ? options.linkedProjects : () => [];
  // The office kill switch: while stopped, neither autonomous tick fires a turn.
  const autonomyStopped = typeof options.autonomyStopped === 'function' ? options.autonomyStopped : () => false;
  const log = options.log || (() => {});
  const now = options.now || (() => Date.now());
  const stateFile = options.stateFile || path.join(ctx.STATE_DIR, 'ecosystem.json');
  const config = {
    model: options.model || DEFAULT_MODEL,
    maxTurnsPerHour: Number(options.maxTurnsPerHour) || Number(process.env.OFFICE_EMPLOYEE_TURNS_PER_HOUR) || 20,
    maxDiscussionTurns: Number(options.maxDiscussionTurns) || 6,
    maxHops: Number(options.maxHops) || 4,
    maxProactivePerTick: Number(options.maxProactivePerTick) || 2,
    proactiveEnabled: options.proactiveEnabled !== false,
    transcriptMessages: Number(options.transcriptMessages) || 12,
    memoryChars: Number(options.memoryChars) || 1200,
    answerTimeoutMs: Number(options.answerTimeoutMs) || 120000,
    interofficePollMs: Number(options.interofficePollMs) || 15000,
    proactivePollMs: Number(options.proactivePollMs) || 60000,
  };

  let meetings = null;
  const chains = new Map();
  const timers = { interoffice: null, proactive: null };
  const stats = { turns: 0, failures: 0, slackIn: 0, slackOut: 0, crossSent: 0, crossRecv: 0, discussions: 0, proactiveRuns: 0, actions: 0, pendingPermissions: 0 };

  // ---- persisted state -------------------------------------------------
  let state = {
    version: 1,
    office: officeId,
    seen: {},
    turns: {},
    index: {},
    pendingPermissions: {},
    proactive: { baseline: null, lastRunAt: null },
    metrics: {},
  };
  try {
    const saved = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    if (saved && saved.version === 1 && saved.office === officeId) state = { ...state, ...saved, metrics: saved.metrics || {} };
  } catch (e) { /* first run */ }

  function save() {
    try {
      fs.mkdirSync(path.dirname(stateFile), { recursive: true, mode: 0o700 });
      const cutoff = now() - SEEN_TTL_MS;
      const seen = Object.entries(state.seen).filter(([, at]) => at >= cutoff).sort((a, b) => a[1] - b[1]).slice(-SEEN_LIMIT);
      state.seen = Object.fromEntries(seen);
      const tmp = `${stateFile}.tmp-${process.pid}`;
      fs.writeFileSync(tmp, JSON.stringify({ ...state, metrics: { ...state.metrics, ...stats } }, null, 2), { encoding: 'utf8', mode: 0o600 });
      fs.renameSync(tmp, stateFile);
    } catch (e) { log('ecosystem state not saved', errorText(e)); }
  }

  function seen(key) { return Boolean(state.seen[key]); }
  function markSeen(key) { state.seen[key] = now(); save(); }

  // ---- per-employee serialisation and hourly cap ------------------------
  // One turn per employee at a time. An employee's turn may itself start a
  // discussion in which that same employee is asked something (an action
  // that opens a conversation); that nested turn belongs to the turn already
  // running, so it runs inline instead of queueing behind itself forever.
  const als = new AsyncLocalStorage();
  function withEmployee(employeeId, fn) {
    if (als.getStore() === employeeId) return fn();
    const prev = chains.get(employeeId) || Promise.resolve();
    const next = prev.then(() => als.run(employeeId, fn), () => als.run(employeeId, fn));
    chains.set(employeeId, next.then(() => {}, () => {}));
    return next;
  }

  function takeSlot(employeeId) {
    const cutoff = now() - 60 * 60 * 1000;
    const list = (state.turns[employeeId] || []).filter((t) => t >= cutoff);
    if (list.length >= config.maxTurnsPerHour) { state.turns[employeeId] = list; return false; }
    list.push(now());
    state.turns[employeeId] = list;
    save();
    return true;
  }

  // ---- sessions --------------------------------------------------------
  // One role, one session. A second caller for the same employee while the
  // first is still working shares its answer: two concurrent turns used to
  // mint two sessions for one role, and the loser stayed unbound forever.
  const inFlight = new Map();

  async function ensureSession(employeeId) {
    const pending = inFlight.get(employeeId);
    if (pending) return pending;
    const started = bindOneSession(employeeId);
    inFlight.set(employeeId, started);
    try { return await started; } finally { inFlight.delete(employeeId); }
  }

  async function bindOneSession(employeeId) {
    const bound = registry.sessionOf(employeeId);
    // The bound session being replaced, when it is this office's own.
    let superseded = null;
    if (bound) {
      let live = null;
      try { live = await bridge.session(bound.sessionId); }
      catch (e) {
        // A read that failed proves nothing about the session: the binding
        // stays and this turn mints nothing. Acting on a failed read is how a
        // runtime hiccup left one role holding two sessions.
        return { ok: false, reason: 'session_unreadable', error: String(e && e.message || e).slice(0, 160) };
      }
      const meta = (live && live.metadata) || {};
      const sameEmployee = !meta.employeeId || meta.employeeId === employeeId;
      const sameOffice = !meta.officeId || normalize(meta.officeId) === officeId;
      // The session's directory is where the employee reads and writes. A
      // session filed under another directory is never reused, even when its
      // tags are right: it would answer with that office's tree in view.
      const liveDir = live && live.location && live.location.directory;
      const sameDirectory = !liveDir || !bridge.directory || path.resolve(liveDir) === path.resolve(bridge.directory);
      if (live && sameEmployee && sameOffice && sameDirectory) { registry.touchSession(employeeId); return { ok: true, sessionId: bound.sessionId, reused: true }; }
      // The bound session is gone or belongs to somebody else: it is never
      // reused. A fresh one is created and the binding moves to it.
      if (live && meta.employeeId === employeeId && meta.officeId && normalize(meta.officeId) === officeId) superseded = bound.sessionId;
    }
    const created = await bridge.createSession({
      employeeId,
      title: `${employeeId} · ${officeId} employee session`,
      model: config.model,
      metadata: { officeId },
    });
    const boundNow = registry.bindSession(employeeId, { sessionId: created.id, metadata: created.metadata || { officeId, employeeId } }, { recovered: Boolean(bound), reason: bound ? 'session_missing_foreign_or_outside_office' : null });
    if (!boundNow.ok) {
      await bridge.deleteSession(created.id);
      return { ok: false, reason: boundNow.reason };
    }
    // The binding moved on: the previous session, when it is this office's
    // own employee session (stale directory, say), is superseded and removed
    // rather than left to accumulate. A session tagged for another office or
    // employee is never touched.
    if (superseded) await bridge.deleteSession(superseded);
    return { ok: true, sessionId: created.id, reused: false };
  }

  // ---- prompt building -------------------------------------------------
  function transcript(conv) {
    const messages = (conv.messages || []).slice(-config.transcriptMessages);
    return messages.map((m, i) => `[${i + 1}] ${m.from} (${m.fromOffice}): ${clip(m.text, 600)}`).join('\n');
  }

  function memoryContext(employee) {
    const requester = { officeId, employeeId: employee.employee_id };
    const parts = [];
    const own = memory.readEmployeePrivate(officeId, employee.employee_id, requester);
    if (own) parts.push(`YOUR PRIVATE NOTES:\n${clip(own, config.memoryChars)}`);
    const shared = memory.readOfficeShared(officeId, requester);
    if (shared) parts.push(`OFFICE SHARED MEMORY:\n${clip(shared, config.memoryChars)}`);
    for (const project of linkedProjects().slice(0, 2)) {
      const cross = memory.readCrossShared(project.id, requester);
      if (cross) parts.push(`CROSS-OFFICE PROJECT MEMORY (project ${project.id}${project.peerProjectId ? `, peer ${project.peerProjectId}` : ''}):\n${clip(cross, config.memoryChars)}`);
    }
    return parts;
  }

  function taskContext(employee) {
    if (!agency || typeof agency.load !== 'function') return '';
    try {
      const board = agency.load();
      const mine = (board.tasks || []).filter((t) => t.ownerId === employee.employee_id && !['done', 'cancelled'].includes(t.status)).slice(0, 5);
      if (!mine.length) return '';
      return `YOUR OPEN TASKS:\n${mine.map((t) => `- ${t.id} [${t.status}] ${t.title}${t.blockedReason ? ` (blocked: ${t.blockedReason})` : ''}`).join('\n')}`;
    } catch (e) { return ''; }
  }

  function buildPrompt({ employee, conv, incoming, surface }) {
    const lines = [
      `You are ${employee.name}${employee.call_name && employee.call_name !== employee.name ? ` (called ${employee.call_name})` : ''}, ${employee.title} at ${officeName} (office id: ${officeId}).`,
      `Your role: ${employee.role}. Department: ${employee.department || 'n/a'}.`,
      `You are taking part in ${surface || 'a conversation'}${conv.topic ? ` about: ${clip(conv.topic, 200)}` : ''}.`,
      '',
      'CONVERSATION SO FAR:',
      transcript(conv) || '(this is the opening message)',
    ];
    const mem = memoryContext(employee);
    if (mem.length) lines.push('', ...mem);
    const tasks = taskContext(employee);
    if (tasks) lines.push('', tasks);
    lines.push(
      '',
      'INCOMING MESSAGE:',
      clip(incoming, 4000),
      '',
      `Answer as ${employee.name}, in your own voice, briefly (under 200 words unless detail is asked for).`,
      'If the conversation is finished, end with the line: STATUS: done',
      'If you want the office to act, end with exactly one line: ACTION: {"kind":"...", ...}',
      'Action kinds and shapes:',
      '  delegate_task   {"kind":"delegate_task","employee":"<colleague>","title":"...","description":"..."}',
      '  message_employee{"kind":"message_employee","employee":"<colleague>","message":"..."}',
      '  report_blocker  {"kind":"report_blocker","taskId":"<task>","reason":"..."}',
      '  share_memory    {"kind":"share_memory","projectId":"<linked project>","key":"...","value":"..."}',
      '  escalate        {"kind":"escalate","question":"...","context":"..."}',
      'A colleague in the other office is addressed as "<office>:<name>", for example "harbor:ella".',
    );
    return lines.join('\n');
  }

  // ---- recording messages ---------------------------------------------
  async function recordMessage(convId, message) {
    let result = comm.addMessage(convId, message);
    if (!result.ok && result.reason === 'cooldown') {
      await sleep((comm.COOLDOWN_MS || 3000) + 250);
      result = comm.addMessage(convId, message);
    }
    return result;
  }

  function recordContext(convId, message) {
    return comm.addMessage(convId, { ...message, context: true });
  }

  // ---- one employee turn ----------------------------------------------
  async function runEmployeeTurn({ conversationId, employeeId, incoming, surface, thread = null }) {
    const employee = registry.get(employeeId);
    if (!employee) return { ok: false, reason: 'unknown_employee', employeeId };
    return withEmployee(employeeId, async () => {
      if (!takeSlot(employeeId)) {
        log(`hourly turn cap reached for ${employeeId}`);
        return { ok: false, reason: 'hourly_cap', employeeId };
      }
      let session;
      try { session = await ensureSession(employeeId); }
      catch (e) { stats.failures += 1; return { ok: false, reason: 'session_failed', error: errorText(e), employeeId }; }
      if (!session.ok) { stats.failures += 1; return { ...session, employeeId }; }
      const conv = comm.getConversation(conversationId);
      if (!conv) return { ok: false, reason: 'no_conversation', employeeId };

      const answer = await bridge.ask(session.sessionId, buildPrompt({ employee, conv, incoming, surface }), {
        timeoutMs: config.answerTimeoutMs,
        onPending: async (pending) => {
          for (const p of pending) {
            state.pendingPermissions[p.id] = { sessionId: session.sessionId, employeeId, action: p.action, resources: p.resources, conversationId, askedAt: now() };
          }
          save();
          if (thread && slack) {
            await slack.post({
              text: `*${employee.name}* needs an approval before continuing: ${pending.map((p) => p.action).join(', ')}. Reply from the office console to allow or refuse; otherwise it is refused when it times out.`,
              threadTs: thread.threadTs,
            });
          }
        },
      });
      stats.turns += 1;
      for (const id of Object.keys(state.pendingPermissions)) {
        if (state.pendingPermissions[id].conversationId === conversationId && state.pendingPermissions[id].employeeId === employeeId && !answer.ok) delete state.pendingPermissions[id];
      }
      save();
      if (!answer.ok) {
        stats.failures += 1;
        log(`turn failed for ${employeeId}: ${answer.reason} ${answer.error || ''}`);
        return { ok: false, reason: answer.reason, error: answer.error || null, pending: answer.pending || null, employeeId };
      }
      // A turn that answered is a session that was used, first turn included:
      // lastUsedAt means "last time this session did work", not "last reuse".
      registry.touchSession(employeeId);
      const parsed = parseAnswer(answer.text);
      const recorded = await recordMessage(conversationId, {
        from: employeeId,
        fromOffice: officeId,
        text: parsed.reply || '(no reply)',
        idempotencyKey: `turn:${employeeId}:${answer.messageId || makeId('m')}`,
      });
      const nothingNew = !recorded.ok && (recorded.reason === 'duplicate_content' || recorded.reason === 'max_turns' || recorded.reason === 'agent_turn_cap');
      let actionResult = null;
      if (parsed.action && !nothingNew) {
        actionResult = await executeAction(parsed.action, { employee, conv, thread });
      } else if (parsed.actionError) {
        actionResult = { ok: false, reason: 'invalid_action', error: parsed.actionError };
      }
      return {
        ok: true,
        employeeId,
        reply: parsed.reply,
        status: parsed.status || (nothingNew ? 'done' : 'continue'),
        action: parsed.action,
        actionResult,
        nothingNew,
        tokens: answer.tokens,
      };
    });
  }

  // ---- actions ---------------------------------------------------------
  function resolveEmployeeTarget(target, { crossOffice = false } = {}) {
    const raw = String(target || '').trim();
    if (!raw) return null;
    const [maybeOffice, ...rest] = raw.split(':');
    if (rest.length) {
      const targetOffice = normalize(maybeOffice);
      const name = rest.join(':');
      if (targetOffice !== officeId) {
        if (!crossOffice) return null;
        return { officeId: targetOffice, name, cross: true };
      }
      return { officeId, name, cross: false };
    }
    const hit = registry.list().find((e) => normalize(e.employee_id) === normalize(raw) || normalize(e.call_name) === normalize(raw) || normalize(e.name) === normalize(raw));
    return hit ? { officeId, employeeId: hit.employee_id, name: hit.call_name, cross: false } : null;
  }

  function actionAllowed(action, employee) {
    if (!action || typeof action !== 'object' || !ACTION_KINDS.has(action.kind)) return { ok: false, reason: 'unknown_action' };
    const policy = employee.communication_policy || {};
    if (action.kind === 'message_employee' && policy.may_message_peers === false) return { ok: false, reason: 'policy_denied' };
    if (action.kind === 'delegate_task' && policy.may_initiate === false) return { ok: false, reason: 'policy_denied' };
    const target = action.employee || action.to || '';
    if (String(target).includes(':') && normalize(String(target).split(':')[0]) !== officeId && !policy.cross_office) return { ok: false, reason: 'cross_office_denied' };
    return { ok: true };
  }

  function sendInteroffice(kind, payload, { priority = 'normal' } = {}) {
    if (!interoffice || !peer) return { ok: false, reason: 'no_interoffice' };
    const liaison = registry.liaison();
    const envelope = interoffice.send({ from: officeId, to: peer, kind, payload, contact: liaison ? liaison.contact : officeId, priority });
    stats.crossSent += 1;
    save();
    comm.audit({ type: 'interoffice.sent', kind, messageId: envelope.id, payload: { conversationId: payload.conversationId || null, toEmployee: payload.toEmployee || null } });
    return { ok: true, envelope };
  }

  async function executeAction(action, { employee, conv, thread }) {
    const allowed = actionAllowed(action, employee);
    if (!allowed.ok) {
      comm.audit({ type: 'action.refused', employee: employee.employee_id, kind: action && action.kind, reason: allowed.reason });
      return allowed;
    }
    stats.actions += 1;
    try {
      if (action.kind === 'message_employee') {
        const target = resolveEmployeeTarget(action.employee, { crossOffice: true });
        if (!target) return { ok: false, reason: 'unknown_target' };
        if (target.cross) {
          const sent = sendInteroffice('employee_message', {
            conversationId: conv.id,
            conversation: conversationSnapshot(conv),
            fromEmployee: employee.employee_id,
            toEmployee: target.name,
            text: String(action.message || '').slice(0, 4000),
            hopsLeft: config.maxHops,
          });
          return sent.ok ? { ok: true, sent: 'interoffice', envelopeId: sent.envelope.id } : sent;
        }
        const discussion = await startDiscussion({ fromEmployee: employee.employee_id, topic: String(action.message || '').slice(0, 200), participants: [target.employeeId], opening: action.message });
        return { ok: true, discussionId: discussion.conversationId };
      }
      if (action.kind === 'delegate_task') {
        const target = resolveEmployeeTarget(action.employee, { crossOffice: true });
        if (!target) return { ok: false, reason: 'unknown_target' };
        const title = String(action.title || '').slice(0, 200);
        if (!title) return { ok: false, reason: 'title_required' };
        if (target.cross) {
          const sent = sendInteroffice('task_delegation', {
            conversationId: conv.id,
            fromEmployee: employee.employee_id,
            toEmployee: target.name,
            title,
            description: String(action.description || '').slice(0, 4000),
            hopsLeft: config.maxHops,
          }, { priority: 'high' });
          return sent.ok ? { ok: true, sent: 'interoffice', envelopeId: sent.envelope.id } : sent;
        }
        let task = null;
        if (agency && typeof agency.createTask === 'function') {
          task = agency.createTask({ title, description: String(action.description || ''), ownerId: target.employeeId, role: (registry.get(target.employeeId) || {}).role }, callerFor(employee));
        }
        const discussion = await startDiscussion({ fromEmployee: employee.employee_id, topic: `Task: ${title}`, participants: [target.employeeId], opening: `I delegated this task to you: ${title}\n${action.description || ''}${task ? `\nTask id: ${task.id}` : ''}` });
        return { ok: true, taskId: task ? task.id : null, discussionId: discussion.conversationId };
      }
      if (action.kind === 'share_memory') {
        const projects = linkedProjects();
        const project = action.projectId
          ? projects.find((p) => p.id === action.projectId)
          : (projects.length === 1 ? projects[0] : null);
        if (!project) return { ok: false, reason: 'no_linked_project' };
        const existing = memory.readCrossShared(project.id, { officeId, employeeId: employee.employee_id }) || {};
        const value = {
          participants: Array.from(new Set([...(existing.participants || []), officeId, peer].filter(Boolean))),
          entries: [...(existing.entries || []), { key: String(action.key || 'note').slice(0, 120), value: String(action.value || '').slice(0, 4000), by: employee.employee_id, office: officeId, at: new Date(now()).toISOString() }].slice(-200),
        };
        const ok = memory.writeCrossShared(project.id, { officeId, employeeId: employee.employee_id }, value);
        return ok ? { ok: true, projectId: project.id } : { ok: false, reason: 'memory_refused' };
      }
      if (action.kind === 'report_blocker') {
        let updated = null;
        if (agency && typeof agency.setTaskStatus === 'function' && action.taskId) {
          updated = agency.setTaskStatus(action.taskId, 'blocked', String(action.reason || 'blocked'), callerFor(employee));
        }
        if (thread && slack) await slack.post({ text: `*${employee.name}* reports a blocker${action.taskId ? ` on ${action.taskId}` : ''}: ${clip(action.reason, 500)}`, threadTs: thread.threadTs });
        return { ok: true, taskUpdated: Boolean(updated && updated.ok !== false), reason: updated && updated.reason };
      }
      if (action.kind === 'escalate') {
        let decision = null;
        if (agency && typeof agency.raiseDecision === 'function') {
          decision = agency.raiseDecision({ question: String(action.question || 'Escalation').slice(0, 300), context: String(action.context || '').slice(0, 4000), options: [{ id: 'ack', label: 'Acknowledged' }], requestedBy: employee.employee_id, severity: 'medium' });
        }
        if (thread && slack) await slack.post({ text: `*${employee.name}* escalates: ${clip(action.question, 500)}`, threadTs: thread.threadTs });
        return { ok: true, decisionId: decision ? decision.id : null };
      }
      return { ok: false, reason: 'unknown_action' };
    } catch (e) {
      log(`action ${action.kind} failed`, errorText(e));
      comm.audit({ type: 'action.failed', employee: employee.employee_id, kind: action.kind, error: errorText(e) });
      return { ok: false, reason: 'action_failed', error: errorText(e) };
    }
  }

  function callerFor(employee) {
    return { id: employee.employee_id, kind: 'agent', name: employee.name, matrixRole: employee.role, scopes: [] };
  }

  // ---- conversations ---------------------------------------------------
  function conversationSnapshot(conv) {
    return {
      id: conv.id,
      officeId: conv.officeId,
      topic: conv.topic,
      participants: conv.participants,
      crossOffice: conv.crossOffice,
      maxTurns: conv.maxTurns,
      importedFrom: conv.importedFrom || officeId,
      messages: (conv.messages || []).slice(-10).map((m) => ({ from: m.from, fromOffice: m.fromOffice, text: clip(m.text, 2000), createdAt: m.createdAt })),
    };
  }

  function conversationFor(key, create) {
    const existing = state.index[key];
    if (existing) {
      const conv = comm.getConversation(existing);
      if (conv) return conv;
      delete state.index[key];
    }
    const conv = create();
    state.index[key] = conv.id;
    save();
    return conv;
  }

  /** Create a discussion and record its opening; running it is a separate step. */
  function openDiscussion({ fromEmployee, topic, participants = [], opening = null, crossOffice = false, maxTurns = null }) {
    const from = registry.get(fromEmployee);
    if (!from) return { ok: false, reason: 'unknown_employee' };
    const chosen = [];
    for (const id of participants) {
      const e = registry.get(id);
      if (e && id !== fromEmployee && !chosen.includes(id)) chosen.push(id);
    }
    if (!chosen.length) {
      const best = registry.findByExpertise(`${topic} ${opening || ''}`, { limit: 1 }).map((e) => e.employee_id).filter((id) => id !== fromEmployee);
      chosen.push(...best);
    }
    const conv = comm.createConversation({
      officeId,
      topic: String(topic || 'discussion').slice(0, 200),
      participants: [{ officeId, employeeId: fromEmployee }, ...chosen.map((employeeId) => ({ officeId, employeeId }))],
      crossOffice,
      createdBy: fromEmployee,
      maxTurns: maxTurns || Math.max(8, config.maxDiscussionTurns * 2),
    });
    stats.discussions += 1;
    save();
    return { ok: true, conversation: conv };
  }

  async function startDiscussion({ fromEmployee, topic, participants = [], opening = null, crossOffice = false, maxTurns = null }) {
    const opened = openDiscussion({ fromEmployee, topic, participants, opening, crossOffice, maxTurns });
    if (!opened.ok) return opened;
    const conv = opened.conversation;
    const openText = String(opening || topic || '').slice(0, 4000);
    await recordMessage(conv.id, { from: fromEmployee, fromOffice: officeId, text: openText, idempotencyKey: `open:${conv.id}` });
    const result = await runDiscussion(conv.id, { maxTurns: maxTurns || config.maxDiscussionTurns });
    return { ok: true, conversationId: conv.id, ...result };
  }

  async function runDiscussion(convId, { maxTurns = config.maxDiscussionTurns } = {}) {
    let conv = comm.getConversation(convId);
    if (!conv) return { ok: false, reason: 'not_found' };
    const order = (conv.participants || []).map((p) => (typeof p === 'string' ? { officeId, employeeId: p } : p));
    let lastSpeaker = (conv.messages.length ? conv.messages[conv.messages.length - 1].from : null);
    let rounds = 0;
    while (rounds < maxTurns) {
      const cont = comm.canContinue(conv);
      if (!cont.ok) break;
      const next = order.find((p) => p.employeeId !== lastSpeaker && p.employeeId !== order[0].employeeId) || order.find((p) => p.employeeId !== lastSpeaker);
      if (!next) break;
      if (next.officeId && next.officeId !== officeId) {
        const sent = sendInteroffice('employee_message', {
          conversationId: conv.id,
          conversation: conversationSnapshot(conv),
          fromEmployee: lastSpeaker,
          toEmployee: next.employeeId,
          text: `Continue the discussion: ${conv.topic}`,
          hopsLeft: config.maxHops,
        });
        return { ok: sent.ok, status: 'handed_over', conversationId: conv.id, reason: sent.ok ? undefined : sent.reason };
      }
      const incoming = `Continue the discussion about "${conv.topic}". The last message is above; add your part as ${(registry.get(next.employeeId) || {}).name || next.employeeId}.`;
      const turn = await runEmployeeTurn({ conversationId: conv.id, employeeId: next.employeeId, incoming, surface: 'a discussion between colleagues' });
      rounds += 1;
      conv = comm.getConversation(convId);
      if (!turn.ok) { if (turn.reason === 'hourly_cap') break; continue; }
      lastSpeaker = next.employeeId;
      if (turn.status === 'done') break;
    }
    conv = comm.getConversation(convId);
    const summary = summarize(conv);
    comm.complete(convId, summary);
    return { ok: true, status: 'completed', conversationId: convId, summary };
  }

  function summarize(conv) {
    if (!conv) return null;
    const messages = conv.messages || [];
    const speakers = [...new Set(messages.map((m) => m.from))];
    const last = messages[messages.length - 1];
    return {
      turns: messages.length,
      speakers,
      topic: conv.topic,
      lastMessage: last ? clip(last.text, 500) : null,
      at: new Date(now()).toISOString(),
    };
  }

  // ---- interoffice -----------------------------------------------------
  async function interofficeTick() {
    if (autonomyStopped()) return { handled: 0, skipped: 'autonomy_stopped' };
    if (!interoffice || !peer) return { handled: 0, skipped: 'no_interoffice' };
    let handled = 0;
    const messages = interoffice.readAll({ from: peer, to: officeId });
    for (const envelope of messages) {
      if (!ECOSYSTEM_MESSAGE_KINDS.has(envelope.kind)) continue; // the office inbox owns the project kinds
      if (seen(`io:${envelope.id}`)) {
        interoffice.markProcessed({ envelope, byOffice: officeId });
        continue;
      }
      markSeen(`io:${envelope.id}`);
      stats.crossRecv += 1;
      try {
        await handleInterofficeEnvelope(envelope);
      } catch (e) {
        log(`interoffice ${envelope.kind} failed`, errorText(e));
        comm.audit({ type: 'interoffice.failed', kind: envelope.kind, messageId: envelope.id, error: errorText(e) });
      }
      interoffice.markProcessed({ envelope, byOffice: officeId });
      handled += 1;
    }
    return { handled };
  }

  async function handleInterofficeEnvelope(envelope) {
    const payload = envelope.payload || {};
    if (payload.conversation && !comm.getConversation(payload.conversation.id) && typeof comm.importConversation === 'function') {
      comm.importConversation(payload.conversation);
    }
    const convId = payload.conversationId;
    const conv = convId ? comm.getConversation(convId) : null;
    comm.audit({ type: 'interoffice.received', kind: envelope.kind, messageId: envelope.id, conversationId: convId || null, from: envelope.from });

    if (envelope.kind === 'meeting_turn') {
      if (meetings && typeof meetings.handleTurn === 'function') return meetings.handleTurn(envelope);
      return { ok: false, reason: 'no_meetings' };
    }

    if (envelope.kind === 'task_delegation') {
      const target = resolveEmployeeTarget(payload.toEmployee) || { officeId, employeeId: (registry.liaison() ? defaultResponder().employee_id : null) };
      let task = null;
      if (target.employeeId && agency && typeof agency.createTask === 'function') {
        const employee = registry.get(target.employeeId);
        task = agency.createTask({
          title: `[${envelope.from.toUpperCase()}] ${String(payload.title || 'Delegated task').slice(0, 180)}`,
          description: `${String(payload.description || '')}\n\nDelegated by ${payload.fromEmployee} at ${envelope.from}.`,
          ownerId: target.employeeId,
          role: employee ? employee.role : undefined,
        }, { id: target.employeeId, kind: 'agent', name: employee ? employee.name : target.employeeId, matrixRole: employee ? employee.role : null, scopes: [] });
      }
      if (target.employeeId) {
        await runEmployeeTurn({
          conversationId: conv ? conv.id : ensureConversationFor(payload, envelope).id,
          employeeId: target.employeeId,
          incoming: `A task was delegated to you by ${payload.fromEmployee} at ${envelope.from}: ${payload.title}\n${payload.description || ''}${task ? `\nLocal task id: ${task.id}` : ''}`,
          surface: 'a cross-office conversation',
        });
      }
      sendInteroffice('task_delegation_result', {
        conversationId: convId || null,
        fromEmployee: target.employeeId,
        toEmployee: payload.fromEmployee,
        taskId: task ? task.id : null,
        accepted: Boolean(task),
        summary: task ? `Task accepted as ${task.id}` : 'Task received; no local task was created.',
      });
      return { ok: true };
    }

    if (envelope.kind === 'task_delegation_result') {
      if (conv) await recordMessage(conv.id, { from: payload.fromEmployee || 'peer', fromOffice: envelope.from, text: `Delegation result: ${payload.summary || ''}`, context: true });
      return { ok: true };
    }

    // employee_message: the named employee answers and, while hops remain,
    // the discussion continues back in the other office.
    const target = resolveEmployeeTarget(payload.toEmployee) || (registry.liaison() ? { officeId, employeeId: defaultResponder().employee_id } : null);
    if (!target || !target.employeeId) return { ok: false, reason: 'unknown_target' };
    const local = conv || ensureConversationFor(payload, envelope);
    if (payload.text) await recordContext(local.id, { from: payload.fromEmployee || 'peer', fromOffice: envelope.from, text: String(payload.text).slice(0, 4000) });
    const hopsLeft = Number(payload.hopsLeft) || 0;
    const turn = await runEmployeeTurn({
      conversationId: local.id,
      employeeId: target.employeeId,
      incoming: `Message from ${payload.fromEmployee} at ${envelope.from}: ${String(payload.text || '').slice(0, 4000)}`,
      surface: 'a cross-office conversation',
    });
    if (turn.ok && turn.status !== 'done' && hopsLeft > 1) {
      sendInteroffice('employee_message', {
        conversationId: local.id,
        conversation: conversationSnapshot(comm.getConversation(local.id)),
        fromEmployee: target.employeeId,
        toEmployee: payload.fromEmployee,
        text: turn.reply,
        hopsLeft: hopsLeft - 1,
      });
    }
    return { ok: true, replied: turn.ok };
  }

  function ensureConversationFor(payload, envelope) {
    return comm.createConversation({
      officeId,
      topic: String(payload.conversation && payload.conversation.topic ? payload.conversation.topic : `cross-office: ${envelope.from}`).slice(0, 200),
      participants: [{ officeId, employeeId: payload.toEmployee }, { officeId: envelope.from, employeeId: payload.fromEmployee }],
      crossOffice: true,
      createdBy: payload.fromEmployee,
      maxTurns: 40,
    });
  }

  // ---- proactive activation -------------------------------------------
  function boardSignature() {
    if (!agency || typeof agency.load !== 'function') return null;
    const board = agency.load();
    const sig = {};
    for (const t of board.tasks || []) sig[`task:${t.id}`] = `${t.status}|${t.blockedReason || ''}|${t.dueAt || ''}|${t.ownerId || ''}`;
    for (const d of board.decisions || []) sig[`decision:${d.id}`] = `${d.status || ''}|${d.answeredAt || ''}`;
    return sig;
  }

  function triggersFrom(baseline, sig) {
    if (!baseline || !sig) return [];
    const triggers = [];
    for (const [key, value] of Object.entries(sig)) {
      const before = baseline[key];
      if (before === value) continue;
      const [kind, ...rest] = key.split(':');
      const id = rest.join(':');
      if (kind === 'task') {
        if (String(value).startsWith('blocked') && !String(before || '').startsWith('blocked')) triggers.push({ type: 'task_blocked', id });
        else if (before === undefined) triggers.push({ type: 'task_new', id });
        else triggers.push({ type: 'task_changed', id });
      } else if (kind === 'decision' && before !== undefined) {
        triggers.push({ type: 'decision_changed', id });
      }
    }
    return triggers;
  }

  async function proactiveTick() {
    if (autonomyStopped()) return { skipped: 'autonomy_stopped' };
    if (!config.proactiveEnabled) return { skipped: 'disabled' };
    const sig = boardSignature();
    if (!sig) return { skipped: 'no_agency' };
    if (!state.proactive.baseline) {
      state.proactive.baseline = sig;
      state.proactive.lastRunAt = now();
      save();
      return { baseline: true, triggers: 0 };
    }
    const triggers = triggersFrom(state.proactive.baseline, sig).slice(0, config.maxProactivePerTick);
    state.proactive.baseline = sig;
    state.proactive.lastRunAt = now();
    save();
    if (!triggers.length) return { triggers: 0 };
    const board = agency.load();
    const results = [];
    for (const trigger of triggers) {
      const subject = trigger.type.startsWith('task') ? (board.tasks || []).find((t) => t.id === trigger.id) : (board.decisions || []).find((d) => d.id === trigger.id);
      if (!subject) continue;
      const owner = subject.ownerId && registry.get(subject.ownerId) ? subject.ownerId : null;
      const employee = owner || (registry.findByExpertise(`${subject.title || subject.question || ''} ${subject.role || ''}`, { limit: 1 })[0] || defaultResponder()).employee_id;
      const text = trigger.type === 'task_blocked'
        ? `Task ${subject.id} "${subject.title}" is blocked: ${subject.blockedReason || 'no reason recorded'}. Does anyone need to hear about it?`
        : trigger.type === 'task_new'
          ? `A new task appeared: ${subject.id} "${subject.title}" (${subject.status}). Is it relevant enough to tell anyone?`
          : trigger.type === 'decision_changed'
            ? `A decision changed: ${subject.id} "${subject.question}" is now ${subject.status || 'answered'}. Does anyone need to know?`
            : `Work changed on ${subject.id} "${subject.title}" (now ${subject.status}). Is it worth telling anyone?`;
      const conv = comm.createConversation({ officeId, topic: `proactive: ${clip(subject.title || subject.question || subject.id, 100)}`, participants: [{ officeId, employeeId: employee }], createdBy: 'ecosystem', maxTurns: 6 });
      stats.proactiveRuns += 1;
      save();
      const turn = await runEmployeeTurn({
        conversationId: conv.id,
        employeeId: employee,
        incoming: `${text}\nIf nobody needs to hear about it, answer briefly and end with STATUS: done. If someone does, use an action (message_employee, escalate, report_blocker) and say what they need to know.`,
        surface: 'a proactive check of the office board',
      });
      if (turn.ok && slack && !turn.nothingNew && (turn.action || turn.status !== 'done')) {
        await slack.post({ text: `*${(registry.get(employee) || {}).name || employee}*: ${clip(turn.reply, 1500)}` });
      }
      results.push({ trigger: trigger.type, id: trigger.id, employee, ok: turn.ok, action: turn.action ? turn.action.kind : null });
    }
    return { triggers: triggers.length, results };
  }

  // ---- Slack -----------------------------------------------------------
  function defaultResponder() {
    const lead = registry.list().find((e) => e.role === 'orchestrator_lead') || registry.list()[0];
    return lead || { employee_id: 'orchestrator', name: 'Orchestrator', call_name: 'Orchestrator', slack: { identity: 'Orchestrator', emoji: ':briefcase:' }, communication_policy: {} };
  }

  /**
   * Who answers a Slack message. A mention names the respondents; without
   * one the whole roster answers. The owner asked for every relevant role to
   * report, and a general message has no narrower relevance than the roster
   * itself. Mention a role to narrow it.
   */
  function resolveEmployeesFromText(text) {
    const mentions = String(text || '').match(/@([A-Za-z][A-Za-z0-9_-]*)/g) || [];
    const named = [];
    for (const m of mentions) {
      const name = m.slice(1);
      const hit = registry.list().find((e) => normalize(e.call_name) === normalize(name) || normalize(e.name) === normalize(name) || normalize(e.employee_id) === normalize(name));
      if (hit && !named.some((e) => e.employee_id === hit.employee_id)) named.push(hit);
    }
    if (named.length) return named;
    return registry.list();
  }

  async function handleSlackMessage({ channel, ts, threadTs = null, userId = null, userName = null, text }) {
    const key = `slack:${channel && channel.id}:${ts}`;
    if (seen(key)) return { ok: true, skipped: 'duplicate' };
    markSeen(key);
    stats.slackIn += 1;
    const root = threadTs || ts;
    const threadKey = `slack:${channel && channel.id}:${root}`;
    const employees = resolveEmployeesFromText(text);
    const conv = conversationFor(threadKey, () => comm.createConversation({
      officeId,
      topic: String(text || 'Slack conversation').slice(0, 200),
      participants: employees.map((e) => ({ officeId, employeeId: e.employee_id })),
      createdBy: `slack:${userName || userId || 'person'}`,
      maxTurns: 500,
    }));
    await recordContext(conv.id, { from: `person:${userName || userId || 'slack'}`, fromOffice: officeId, text: String(text || '').slice(0, 4000) });
    const turns = [];
    for (const employee of employees) {
      const turn = await runEmployeeTurn({
        conversationId: conv.id,
        employeeId: employee.employee_id,
        incoming: `${userName || 'A person'} wrote in Slack: ${text}`,
        surface: 'Slack',
        thread: { channelId: channel && channel.id, threadTs: root },
      });
      const emp = registry.get(employee.employee_id) || employee;
      if (turn.ok && turn.reply) {
        const posted = slack ? await slack.post({ text: turn.reply, threadTs: root, identity: emp.slack }) : { ok: false };
        if (posted.ok) stats.slackOut += 1;
      } else if (!turn.ok && slack) {
        await slack.post({ text: `${emp.name} could not answer right now (${turn.reason}). The office has logged it.`, threadTs: root });
      }
      turns.push(turn);
    }
    if (turns.length === 1) return turns[0];
    return { ok: turns.some((t) => t.ok), turns: turns.map((t) => ({ employeeId: t.employeeId, ok: t.ok, reason: t.reason || null })) };
  }

  // ---- permissions -----------------------------------------------------
  async function replyPermission(requestId, decision, message = null) {
    const pending = state.pendingPermissions[requestId];
    if (!pending) return { ok: false, reason: 'unknown_request' };
    await bridge.replyPermission(pending.sessionId, requestId, decision === 'allow' ? 'allow' : 'reject', message || undefined);
    delete state.pendingPermissions[requestId];
    save();
    comm.audit({ type: 'permission.replied', requestId, decision, employeeId: pending.employeeId });
    return { ok: true };
  }

  function pendingPermissions() { return Object.entries(state.pendingPermissions).map(([id, p]) => ({ requestId: id, ...p })); }

  // ---- wiring ----------------------------------------------------------
  function setMeetings(m) { meetings = m; }

  function start({ interoffice: startInteroffice = true, proactive = true } = {}) {
    if (interoffice && peer && startInteroffice && !timers.interoffice) {
      timers.interoffice = setInterval(() => { interofficeTick().catch((e) => log('interoffice tick crashed', errorText(e))); }, config.interofficePollMs);
      if (timers.interoffice.unref) timers.interoffice.unref();
    }
    if (agency && config.proactiveEnabled && proactive && !timers.proactive) {
      timers.proactive = setInterval(() => { proactiveTick().catch((e) => log('proactive tick crashed', errorText(e))); }, config.proactivePollMs);
      if (timers.proactive.unref) timers.proactive.unref();
    }
    return { interoffice: Boolean(timers.interoffice), proactive: Boolean(timers.proactive) };
  }

  function stop() {
    for (const k of Object.keys(timers)) { if (timers[k]) clearInterval(timers[k]); timers[k] = null; }
  }

  function status() {
    const employees = registry.list();
    return {
      officeId,
      employees: employees.length,
      boundSessions: employees.filter((e) => e.session_id).length,
      openConversations: comm.listConversations({ officeId, status: 'active' }).length,
      pendingPermissions: Object.keys(state.pendingPermissions).length,
      proactive: { enabled: config.proactiveEnabled, baselineAt: state.proactive.lastRunAt, running: Boolean(timers.proactive) },
      interoffice: { peer, running: Boolean(timers.interoffice), kinds: [...ECOSYSTEM_MESSAGE_KINDS] },
      stats: { ...stats },
      config: { maxTurnsPerHour: config.maxTurnsPerHour, maxHops: config.maxHops, model: config.model },
    };
  }

  return {
    officeId, peer, config,
    ensureSession,
    runEmployeeTurn,
    openDiscussion,
    startDiscussion,
    runDiscussion,
    interofficeTick,
    handleInterofficeEnvelope,
    proactiveTick,
    handleSlackMessage,
    executeAction,
    replyPermission,
    pendingPermissions,
    setMeetings,
    start,
    stop,
    status,
    parseAnswer,
    triggersFrom,
    sendInteroffice,
    conversationSnapshot,
  };
}

module.exports = { createEcosystem, parseAnswer, ECOSYSTEM_MESSAGE_KINDS, ACTION_KINDS };
