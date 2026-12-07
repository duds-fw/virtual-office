'use strict';
// ecosystem_test.js — the communication layer against fakes: a fake OpenCode
// bridge, a fake Slack API, an in-memory interoffice exchange and a fake
// board. No real agent runs, and nothing leaves this process.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ecosystem-'));
process.env.AGENCY_STATE_DIR = tmp;
process.env.OFFICE_ID = 'foundry';
for (const m of ['office-paths', 'office-context', 'comm-orchestrator', 'memory-store', 'employee-registry', 'ecosystem']) {
  try { delete require.cache[require.resolve(`../${m}`)]; } catch (e) { /* not loaded */ }
}
const comm = require('../comm-orchestrator');
const memory = require('../memory-store');
const registry = require('../employee-registry');
const { createEcosystem, parseAnswer } = require('../ecosystem');

const ROSTER = [
  { id: 'orch', name: 'Orion', title: 'Orchestrator Lead', matrixRole: 'orchestrator_lead', department: 'Leadership', phases: ['plan'], manager: true },
  { id: 'po', name: 'Mira', title: 'Product Owner', matrixRole: 'product_owner_product_manager', department: 'Product', phases: ['plan'], manager: true },
  { id: 'se', name: 'Sam', title: 'Software Engineer', matrixRole: 'software_engineer', department: 'Engineering', phases: ['delivery'], manager: false },
];
registry.configure({ roster: ROSTER });

// ---- fakes --------------------------------------------------------------
let bridgeSessionCount = 0;
function fakeBridge(answers = []) {
  let n = 0;
  const sessions = new Map();
  const prompts = [];
  const byEmployee = new Map();
  return {
    sessions,
    prompts,
    answers: { push(employeeId, answer) { if (!byEmployee.has(employeeId)) byEmployee.set(employeeId, []); byEmployee.get(employeeId).push(answer); } },
    async session(id) { return sessions.get(id) || null; },
    async createSession({ employeeId, metadata }) {
      n += 1;
      bridgeSessionCount += 1;
      const s = { id: `ses_test_${bridgeSessionCount}`, agent: 'office-employee', metadata: { officeId: metadata.officeId, employeeId } };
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
    send({ from, to, kind, payload, contact = 'x', priority = 'normal' }) { n += 1; const env = { id: `io_${n}`, from, to, kind, payload, contact, priority, createdAt: Date.now(), processed: false }; box.push(env); return env; },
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
  const eco = createEcosystem({
    officeId: 'foundry',
    officeName: 'Foundry Virtual Office',
    peerOffice: 'harbor',
    stateFile: path.join(tmp, `ecosystem-${ecosystemCount}.json`),
    registry, bridge, slack, interoffice, agency, comm, memory,
    linkedProjects: overrides.linkedProjects || (() => [{ id: 'proj_linked', peerProjectId: 'proj_harbor' }]),
    maxTurnsPerHour: overrides.maxTurnsPerHour || 20,
    log: () => {},
  });
  return { eco, bridge, slack, interoffice, agency };
}
function newConv() { return comm.createConversation({ officeId: 'foundry', topic: 'test', participants: ['orch'], maxTurns: 100 }); }

(async () => {
  // ---- answer parsing ----
  const parsed = parseAnswer('All good here.\nSTATUS: done\nACTION: {"kind":"message_employee","employee":"Sam","message":"hi"}');
  assert.strictEqual(parsed.reply, 'All good here.');
  assert.strictEqual(parsed.status, 'done');
  assert.strictEqual(parsed.action.kind, 'message_employee');
  const bad = parseAnswer('text\nACTION: {not json}');
  assert.strictEqual(bad.action, null);
  assert.ok(bad.actionError);

  // ---- sessions: one per employee, reused, never another employee's ----
  {
    const { eco, bridge } = makeEcosystem();
    const conv = newConv();
    const a1 = await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'se', incoming: 'hello' });
    assert.strictEqual(a1.ok, true);
    const seSession = registry.sessionOf('se').sessionId;
    const o1 = await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'orch', incoming: 'hello' });
    assert.strictEqual(o1.ok, true);
    const orchSession = registry.sessionOf('orch').sessionId;
    assert.notStrictEqual(seSession, orchSession);
    await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'se', incoming: 'again' });
    assert.strictEqual(registry.sessionOf('se').sessionId, seSession, 'a live session is reused');
    // a session that died is replaced, and the binding moves
    bridge.sessions.delete(seSession);
    await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'se', incoming: 'after restart' });
    assert.notStrictEqual(registry.sessionOf('se').sessionId, seSession, 'a dead session is replaced');
    // a session tagged for somebody else is never reused
    const foreign = await bridge.createSession({ employeeId: 'po', metadata: { officeId: 'foundry' } });
    const bound = registry.bindSession('po', { sessionId: foreign.id, metadata: foreign.metadata });
    assert.strictEqual(bound.ok, true);
    const poTurn = await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'po', incoming: 'hi' });
    assert.strictEqual(poTurn.ok, true);
    assert.strictEqual(registry.sessionOf('po').sessionId, foreign.id);
    // a live session filed under another office's tree is never reused,
    // even when its office and employee tags are right
    bridge.directory = '/home/stocks/virtual-office';
    const wrong = await bridge.createSession({ employeeId: 'po', metadata: { officeId: 'foundry' } });
    wrong.location = { directory: '/root' };
    registry.bindSession('po', { sessionId: wrong.id, metadata: wrong.metadata });
    const movedTurn = await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'po', incoming: 'hi' });
    assert.strictEqual(movedTurn.ok, true);
    assert.notStrictEqual(registry.sessionOf('po').sessionId, wrong.id, 'a session outside the office tree is replaced');
    assert.strictEqual(bridge.sessions.has(wrong.id), false, 'the superseded session of this office is removed');
    // ... while a session tagged for another employee is replaced but never deleted
    const foreignSession = await bridge.createSession({ employeeId: 'se', metadata: { officeId: 'foundry' } });
    registry.bindSession('po', { sessionId: foreignSession.id, metadata: foreignSession.metadata });
    const poAgain = await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'po', incoming: 'hi' });
    assert.strictEqual(poAgain.ok, true);
    assert.notStrictEqual(registry.sessionOf('po').sessionId, foreignSession.id, 'another employee session is never reused');
    assert.ok(bridge.sessions.has(foreignSession.id), 'another employee session is never deleted');
  }

  // ---- one role, one session: concurrent turns share the one session ----
  {
    const { eco, bridge } = makeEcosystem();
    const [a, b] = await Promise.all([eco.ensureSession('qa'), eco.ensureSession('qa')]);
    assert.strictEqual(a.ok, true);
    assert.strictEqual(b.ok, true);
    assert.strictEqual(a.sessionId, b.sessionId, 'two concurrent turns share one session');
    assert.strictEqual(registry.sessionOf('qa').sessionId, a.sessionId, 'the binding names that session');
    assert.strictEqual(bridge.sessions.size, 1, 'one role, one session: no second session was minted');
  }

  // ---- a read that failed is not a missing session ----
  {
    const { eco, bridge } = makeEcosystem();
    const first = await eco.ensureSession('ns');
    assert.strictEqual(first.ok, true);
    const failing = makeEcosystem({
      bridge: { ...bridge, async session() { throw new Error('Could not reach server at http://127.0.0.1:4099'); } },
    }).eco;
    const second = await failing.ensureSession('ns');
    assert.strictEqual(second.ok, false, 'a failed read does not become a new session');
    assert.strictEqual(second.reason, 'session_unreadable');
    assert.strictEqual(registry.sessionOf('ns').sessionId, first.sessionId, 'the binding is untouched');
    assert.strictEqual(bridge.sessions.size, 1, 'no session was minted on the strength of a failed read');
  }

  // ---- hourly cap ----
  {
    const { eco } = makeEcosystem({ maxTurnsPerHour: 2 });
    const conv = newConv();
    assert.strictEqual((await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'se', incoming: '1' })).ok, true);
    assert.strictEqual((await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'se', incoming: '2' })).ok, true);
    const third = await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'se', incoming: '3' });
    assert.strictEqual(third.ok, false);
    assert.strictEqual(third.reason, 'hourly_cap');
  }

  // ---- Slack: thread continuity and dedupe ----
  {
    const { eco, slack } = makeEcosystem();
    const first = await eco.handleSlackMessage({ channel: { id: 'C1', name: 'foundry' }, ts: '100.1', userId: 'U1', userName: 'Owner', text: '@Sam can you look at the deploy?' });
    assert.strictEqual(first.ok, true);
    assert.strictEqual(slack.posted.length, 1);
    assert.strictEqual(slack.posted[0].threadTs, '100.1');
    const dup = await eco.handleSlackMessage({ channel: { id: 'C1', name: 'foundry' }, ts: '100.1', userId: 'U1', userName: 'Owner', text: '@Sam can you look at the deploy?' });
    assert.strictEqual(dup.skipped, 'duplicate');
    assert.strictEqual(slack.posted.length, 1);
    const reply = await eco.handleSlackMessage({ channel: { id: 'C1', name: 'foundry' }, ts: '100.2', threadTs: '100.1', userId: 'U1', userName: 'Owner', text: 'thanks, and the tests?' });
    assert.strictEqual(reply.ok, true);
    const convs = comm.listConversations({ officeId: 'foundry' }).filter((c) => String(c.createdBy || '').startsWith('slack:'));
    assert.strictEqual(convs.length, 1, 'one conversation per Slack thread');
  }

  // ---- actions: message a peer, delegate a task, share memory ----
  {
    const { eco, agency, interoffice, bridge } = makeEcosystem();
    bridge.answers.push('orch', { ok: true, text: 'Checking.\nACTION: {"kind":"message_employee","employee":"Sam","message":"please verify the release"}', messageId: 'm1' });
    const conv = newConv();
    const t = await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'orch', incoming: 'coordinate the release' });
    assert.strictEqual(t.ok, true, JSON.stringify(t));
    assert.strictEqual(t.actionResult.ok, true, JSON.stringify(t.actionResult));
    assert.ok(t.actionResult.discussionId, 'a peer message opens a discussion');
    const discussion = comm.getConversation(t.actionResult.discussionId);
    assert.ok(discussion.participants.some((p) => (p.employeeId || p) === 'se'));

    bridge.answers.push('orch', { ok: true, text: 'Delegating.\nACTION: {"kind":"delegate_task","employee":"harbor:ella","title":"Harbor audit","description":"please audit"}', messageId: 'm2' });
    const cross = await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'orch', incoming: 'delegate to harbor' });
    assert.strictEqual(cross.actionResult.ok, true);
    const env = interoffice.box.find((e) => e.kind === 'task_delegation');
    assert.ok(env, 'a cross-office delegation is a signed envelope');
    assert.strictEqual(env.to, 'harbor');
    assert.strictEqual(env.payload.toEmployee, 'ella');

    bridge.answers.push('orch', { ok: true, text: 'Noting it.\nACTION: {"kind":"share_memory","projectId":"proj_linked","key":"decision","value":"ship on friday"}', messageId: 'm3' });
    const shared = await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'orch', incoming: 'record the decision' });
    assert.strictEqual(shared.actionResult.ok, true);
    const crossRec = memory.readCrossShared('proj_linked', { officeId: 'foundry', employeeId: 'orch' });
    assert.ok(crossRec && crossRec.entries.length === 1);
    assert.deepStrictEqual(crossRec.participants.sort(), ['foundry', 'harbor']);

    // an unlinked project is refused
    bridge.answers.push('orch', { ok: true, text: 'Trying.\nACTION: {"kind":"share_memory","projectId":"proj_other","key":"k","value":"v"}', messageId: 'm4' });
    const refused = await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'orch', incoming: 'share elsewhere' });
    assert.strictEqual(refused.actionResult.ok, false);
    assert.strictEqual(refused.actionResult.reason, 'no_linked_project');

    // a role without cross-office policy cannot target the other office
    bridge.answers.push('se', { ok: true, text: 'Ping.\nACTION: {"kind":"message_employee","employee":"harbor:ella","message":"hi"}', messageId: 'm5' });
    const denied = await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'se', incoming: 'ping harbor' });
    assert.strictEqual(denied.actionResult.ok, false);
    assert.strictEqual(denied.actionResult.reason, 'cross_office_denied');

    // a blocker updates the board task
    const task = agency.createTask({ title: 'release', ownerId: 'se' });
    bridge.answers.push('se', { ok: true, text: `Blocked.\nACTION: {"kind":"report_blocker","taskId":"${task.id}","reason":"dependency missing"}`, messageId: 'm6' });
    await eco.runEmployeeTurn({ conversationId: conv.id, employeeId: 'se', incoming: 'status?' });
    assert.strictEqual(agency.board.tasks.find((x) => x.id === task.id).status, 'blocked');
  }

  // ---- interoffice inbound ----
  {
    const { eco, interoffice } = makeEcosystem();
    const origin = comm.createConversation({ officeId: 'harbor', topic: 'cross office topic', participants: [{ officeId: 'harbor', employeeId: 'ella' }, { officeId: 'foundry', employeeId: 'se' }], crossOffice: true });
    interoffice.box.push({
      id: 'io_x1', from: 'harbor', to: 'foundry', kind: 'employee_message', contact: 'ella', processed: false,
      payload: {
        conversationId: origin.id,
        conversation: { id: origin.id, topic: origin.topic, participants: origin.participants, messages: [{ from: 'ella', fromOffice: 'harbor', text: 'Can you check the build?' }], importedFrom: 'harbor' },
        fromEmployee: 'ella', toEmployee: 'se', text: 'Can you check the build?', hopsLeft: 3,
      },
    });
    const tick = await eco.interofficeTick();
    assert.strictEqual(tick.handled, 1);
    assert.strictEqual(interoffice.box[0].processed, true, 'handled envelopes are marked processed');
    const reply = interoffice.box.find((e) => e.kind === 'employee_message' && e.from === 'foundry');
    assert.ok(reply, 'the discussion continues back to the origin office');
    assert.strictEqual(reply.payload.hopsLeft, 2);
    const local = comm.getConversation(origin.id);
    assert.ok(local.messages.length >= 2, 'the peer copy keeps the transcript');

    // a non-ecosystem kind is left to the office inbox
    interoffice.box.push({ id: 'io_x2', from: 'harbor', to: 'foundry', kind: 'status_update', payload: { state: 'ok' }, processed: false });
    const tick2 = await eco.interofficeTick();
    assert.strictEqual(tick2.handled, 0);
    assert.strictEqual(interoffice.box.find((e) => e.id === 'io_x2').processed, false);
  }

  // ---- cross-office task delegation inbound ----
  {
    const { eco, interoffice, agency } = makeEcosystem();
    interoffice.box.push({ id: 'io_t1', from: 'harbor', to: 'foundry', kind: 'task_delegation', contact: 'ella', processed: false, payload: { fromEmployee: 'ella', toEmployee: 'se', title: 'Review the patch', description: 'please review' } });
    const tick = await eco.interofficeTick();
    assert.strictEqual(tick.handled, 1);
    assert.ok(agency.board.tasks.some((t) => t.title.includes('Review the patch')), 'the delegated task is on the local board');
    const result = interoffice.box.find((e) => e.kind === 'task_delegation_result');
    assert.ok(result && result.to === 'harbor');
  }

  // ---- proactive: baseline first, then only real changes ----
  {
    const { eco, agency, slack } = makeEcosystem();
    const first = await eco.proactiveTick();
    assert.strictEqual(first.baseline, true);
    assert.strictEqual((await eco.proactiveTick()).triggers, 0);
    const task = agency.createTask({ title: 'Deploy the release', ownerId: 'se' });
    agency.setTaskStatus(task.id, 'blocked', 'registry down');
    const changed = await eco.proactiveTick();
    assert.ok(changed.triggers >= 1);
    assert.ok(changed.results.some((r) => r.trigger === 'task_blocked'));
    // the employee decided nothing needed saying (plain reply, no STATUS),
    // so it is reported but not spammed to the channel
    assert.strictEqual((await eco.proactiveTick()).triggers, 0, 'the baseline is not fired twice');
  }

  // ---- status ----
  {
    const { eco } = makeEcosystem();
    const s = eco.status();
    assert.strictEqual(s.officeId, 'foundry');
    assert.strictEqual(s.employees, 3);
    assert.ok(s.interoffice.kinds.includes('employee_message'));
  }

  console.log('ecosystem_test: ok');
})().catch((e) => { console.error(e); process.exit(1); });
