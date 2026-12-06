'use strict';
// meetings_test.js — the meeting record, decisions, action items and the
// cross-office turn, against fakes.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'meetings-'));
process.env.AGENCY_STATE_DIR = tmp;
process.env.OFFICE_ID = 'foundry';
for (const m of ['office-paths', 'office-context', 'comm-orchestrator', 'employee-registry', 'meetings']) {
  try { delete require.cache[require.resolve(`../${m}`)]; } catch (e) { /* not loaded */ }
}
const comm = require('../comm-orchestrator');
const registry = require('../employee-registry');
const { createMeetings } = require('../meetings');

registry.configure({ roster: [
  { id: 'orch', name: 'Orion', title: 'Orchestrator Lead', matrixRole: 'orchestrator_lead', department: 'Leadership', phases: ['plan'], manager: true },
  { id: 'se', name: 'Sam', title: 'Software Engineer', matrixRole: 'software_engineer', department: 'Engineering', phases: ['delivery'], manager: false },
] });

function fakeAgency() {
  const board = { tasks: [], decisions: [] };
  let n = 0;
  return {
    board,
    createTask({ title, ownerId, projectId }) { n += 1; const t = { id: `task_${n}`, title, ownerId, projectId }; board.tasks.push(t); return t; },
    raiseDecision({ question, options }) { n += 1; const d = { id: `dec_${n}`, question, options, status: 'open' }; board.decisions.push(d); return d; },
    answerDecision(id, optionId) { const d = board.decisions.find((x) => x.id === id); if (d) { d.status = 'answered'; d.answer = optionId; } return d; },
  };
}
function fakeInteroffice() {
  const box = [];
  let n = 0;
  return {
    box,
    send({ from, to, kind, payload, contact }) { n += 1; const env = { id: `io_${n}`, from, to, kind, payload, contact }; box.push(env); return env; },
  };
}
function fakeEcosystem(turns = []) {
  const calls = [];
  return {
    calls,
    async runEmployeeTurn({ conversationId, employeeId, incoming }) {
      calls.push({ conversationId, employeeId, incoming });
      const scripted = turns.shift();
      const answer = scripted || { ok: true, reply: `${employeeId} considered it`, status: 'continue' };
      // Like the real turn: the employee's reply is recorded in the transcript.
      comm.addMessage(conversationId, { from: employeeId, fromOffice: 'foundry', text: answer.reply, context: true });
      return answer;
    },
    conversationSnapshot(conv) { return { id: conv.id, officeId: conv.officeId, topic: conv.topic, participants: conv.participants, messages: conv.messages.slice(-10) }; },
  };
}

(async () => {
  const agency = fakeAgency();
  const interoffice = fakeInteroffice();
  const ecosystem = fakeEcosystem([{ ok: true, reply: 'Agreed, ship it.', status: 'done' }]);
  const meetings = createMeetings({ officeId: 'foundry', peerOffice: 'harbor', registry, comm, interoffice, agency, ecosystem, log: () => {} });

  // ---- record, agenda, participants ----
  const m = meetings.createMeeting({ title: 'Release readiness', agenda: ['Scope', 'Risks'], participants: ['se'], projectId: 'proj_1', createdBy: 'orch' });
  assert.match(m.id, /^mtg_/);
  meetings.addAgendaItem(m.id, 'Timeline');
  assert.strictEqual(meetings.getMeeting(m.id).agenda.length, 3);
  meetings.addParticipant(m.id, { officeId: 'foundry', employeeId: 'orch' });
  assert.strictEqual(meetings.getMeeting(m.id).participants.length, 2);

  // ---- decisions reach the board when the meeting has a project ----
  const decision = meetings.recordDecision(m.id, { question: 'Ship this week?', options: ['yes', 'no'], chosen: 'yes', decidedBy: 'orch' });
  assert.ok(decision.boardDecisionId, 'the decision is recorded on the board');
  const boardDecision = agency.board.decisions.find((d) => d.id === decision.boardDecisionId);
  assert.strictEqual(boardDecision.status, 'answered');

  // ---- action items become tasks on follow-up ----
  const item = meetings.addActionItem(m.id, { text: 'Write the rollback plan', owner: 'se' });
  assert.strictEqual(item.status, 'pending');
  const followUp = meetings.followUp(m.id, { id: 'orch', kind: 'agent', matrixRole: 'orchestrator_lead', scopes: [] });
  assert.strictEqual(followUp.ok, true);
  assert.strictEqual(followUp.created.length, 1);
  assert.ok(meetings.getMeeting(m.id).actionItems[0].taskId);

  // ---- a session runs real turns and pauses when the agenda is covered ----
  const session = await meetings.runSession(m.id, { maxTurns: 2 });
  assert.strictEqual(session.ok, true);
  assert.ok(meetings.getMeeting(m.id).turns.length >= 1);
  assert.ok(ecosystem.calls.length >= 1);
  assert.ok(meetings.getMeeting(m.id).conversationId);

  // ---- summary and close ----
  const summary = meetings.summarize(m.id);
  assert.strictEqual(summary.decisions.length, 1);
  assert.strictEqual(summary.actionItems.length, 1);
  const closed = meetings.closeMeeting(m.id);
  assert.strictEqual(closed.status, 'closed');
  assert.strictEqual(comm.getConversation(closed.conversationId).status, 'completed');

  // ---- cross-office meeting: the turn is handed over, then resumes ----
  {
    const ec = fakeEcosystem([{ ok: true, reply: 'From Harbor: looks good.', status: 'continue' }]);
    const io = fakeInteroffice();
    const mt = createMeetings({ officeId: 'foundry', peerOffice: 'harbor', registry, comm, interoffice: io, agency: null, ecosystem: ec, log: () => {} });
    const cross = mt.createMeeting({ title: 'Joint review', agenda: ['Findings'], participants: [{ officeId: 'foundry', employeeId: 'se' }, { officeId: 'harbor', employeeId: 'ella' }], crossOffice: true, createdBy: 'orch', maxTurns: 2 });
    const run = await mt.runSession(cross.id, { maxTurns: 2 });
    assert.strictEqual(run.status, 'awaiting_peer');
    assert.strictEqual(mt.getMeeting(cross.id).status, 'awaiting_peer');
    const env = io.box.find((e) => e.kind === 'meeting_turn');
    assert.ok(env, 'the turn travels as a meeting_turn envelope');
    assert.strictEqual(env.to, 'harbor');

    // the peer office imports the meeting and answers the turn
    const peerRegistry = { get: (id) => (id === 'se' ? registry.get('se') : null), liaison: () => null };
    const peerEco = fakeEcosystem([{ ok: true, reply: 'Peer answer', status: 'done' }]);
    const peerIo = fakeInteroffice();
    const peerMeetings = createMeetings({ officeId: 'harbor', peerOffice: 'foundry', registry: peerRegistry, comm, interoffice: peerIo, agency: null, ecosystem: peerEco, log: () => {}, dir: path.join(tmp, 'peer-meetings') });
    const handled = await peerMeetings.handleTurn({ from: 'foundry', to: 'harbor', kind: 'meeting_turn', payload: { meeting: env.payload.meeting, conversationId: env.payload.conversationId, fromEmployee: 'se', toEmployee: 'se', agendaItem: 'Findings', hopsLeft: 1 } });
    assert.strictEqual(handled.ok, true);
    assert.ok(peerMeetings.getMeeting(cross.id), 'the peer keeps its own copy of the meeting');
    const resume = peerIo.box.find((e) => e.kind === 'meeting_turn' && e.payload.resume);
    assert.ok(resume, 'the peer sends the continuation back');
    assert.strictEqual(resume.to, 'foundry');

    // the origin records the peer's answer and continues under the shared budget
    const resumed = await mt.handleTurn({ from: 'harbor', to: 'foundry', kind: 'meeting_turn', payload: resume.payload });
    assert.strictEqual(resumed.ok, true);
    const after = mt.getMeeting(cross.id);
    assert.strictEqual(after.turns.length, 2, 'both offices\' turns are on the origin record');
    assert.strictEqual(after.turns[1].officeId, 'harbor');
    assert.strictEqual(after.status, 'in_session');
  }

  // ---- a malformed meeting snapshot is refused ----
  assert.strictEqual(meetings.importMeeting({ id: 'not-a-meeting' }), null);
  assert.strictEqual(meetings.importMeeting({ id: 'mtg_ok', title: 'x' }).id, 'mtg_ok');

  console.log('meetings_test: ok');
})().catch((e) => { console.error(e); process.exit(1); });
