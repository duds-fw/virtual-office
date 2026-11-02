'use strict';
/**
 * Verifies the Harbor side of the interoffice bridge: Harbor sends, Foundry
 * answers, Harbor decides, and the decision goes back over the bridge.
 *
 *   - a project handed to Foundry leaves as a signed `project_proposal` that
 *     carries the client's own acceptance checklist;
 *   - the proposal is sent once, not once per tick;
 *   - a `delivery_ready` from Foundry is checked against that checklist and
 *     recorded as a verdict on the project;
 *   - the verdict goes back over the bridge as `uatt_result` plus the
 *     decision, and the handoff state follows it;
 *   - a handoff state may not jump an edge that the protocol does not have.
 *
 * The exchange is a scratch directory and the office's state is scratch too,
 * so the run leaves neither the live board nor the live exchange touched.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');

// The exchange and the bridge secret are decided before interoffice.js is
// loaded: the module reads them once, when it loads.
const exchange = fs.mkdtempSync(path.join(os.tmpdir(), 'bridge-harbor-'));
process.env.INTEROFFICE_EXCHANGE_DIR = exchange;
process.env.INTEROFFICE_BRIDGE_SECRET = 'bridge-test-secret';

const { prepareState } = require('./test-state');
const STATE = prepareState('/tmp/agency-bridge-test');

const agency = require(path.join(ROOT, 'agency.js'));
const io = require(path.join(ROOT, 'interoffice.js'));
const outbox = require(path.join(ROOT, 'harbor-outbox.js'));
const inbox = require(path.join(ROOT, 'harbor-inbox.js'));
const office = require(path.join(ROOT, 'server.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

const sent = (from, to) => io.readAll({ from, to });

/** A call to the office's own API, as the owner. */
async function api(method, route, body) {
  const res = await fetch(`http://127.0.0.1:${process.env.PORT}${route}`, {
    method,
    headers: {
      'X-Agency-Token': `owner.${fs.readFileSync(path.join(STATE, 'owner.secret'), 'utf8').trim()}`,
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  try { json = await res.json(); } catch (_) { json = null; }
  return { status: res.status, json };
}

(async () => {
  // The office's API, served by this process: a second office process would
  // keep its own copy of the board and the two would write over each other.
  office.initCredentialStore();
  await new Promise((resolve) => office.server.listen(0, '127.0.0.1', resolve));
  process.env.PORT = String(office.server.address().port);

  console.log('\nHarbor sends the request');

  const project = agency.createProject({
    name: 'Harbor build request',
    goal: 'A trading strategy build request handed to Foundry.',
    client: 'harbor',
    budgetHours: 24,
    handoff: { to: 'foundry' },
  });
  check('the project is handed to Foundry', project.handoff && project.handoff.to === 'foundry');
  check('the handoff starts at requested', project.handoff.state === 'requested', project.handoff.state);

  const checklist = agency.setAcceptanceCriteria(project.id, [
    { id: 'ac_1', text: 'The commit ref of the delivered script is recorded in the delivery payload.' },
    { id: 'ac_2', text: 'The acceptance checklist of the request is stored on the Foundry project.' },
  ]);
  check('the client wrote its own checklist', checklist.ok === true && checklist.criteria.length === 2,
    JSON.stringify(checklist.errors || []));

  const sentFirst = outbox.once();
  check('the request goes over the bridge once', sentFirst.proposals === 1, JSON.stringify(sentFirst));

  const proposals = sent('harbor', 'foundry');
  check('one proposal was sent', proposals.length === 1, `${proposals.length}`);
  const proposal = proposals[0];
  check('the proposal is signed', io.verify(proposal) === true);
  check('the proposal is from Harbor to Foundry',
    proposal.from === 'harbor' && proposal.to === 'foundry');
  check('the proposal is a project proposal', proposal.kind === 'project_proposal', proposal.kind);
  check('the proposal names the Harbor project',
    proposal.payload.harborProjectId === project.id, proposal.payload.harborProjectId);
  check('the proposal carries the checklist',
    Array.isArray(proposal.payload.acceptanceCriteria) &&
    proposal.payload.acceptanceCriteria.length === 2 &&
    proposal.payload.acceptanceCriteria.every((c) => c.id && c.text));
  check('the proposal does not claim the criteria are met',
    proposal.payload.acceptanceCriteria.every((c) => c.met === undefined));

  const afterSend = agency.listProjects().projects.find((p) => p.id === project.id);
  check('the handoff moved to proposed', afterSend.handoff.state === 'proposed', afterSend.handoff.state);
  check('the handoff remembers the message it sent',
    afterSend.handoff.proposalMessageId === proposal.id);

  const sentAgain = outbox.once();
  check('the request is not sent twice', sentAgain.proposals === 0, JSON.stringify(sentAgain));
  check('still one proposal on the bridge', sent('harbor', 'foundry').length === 1);

  console.log('\nFoundry acknowledges the request');

  // The acknowledgement answers one request, so it names it. The client can
  // only find the project that carries its request by the id the request
  // carried.
  const ack = io.send({
    from: 'foundry',
    to: 'harbor',
    kind: 'proposal_ack',
    contact: 'kael',
    replyTo: proposal.id,
    payload: {
      protocol: 'io/1',
      messageId: 'io_ack_1',
      state: 'triaged',
      harborProjectId: project.id,
      foundryProjectId: 'proj_foundry_1',
      foundryTaskId: 'task_foundry_1',
      foundryOwner: 'kael',
      receivedAt: new Date().toISOString(),
      summary: 'Foundry acknowledged the request.',
    },
  });
  check('the acknowledgement is signed', io.verify(ack) === true);

  const acked = await inbox.once();
  check('the acknowledgement was received', acked.handled === 1, JSON.stringify(acked));

  const withPartner = agency.listProjects().projects.find((p) => p.id === project.id);
  check('the request knows the Foundry project that carries it',
    withPartner.handoff.partnerProjectId === 'proj_foundry_1',
    JSON.stringify(withPartner.handoff));

  console.log('\nHarbor answers the delivery');

  // A request without a checklist cannot be accepted later, so it is not sent.
  const bare = agency.createProject({ name: 'No checklist', goal: 'x', client: 'harbor', handoff: { to: 'foundry' } });
  const bareRun = outbox.once();
  check('a request without a checklist is not sent',
    sent('harbor', 'foundry').length === 1 && bare.handoff.state === 'requested',
    bare.handoff.state);

  const delivery = io.send({
    from: 'foundry',
    to: 'harbor',
    kind: 'delivery_ready',
    contact: 'kael',
    payload: {
      harborProjectId: project.id,
      foundryProjectId: 'proj_foundry_1',
      summary: 'The build is ready.',
      criteria: [
        { id: 'ac_1', text: 'x', met: true, metBy: ['task_1'], evidence: 'commit abc123' },
        { id: 'ac_2', text: 'y', met: false, metBy: [], evidence: null },
      ],
      deliverables: [],
      budgetHours: 24,
      hoursSpent: 20,
    },
  });
  check('the delivery notice was sent', io.verify(delivery) === true);

  const received = await inbox.once();
  check('the delivery was received', received.handled === 1, JSON.stringify(received));

  const delivered = agency.listProjects().projects.find((p) => p.id === project.id);
  check('the handoff moved to delivered', delivered.handoff.state === 'delivered', delivered.handoff.state);
  check('an unmet criterion means rework, not acceptance',
    delivered.handoff.decision === 'rework', delivered.handoff.decision);
  check('the verdict names the criterion that was not met',
    /ac_2/.test(delivered.handoff.note || ''), delivered.handoff.note);
  check('the delivery is kept as evidence',
    !!(delivered.handoff.evidence && Array.isArray(delivered.handoff.evidence.criteria)));

  console.log('\nHarbor sends the verdict back');

  const verdictRun = outbox.once();
  check('the verdict goes back over the bridge', verdictRun.verdicts === 1, JSON.stringify(verdictRun));

  const back = sent('harbor', 'foundry');
  const uatt = back.find((m) => m.kind === 'uatt_result');
  const rework = back.find((m) => m.kind === 'rework_request');
  check('the UAT result was sent', !!uatt, back.map((m) => m.kind).join(','));
  check('the decision was sent', !!rework, back.map((m) => m.kind).join(','));
  check('the UAT result answers the delivery', uatt && uatt.replyTo === delivery.id);
  check('the UAT result names the unmet criterion',
    uatt && Array.isArray(uatt.payload.unmet) && uatt.payload.unmet.includes('ac_2'),
    uatt ? JSON.stringify(uatt.payload.unmet) : '');
  check('the decision was made by the client, not by the builder',
    rework && rework.payload.decidedBy === 'po', rework ? rework.payload.decidedBy : '');

  const afterVerdict = agency.listProjects().projects.find((p) => p.id === project.id);
  check('the handoff moved to rework_requested',
    afterVerdict.handoff.state === 'rework_requested', afterVerdict.handoff.state);

  console.log('\nThe delivery comes back and is accepted');

  const second = io.send({
    from: 'foundry',
    to: 'harbor',
    kind: 'delivery_ready',
    contact: 'kael',
    payload: {
      harborProjectId: project.id,
      foundryProjectId: 'proj_foundry_1',
      summary: 'The rework is ready.',
      criteria: [
        { id: 'ac_1', text: 'x', met: true, metBy: ['task_1'], evidence: 'commit abc123' },
        { id: 'ac_2', text: 'y', met: true, metBy: ['task_2'], evidence: 'commit def456' },
      ],
      deliverables: [{ taskId: 'task_2', ref: 'def456' }],
    },
  });
  await inbox.once();
  const secondDelivery = agency.listProjects().projects.find((p) => p.id === project.id);
  check('every criterion met means acceptance',
    secondDelivery.handoff.decision === 'accept', secondDelivery.handoff.decision);

  outbox.once();
  const accepted = sent('harbor', 'foundry').find((m) => m.kind === 'accepted');
  check('the acceptance was sent', !!accepted, sent('harbor', 'foundry').map((m) => m.kind).join(','));
  check('the acceptance answers the delivery it checked',
    accepted && accepted.replyTo === second.id);

  const final = agency.listProjects().projects.find((p) => p.id === project.id);
  check('the handoff ended accepted', final.handoff.state === 'accepted', final.handoff.state);

  console.log('\nOne route, one owner');

  // The acceptance-criteria route is owned by a single handler, and that
  // handler honours `merge`. A repeat request must not be able to take back a
  // verdict that was reached against evidence.
  const owned = agency.createProject({
    name: 'Route ownership fixture',
    goal: 'A project whose checklist is rewritten by a repeat request.',
    client: 'harbor',
    budgetHours: 8,
  });
  agency.setAcceptanceCriteria(owned.id, [
    { id: 'ac_1', text: 'The delivered script carries its commit ref.' },
  ]);
  const marked = await api('POST', `/api/agency/project/${owned.id}/verify`, {
    criterionId: 'ac_1',
    met: true,
    evidence: 'commit aaaaaaa',
  });
  check('a criterion is verified against evidence',
    marked.json && marked.json.ok === true && marked.json.criterion &&
    marked.json.criterion.met === true,
    JSON.stringify(marked.json && marked.json.error));

  const merged = await api('POST', `/api/agency/project/${owned.id}/acceptance-criteria`, {
    merge: true,
    acceptanceCriteria: [
      { id: 'ac_1', text: 'The delivered script carries its commit ref.' },
      { id: 'ac_2', text: 'The request id of the Harbor project is on the record.' },
    ],
  });
  check('the merged request is accepted', merged.json && merged.json.ok === true,
    JSON.stringify(merged.json && merged.json.error));
  const ownedAfter = (await api('GET', `/api/agency/project/${owned.id}`)).json.project;
  const kept = ownedAfter && (ownedAfter.acceptanceCriteria || []).find((c) => c.id === 'ac_1');
  check('the merge kept the verdict on the criterion', kept && kept.met === true, JSON.stringify(kept));
  check('the merge kept the evidence behind the verdict',
    kept && kept.evidence === 'commit aaaaaaa', JSON.stringify(kept));
  check('the merge kept the moment the verdict was reached',
    kept && typeof kept.verifiedAt === 'number' && kept.verifiedAt > 0,
    JSON.stringify(kept && kept.verifiedAt));
  check('the merge added the criterion the project did not have',
    ownedAfter && ownedAfter.acceptanceCriteria.length === 2,
    ownedAfter ? String(ownedAfter.acceptanceCriteria.length) : 'no project');

  console.log('\nThe handoff only moves along the protocol');

  const illegal = agency.recordHandoff(project.id, { state: 'proposed' });
  check('an accepted handoff cannot be reopened',
    illegal.ok === false && illegal.reason === 'illegal_handoff_transition',
    JSON.stringify(illegal));

  const unknown = agency.recordHandoff(project.id, { state: 'shipped' });
  check('an unknown handoff state is refused',
    unknown.ok === false && unknown.reason === 'unknown_handoff_state',
    JSON.stringify(unknown));

  const other = agency.createProject({ name: 'Not handed over', goal: 'x', client: 'harbor' });
  const refused = agency.recordHandoff(other.id, { to: 'foundry' });
  check('a handoff to a known office is attached',
    refused.ok === true && refused.handoff.state === 'requested',
    JSON.stringify(refused.errors || []));

  const stray = agency.recordHandoff('proj_does_not_exist', { to: 'foundry' });
  check('a handoff on an unknown project is refused',
    stray.ok === false && stray.reason === 'project_not_registered');

  await new Promise((resolve) => office.server.close(resolve));
  fs.rmSync(exchange, { recursive: true, force: true });
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
