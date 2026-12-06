'use strict';
// e2e_ecosystem_test.js — the unified employee ecosystem end to end, in one
// process per office: the real registry, memory store, comm orchestrator,
// ecosystem and meetings modules, with only the outside world faked (OpenCode
// bridge, Slack API, interoffice exchange, board). The peer office is played
// by a second meetings instance with its own state directory.
//
// The same file runs in both offices; the office is taken from OFFICE_ID or
// from the repository's location, so nothing here assumes Foundry or Harbor.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e-ecosystem-'));
const officeId = (process.env.OFFICE_ID || '').trim().toLowerCase() || (__dirname.split(path.sep).includes('stocks') ? 'harbor' : 'foundry');
const peerOffice = officeId === 'harbor' ? 'foundry' : 'harbor';
process.env.AGENCY_STATE_DIR = tmp;
process.env.OFFICE_ID = officeId;
for (const m of ['office-paths', 'office-context', 'comm-orchestrator', 'memory-store', 'employee-registry', 'ecosystem', 'meetings']) {
  try { delete require.cache[require.resolve(`../${m}`)]; } catch (e) { /* not loaded */ }
}
const ctx = require('../office-context');
const comm = require('../comm-orchestrator');
const memory = require('../memory-store');
const registry = require('../employee-registry');
const { createEcosystem } = require('../ecosystem');
const { createMeetings } = require('../meetings');

const ROSTER = [
  { id: 'orch', name: 'Orion', title: 'Orchestrator Lead', matrixRole: 'orchestrator_lead', department: 'Leadership', phases: ['plan'], manager: true },
  { id: 'po', name: 'Mira', title: 'Product Owner', matrixRole: 'product_owner_product_manager', department: 'Product', phases: ['plan'], manager: true },
  { id: 'se', name: 'Sam', title: 'Software Engineer', matrixRole: 'software_engineer', department: 'Engineering', phases: ['delivery'], manager: false },
  { id: 'dba', name: 'Dana', title: 'Database Administrator', matrixRole: 'database_administrator', department: 'Data', phases: ['delivery'], manager: false },
];
registry.configure({ roster: ROSTER });

// ---- fakes --------------------------------------------------------------
let bridgeSessionCount = 0;
function fakeBridge() {
  const sessions = new Map();
  const prompts = [];
  const byEmployee = new Map();
  return {
    sessions,
    prompts,
    answers: {
      push(employeeId, answer) { if (!byEmployee.has(employeeId)) byEmployee.set(employeeId, []); byEmployee.get(employeeId).push(answer); },
    },
    async session(id) { return sessions.get(id) || null; },
    async createSession({ employeeId, metadata }) {
      bridgeSessionCount += 1;
      const s = { id: `ses_e2e_${officeId}_${bridgeSessionCount}`, agent: 'office-employee', metadata: { officeId: metadata.officeId, employeeId } };
      sessions.set(s.id, s);
      return s;
    },
    async ask(sessionId, prompt) {
      prompts.push({ sessionId, prompt });
      const emp = sessions.get(sessionId).metadata.employeeId;
      const queue = byEmployee.get(emp) || [];
      const answer = queue.shift();
      if (answer) return answer;
      return { ok: true, text: `reply from ${emp}`, messageId: `msg_${prompts.length}`, tokens: { input: 10, output: 5 } };
    },
    async deleteSession(id) { sessions.delete(id); return true; },
    async replyPermission() {},
    async permissions() { return []; },
  };
}
function fakeSlack() {
  const posted = [];
  return { posted, async post(p) { posted.push(p); return { ok: true, ts: `ts_${posted.length}` }; } };
}
function fakeInteroffice() {
  const box = [];
  let n = 0;
  return {
    box,
    send({ from, to, kind, payload, contact = 'x', priority = 'normal' }) {
      n += 1;
      const env = { id: `io_e2e_${n}`, from, to, kind, payload, contact, priority, createdAt: Date.now(), processed: false };
      box.push(env);
      return env;
    },
    readAll({ from, to }) { return box.filter((e) => e.from === from && e.to === to && !e.processed); },
    markProcessed({ envelope }) { envelope.processed = true; },
  };
}
function fakeAgency() {
  const board = { tasks: [], decisions: [], projects: [] };
  let n = 0;
  return {
    board,
    load: () => board,
    createTask({ title, ownerId, role, projectId }) { n += 1; const t = { id: `task_${n}`, title, ownerId, role, projectId, status: 'ready' }; board.tasks.push(t); return t; },
    setTaskStatus(id, status, reason) { const t = board.tasks.find((x) => x.id === id); if (!t) return { ok: false, reason: 'not_found' }; t.status = status; t.blockedReason = reason; return { ok: true }; },
    raiseDecision({ question, context, options }) { n += 1; const d = { id: `dec_${n}`, question, context, options: options || [], status: 'open' }; board.decisions.push(d); return d; },
    answerDecision(id, optionId) { const d = board.decisions.find((x) => x.id === id); if (d) { d.status = 'answered'; d.answer = optionId; } return d; },
  };
}

let ecosystemCount = 0;
function makeEcosystem(overrides = {}) {
  ecosystemCount += 1;
  const bridge = overrides.bridge || fakeBridge();
  const slack = overrides.slack || fakeSlack();
  const interoffice = overrides.interoffice || fakeInteroffice();
  const agency = overrides.agency || fakeAgency();
  const stateFile = path.join(tmp, `ecosystem-e2e-${ecosystemCount}.json`);
  const eco = createEcosystem({
    officeId,
    officeName: officeId === 'harbor' ? 'Harbor Virtual Office' : 'Foundry Virtual Office',
    peerOffice,
    stateFile,
    registry, bridge, slack, interoffice, agency, comm, memory,
    linkedProjects: overrides.linkedProjects || (() => [{ id: 'proj_linked', peerProjectId: 'proj_peer' }]),
    maxTurnsPerHour: overrides.maxTurnsPerHour || 50,
    log: () => {},
  });
  return { eco, bridge, slack, interoffice, agency, stateFile };
}
function newConv(employeeId = 'orch') {
  return comm.createConversation({ officeId, topic: `e2e ${officeId}`, participants: [{ officeId, employeeId }], maxTurns: 100 });
}

// ---- harness ------------------------------------------------------------
let passed = 0;
let failed = 0;
const failures = [];
async function scenario(n, name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`[${n}/20] ${name}: ok`);
  } catch (e) {
    failed += 1;
    failures.push({ n, name, error: e && e.message });
    console.log(`[${n}/20] ${name}: FAILED ${e && e.message}`);
  }
}

(async () => {
  // 1. Office identity: this office knows itself and its peer.
  await scenario(1, 'office identity and peer topology', async () => {
    assert.strictEqual(ctx.OFFICE_ID, officeId);
    assert.deepStrictEqual(ctx.PEER_OFFICES, [peerOffice]);
    assert.ok(ctx.STATE_DIR.startsWith(tmp), 'the test keeps its state in its own directory');
  });

  // 2. The registry exposes the unified employee contract.
  await scenario(2, 'employee registry contract', async () => {
    const e = registry.get('orch');
    assert.strictEqual(e.office_id, officeId);
    assert.strictEqual(e.employee_id, 'orch');
    assert.ok(e.role);
    assert.ok(Array.isArray(e.expertise) && e.expertise.length > 0);
    assert.strictEqual(e.memory_namespace, `${officeId}:orch`);
    assert.ok(e.permission_scope);
    assert.ok(e.communication_policy && typeof e.communication_policy.may_initiate === 'boolean');
    assert.ok(typeof e.communication_policy.cross_office === 'boolean');
  });

  // 3. A session binding is persisted on disk, not just in memory.
  await scenario(3, 'session mapping survives a reload', async () => {
    const { eco } = makeEcosystem();
    const conv = newConv('po');
    assert.strictEqual((await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'po', incoming: 'hello' })).ok, true);
    const live = registry.sessionOf('po');
    assert.ok(live && live.sessionId);
    const onDisk = JSON.parse(fs.readFileSync(registry.BINDINGS_FILE, 'utf8'));
    assert.strictEqual(onDisk.bindings.po.sessionId, live.sessionId, 'the mapping is in the file a restarted process reads');
    assert.strictEqual(registry.bindings().data.bindings.po.sessionId, live.sessionId, 'a fresh read returns the same mapping');
  });

  // 4. A session is reused, and lastUsedAt is set by the first turn too.
  await scenario(4, 'session reuse and lastUsedAt', async () => {
    const { eco } = makeEcosystem();
    const conv = newConv('se');
    const firstTurn = await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'se', incoming: 'one' });
    assert.strictEqual(firstTurn.ok, true, JSON.stringify(firstTurn));
    const first = registry.sessionOf('se');
    assert.ok(first.sessionId);
    assert.ok(first.lastUsedAt, 'a completed first turn marks the session used');
    await new Promise((r) => setTimeout(r, 5));
    assert.strictEqual((await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'se', incoming: 'two' })).ok, true);
    const second = registry.sessionOf('se');
    assert.strictEqual(second.sessionId, first.sessionId, 'a live session is reused');
    assert.ok(second.lastUsedAt >= first.lastUsedAt);
  });

  // 5. A dead session is replaced and the binding moves, with a recovery recorded.
  await scenario(5, 'session recovery', async () => {
    const { eco, bridge } = makeEcosystem();
    const conv = newConv('dba');
    await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'dba', incoming: 'first' });
    const before = registry.sessionOf('dba');
    bridge.sessions.delete(before.sessionId);
    assert.strictEqual((await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'dba', incoming: 'after loss' })).ok, true);
    const after = registry.sessionOf('dba');
    assert.notStrictEqual(after.sessionId, before.sessionId);
    assert.strictEqual(after.recoveries, before.recoveries + 1);
    assert.strictEqual(after.lastRecoveryReason, 'session_missing_foreign_or_outside_office');
  });

  // 6. A session bound to one employee is never assigned to another.
  await scenario(6, 'one session, one employee', async () => {
    const { bridge } = makeEcosystem();
    const s = await bridge.createSession({ employeeId: 'po', metadata: { officeId } });
    assert.strictEqual(registry.bindSession('po', { sessionId: s.id, metadata: s.metadata }).ok, true);
    const refused = registry.bindSession('se', { sessionId: s.id, metadata: s.metadata });
    assert.strictEqual(refused.ok, false);
    assert.strictEqual(refused.reason, 'session_belongs_to_another_employee');
  });

  // 7. Continuing a conversation reuses the session and carries the transcript.
  await scenario(7, 'natural conversation continuation', async () => {
    const { eco, bridge } = makeEcosystem();
    bridge.answers.push('orch', { ok: true, text: 'first answer', messageId: 'c1' });
    bridge.answers.push('orch', { ok: true, text: 'second answer', messageId: 'c2' });
    const conv = newConv('orch');
    await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'orch', incoming: 'first question' });
    const session = registry.sessionOf('orch').sessionId;
    await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'orch', incoming: 'follow-up question' });
    assert.strictEqual(registry.sessionOf('orch').sessionId, session, 'the same session continues the conversation');
    const messages = comm.getConversation(conv.id).messages;
    assert.strictEqual(messages.filter((m) => m.from === 'orch').length, 2);
    const lastPrompt = bridge.prompts[bridge.prompts.length - 1].prompt;
    assert.ok(lastPrompt.includes('first answer'), 'the next turn sees the earlier reply');
  });

  // 8. Slack: a mention reaches the named employee and answers in the thread.
  await scenario(8, 'Slack routing', async () => {
    const { eco, slack } = makeEcosystem();
    const turn = await eco.handleSlackMessage({ channel: { id: 'C_e2e', name: officeId }, ts: '200.1', userId: 'U1', userName: 'Owner', text: '@Sam please check the deploy' });
    assert.strictEqual(turn.ok, true);
    assert.strictEqual(turn.employeeId, 'se', 'the mentioned employee answers');
    assert.strictEqual(slack.posted.length, 1);
    assert.strictEqual(slack.posted[0].threadTs, '200.1', 'the answer is posted in the thread');
  });

  // 9. Slack: the same event is answered once, and a thread reply continues the conversation.
  await scenario(9, 'Slack dedupe and thread continuity', async () => {
    const { eco, slack } = makeEcosystem();
    await eco.handleSlackMessage({ channel: { id: 'C_e2e', name: officeId }, ts: '300.1', userId: 'U1', userName: 'Owner', text: '@Sam deploy status?' });
    const dup = await eco.handleSlackMessage({ channel: { id: 'C_e2e', name: officeId }, ts: '300.1', userId: 'U1', userName: 'Owner', text: '@Sam deploy status?' });
    assert.strictEqual(dup.skipped, 'duplicate');
    assert.strictEqual(slack.posted.length, 1, 'a duplicate event is not answered twice');
    await eco.handleSlackMessage({ channel: { id: 'C_e2e', name: officeId }, ts: '300.2', threadTs: '300.1', userId: 'U1', userName: 'Owner', text: 'and the tests?' });
    const convs = comm.listConversations({ officeId }).filter((c) => c.topic === '@Sam deploy status?');
    assert.strictEqual(convs.length, 1, 'one conversation per Slack thread');
    assert.strictEqual(comm.getConversation(convs[0].id).messages.length >= 4, true, 'the thread reply continues the same conversation');
  });

  // 10. An employee messages a colleague, which opens a discussion with them.
  await scenario(10, 'employee-to-employee messaging', async () => {
    const { eco, bridge } = makeEcosystem();
    bridge.answers.push('orch', { ok: true, text: 'Asking Sam.\nACTION: {"kind":"message_employee","employee":"Sam","message":"please verify the release"}', messageId: 'e1' });
    const conv = newConv('orch');
    const turn = await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'orch', incoming: 'coordinate the release' });
    assert.strictEqual(turn.actionResult.ok, true);
    const discussion = comm.getConversation(turn.actionResult.discussionId);
    assert.ok(discussion.participants.some((p) => (p.employeeId || p) === 'se'));
  });

  // 11. A discussion with no named participants selects by expertise.
  await scenario(11, 'participant selection by expertise', async () => {
    const { eco } = makeEcosystem();
    const opened = eco.openDiscussion({ fromEmployee: 'orch', topic: 'database restore drill', participants: [] });
    assert.strictEqual(opened.ok, true);
    const ids = opened.conversation.participants.map((p) => p.employeeId);
    assert.ok(ids.includes('dba'), `the database expert is selected (got ${ids.join(',')})`);
  });

  // 12. A cross-office delegation leaves as a signed envelope for the peer.
  await scenario(12, 'cross-office task delegation', async () => {
    const { eco, bridge, interoffice } = makeEcosystem();
    bridge.answers.push('orch', { ok: true, text: 'Delegating.\nACTION: {"kind":"delegate_task","employee":"' + peerOffice + ':ella","title":"Peer audit","description":"please audit"}', messageId: 'e2' });
    const conv = newConv('orch');
    const turn = await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'orch', incoming: 'delegate the audit' });
    assert.strictEqual(turn.actionResult.ok, true);
    const env = interoffice.box.find((e) => e.kind === 'task_delegation');
    assert.ok(env);
    assert.strictEqual(env.to, peerOffice);
    assert.strictEqual(env.payload.toEmployee, 'ella');
    assert.ok(env.payload.conversationId);
  });

  // 13. An inbound peer message is answered and continues while hops remain.
  await scenario(13, 'inbound cross-office message and hops', async () => {
    const { eco, interoffice } = makeEcosystem();
    const origin = comm.createConversation({ officeId: peerOffice, topic: 'cross topic', participants: [{ officeId: peerOffice, employeeId: 'ella' }, { officeId, employeeId: 'se' }], crossOffice: true });
    interoffice.box.push({
      id: 'io_in_1', from: peerOffice, to: officeId, kind: 'employee_message', contact: 'ella', processed: false,
      payload: {
        conversationId: origin.id,
        conversation: { id: origin.id, topic: origin.topic, participants: origin.participants, messages: [{ from: 'ella', fromOffice: peerOffice, text: 'Can you check the build?' }], importedFrom: peerOffice },
        fromEmployee: 'ella', toEmployee: 'se', text: 'Can you check the build?', hopsLeft: 3,
      },
    });
    const tick = await eco.interofficeTick();
    assert.strictEqual(tick.handled, 1);
    assert.strictEqual(interoffice.box[0].processed, true);
    const reply = interoffice.box.find((e) => e.kind === 'employee_message' && e.from === officeId);
    assert.ok(reply, 'the answer travels back');
    assert.strictEqual(reply.payload.hopsLeft, 2);
  });

  // 14. The hop budget stops the exchange, and a replayed envelope is skipped.
  await scenario(14, 'hop budget and loop prevention', async () => {
    const { eco, interoffice, bridge } = makeEcosystem();
    interoffice.box.push({ id: 'io_last_hop', from: peerOffice, to: officeId, kind: 'employee_message', contact: 'ella', processed: false, payload: { fromEmployee: 'ella', toEmployee: 'se', text: 'last word', hopsLeft: 1 } });
    await eco.interofficeTick();
    assert.strictEqual(interoffice.box.filter((e) => e.kind === 'employee_message' && e.from === officeId).length, 0, 'no continuation at the last hop');
    const before = bridge.prompts.length;
    interoffice.box.push({ id: 'io_last_hop', from: peerOffice, to: officeId, kind: 'employee_message', contact: 'ella', processed: false, payload: { fromEmployee: 'ella', toEmployee: 'se', text: 'replayed', hopsLeft: 1 } });
    const replay = await eco.interofficeTick();
    assert.strictEqual(replay.handled, 0, 'a replayed envelope is not handled twice');
    assert.strictEqual(bridge.prompts.length, before, 'a replay starts no new turn');
  });

  // 15. Private and office memory never cross the office boundary.
  await scenario(15, 'memory isolation between offices', async () => {
    memory.writeEmployeePrivate(officeId, 'orch', { officeId, employeeId: 'orch' }, { note: 'private' });
    assert.strictEqual(memory.readEmployeePrivate(officeId, 'orch', { officeId: peerOffice, employeeId: 'orch' }), null);
    memory.writeOfficeShared(officeId, { officeId, employeeId: 'owner' }, { note: 'office' });
    assert.strictEqual(memory.readOfficeShared(officeId, { officeId: peerOffice, employeeId: 'orch' }), null);
    assert.ok(memory.readOfficeShared(officeId, { officeId, employeeId: 'orch' }));
  });

  // 16. Cross-office memory is for participants only, and revocation removes access.
  await scenario(16, 'cross-office memory authorization and revocation', async () => {
    const projectId = 'proj_e2e_shared';
    assert.strictEqual(memory.writeCrossShared(projectId, { officeId, employeeId: 'orch' }, { participants: [officeId, peerOffice], note: 'joint decision' }), true);
    assert.ok(memory.readCrossShared(projectId, { officeId: peerOffice, employeeId: 'ella' }), 'a listed office may read');
    assert.strictEqual(memory.readCrossShared(projectId, { officeId: 'third', employeeId: 'x' }), null, 'an unlisted office may not');
    assert.strictEqual(memory.writeCrossShared(projectId, { officeId, employeeId: 'owner' }, { participants: [officeId] }), true);
    assert.strictEqual(memory.readCrossShared(projectId, { officeId: peerOffice, employeeId: 'ella' }), null, 'revocation removes access');
  });

  // 17. A meeting runs its agenda, decisions, action items, follow-up and summary.
  await scenario(17, 'meeting workflow', async () => {
    const agency = fakeAgency();
    const ec = makeEcosystem({ agency });
    const meetings = createMeetings({ officeId, peerOffice, registry, comm, interoffice: fakeInteroffice(), agency, ecosystem: ec.eco, log: () => {}, dir: path.join(tmp, 'meetings-workflow') });
    const m = meetings.createMeeting({ title: 'Release readiness', agenda: ['Scope'], participants: ['se'], projectId: 'proj_wf', createdBy: 'orch' });
    const session = await meetings.runSession(m.id, { maxTurns: 2 });
    assert.strictEqual(session.ok, true);
    assert.ok(meetings.getMeeting(m.id).turns.length >= 1);
    const decision = meetings.recordDecision(m.id, { question: 'Ship?', options: ['yes', 'no'], chosen: 'yes', decidedBy: 'orch' });
    assert.ok(decision.boardDecisionId);
    assert.strictEqual(agency.board.decisions.find((d) => d.id === decision.boardDecisionId).status, 'answered');
    meetings.addActionItem(m.id, { text: 'Write the rollback plan', owner: 'se' });
    assert.strictEqual(meetings.followUp(m.id, { id: 'orch', kind: 'agent', matrixRole: 'orchestrator_lead', scopes: [] }).created.length, 1);
    assert.ok(meetings.summarize(m.id).actionItems[0].taskId);
    assert.strictEqual(meetings.closeMeeting(m.id).status, 'closed');
  });

  // 18. A meeting spans both offices: hand over, peer answers, origin resumes.
  await scenario(18, 'cross-office meeting', async () => {
    const originEco = makeEcosystem();
    const originIo = fakeInteroffice();
    const originMeetings = createMeetings({ officeId, peerOffice, registry, comm, interoffice: originIo, agency: null, ecosystem: originEco.eco, log: () => {}, dir: path.join(tmp, 'meetings-origin') });
    const cross = originMeetings.createMeeting({
      title: 'Joint review',
      agenda: ['Findings', 'Next steps'],
      participants: [{ officeId, employeeId: 'orch' }, { officeId: peerOffice, employeeId: 'orch' }],
      crossOffice: true,
      createdBy: 'orch',
      maxTurns: 2,
    });
    const run = await originMeetings.runSession(cross.id, { maxTurns: 2 });
    assert.strictEqual(run.status, 'awaiting_peer');
    const env = originIo.box.find((e) => e.kind === 'meeting_turn');
    assert.ok(env, 'the turn travels as a meeting_turn envelope');
    assert.strictEqual(env.to, peerOffice);
    assert.strictEqual(env.payload.maxTurns, 2, 'the shared budget travels with the turn');

    const peerIo = fakeInteroffice();
    const peerEco = makeEcosystem();
    const peerMeetings = createMeetings({ officeId: peerOffice, peerOffice: officeId, registry, comm, interoffice: peerIo, agency: null, ecosystem: peerEco.eco, log: () => {}, dir: path.join(tmp, 'meetings-peer') });
    assert.strictEqual((await peerMeetings.handleTurn({ from: officeId, to: peerOffice, kind: 'meeting_turn', payload: env.payload })).ok, true);
    const resume = peerIo.box.find((e) => e.kind === 'meeting_turn' && e.payload.resume);
    assert.ok(resume, 'the peer answers back');
    assert.strictEqual((await originMeetings.handleTurn({ from: peerOffice, to: officeId, kind: 'meeting_turn', payload: resume.payload })).ok, true);
    const after = originMeetings.getMeeting(cross.id);
    assert.strictEqual(after.turns.length, 2, 'both turns are on the origin record');
    assert.strictEqual(after.turns[1].officeId, peerOffice);
    assert.strictEqual(after.status, 'in_session', 'the shared budget ends the session instead of looping');
  });

  // 19. Proactive activation fires on a real board change, once.
  await scenario(19, 'proactive activation', async () => {
    const { eco, agency } = makeEcosystem();
    assert.strictEqual((await eco.proactiveTick()).baseline, true);
    assert.strictEqual((await eco.proactiveTick()).triggers, 0);
    const task = agency.createTask({ title: 'Deploy the release', ownerId: 'se' });
    agency.setTaskStatus(task.id, 'blocked', 'registry down');
    const changed = await eco.proactiveTick();
    assert.ok(changed.triggers >= 1);
    assert.ok(changed.results.some((r) => r.trigger === 'task_blocked'));
    assert.strictEqual((await eco.proactiveTick()).triggers, 0, 'the same change is not fired twice');
    assert.ok(eco.status().stats.proactiveRuns >= 1);
  });

  // 20. Monitoring: a pending permission is surfaced and resolved, and the
  // counters report what actually happened, and persist.
  await scenario(20, 'permissions, monitoring and status counters', async () => {
    const { eco, bridge, interoffice, stateFile } = makeEcosystem();
    const defaultAsk = bridge.ask;
    let release;
    let decided = false;
    bridge.ask = async (sessionId, prompt, opts) => {
      await opts.onPending([{ id: 'perm_e2e', action: 'bash', resources: ['rm -rf build'] }]);
      await new Promise((r) => { release = r; if (decided) r(); });
      return { ok: true, text: 'after the decision', messageId: 'perm_turn', tokens: { input: 1, output: 1 } };
    };
    bridge.replyPermission = async () => { decided = true; if (release) release(); };
    const convPerm = newConv('se');
    const turnP = eco.runEmployeeTurn({ conversationId: convPerm.id, employeeId: 'se', incoming: 'try a command' });
    for (let i = 0; i < 50 && eco.pendingPermissions().length === 0; i += 1) await new Promise((r) => setTimeout(r, 10));
    assert.strictEqual(eco.pendingPermissions().length, 1, 'the pending approval is surfaced');
    assert.strictEqual((await eco.replyPermission('perm_e2e', 'reject')).ok, true);
    assert.strictEqual((await turnP).ok, true);
    assert.strictEqual(eco.pendingPermissions().length, 0, 'a resolved approval is cleared');
    bridge.ask = defaultAsk;

    const conv = newConv('orch');
    await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'orch', incoming: 'monitor me' });
    interoffice.box.push({ id: 'io_mon', from: peerOffice, to: officeId, kind: 'task_delegation_result', processed: false, payload: { fromEmployee: 'ella', summary: 'done' } });
    await eco.interofficeTick();
    const status = eco.status();
    assert.strictEqual(status.officeId, officeId);
    assert.ok(status.stats.turns >= 2);
    assert.ok(status.stats.crossRecv >= 1);
    assert.strictEqual(status.pendingPermissions, 0);
    const saved = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    assert.ok(saved.metrics.turns >= 2, 'the counters are persisted');
  });

  console.log(`\ne2e_ecosystem_test (${officeId}): ${passed} passed, ${failed} failed`);
  if (failed) { console.log(JSON.stringify(failures, null, 2)); process.exit(1); }
})().catch((e) => { console.error(e); process.exit(1); });
