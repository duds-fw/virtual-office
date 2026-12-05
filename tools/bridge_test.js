'use strict';
/**
 * Verifies the Foundry side of the interoffice bridge: a request that arrives
 * from Harbor becomes staffable work, a delivery that is ready goes back to
 * the client with its evidence, and the client's verdict closes the loop.
 *
 *   - a `project_proposal` becomes a Foundry project with `client: 'harbor'`,
 *     the client's own checklist and a Planning task the office can staff;
 *   - the same request sent again joins the project that is already open:
 *     no second project, no second task, and no criterion that was already
 *     verified is cleared;
 *   - a project whose done gate holds and that has entered `acceptance`
 *     sends a `delivery_ready` notice carrying the criteria, the
 *     deliverables and the hours;
 *   - the client's acceptance closes the project and the handoff.
 *
 * The office's own API serves the requests, in this process: a second office
 * process would keep its own copy of the board and the two would write over
 * each other. The exchange is a scratch directory and so is the board.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');

// The exchange and the bridge secret are decided before interoffice.js is
// loaded: the module reads them once, when it loads.
const exchange = fs.mkdtempSync(path.join(os.tmpdir(), 'bridge-foundry-'));
process.env.INTEROFFICE_EXCHANGE_DIR = exchange;
process.env.INTEROFFICE_BRIDGE_SECRET = 'bridge-test-secret';

const { prepareState } = require('./test-state');
// The exchange is scratch, and so is the board. The board's scratch directory
// is not the office's live state directory: a deployment may keep its book
// anywhere, and the harness must not empty it.
const STATE = prepareState('/tmp/agency-bridge-harness');

const agency = require(path.join(ROOT, 'agency.js'));
const io = require(path.join(ROOT, 'interoffice.js'));
const office = require(path.join(ROOT, 'server.js'));
const inbox = require(path.join(ROOT, 'foundry-inbox.js'));
const outbox = require(path.join(ROOT, 'foundry-outbox.js'));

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

// The verifier is the caller the office authenticated (SEC-04): the criteria
// are checked by a role that did not deliver them.
const VERIFIER = { id: 'qa', kind: 'agent', matrixRole: 'quality_assurance', name: 'QA', scopes: ['board'] };

/** A task that is finished, with the deliverable that proves it. */
function finishedTask(projectId, title, ref) {
  // The work is the Product Owner's, and the client is the one that accepts
  // it: the office may not accept its own evidence.
  const agent = agency.ROSTER.find((a) => a.matrixRole === 'product_owner_product_manager');
  const task = agency.createTask({
    title,
    projectId,
    phase: 'Planning',
    role: 'product_owner_product_manager',
    estimateHours: 4,
  });
  const assigned = agency.assignTask(task.id, agent.id, 'orchestrator_lead');
  if (!assigned.ok) return { task, error: `assign: ${assigned.reason}` };
  agency.setTaskStatus(task.id, 'in_progress', null, agent.id);
  agency.setTaskStatus(task.id, 'review', null, agent.id);
  const deliverable = agency.updateTask(task.id, {
    deliverable: { kind: 'code', summary: `${title} was written`, ref },
  }, 'client');
  if (!deliverable.ok) return { task, error: `deliverable: ${deliverable.reason}` };
  const done = agency.setTaskStatus(task.id, 'done', null, 'client');
  if (!done.ok) return { task, error: `done: ${done.reason}` };
  return { task, error: null };
}

(async () => {
  // The office's API, served by this process.
  office.initCredentialStore();
  await new Promise((resolve) => office.server.listen(0, '127.0.0.1', resolve));
  process.env.PORT = String(office.server.address().port);

  console.log('\nFoundry delivers a finished build');

  const project = agency.createProject({
    name: 'Delivery notice fixture',
    goal: 'A build that is ready to be handed to the client.',
    client: 'harbor',
    budgetHours: 24,
    handoff: { to: 'harbor', partnerProjectId: 'proj_harbor_1' },
  });
  check('the project is handed to Harbor', project.handoff && project.handoff.to === 'harbor');

  const checklist = agency.setAcceptanceCriteria(project.id, [
    { id: 'ac_1', text: 'The commit ref of the delivered script is recorded in the delivery payload.' },
    { id: 'ac_2', text: 'The acceptance checklist of the request is stored on the Foundry project.' },
  ]);
  check('the checklist is on the project', checklist.ok === true, JSON.stringify(checklist.errors || []));

  const one = finishedTask(project.id, 'Write the strategy script', 'aaaaaaa');
  check('the first task is done', !one.error, one.error);
  const two = finishedTask(project.id, 'Record the acceptance checklist', 'bbbbbbb');
  check('the second task is done', !two.error, two.error);

  const verified = agency.verifyCriterion(project.id, 'ac_1', true, 'commit aaaaaaa', { metBy: [one.task.id], caller: VERIFIER });
  check('the first criterion is met with evidence', verified.ok === true, JSON.stringify(verified.errors || []));
  const verifiedTwo = agency.verifyCriterion(project.id, 'ac_2', true, 'commit bbbbbbb', { metBy: [two.task.id], caller: VERIFIER });
  check('the second criterion is met with evidence', verifiedTwo.ok === true, JSON.stringify(verifiedTwo.errors || []));

  for (const to of ['triaged', 'planning', 'delivering']) {
    const moved = agency.transitionProject(project.id, to, { actingRole: 'product_owner_product_manager' });
    check(`the project moves to ${to}`, moved.ok === true, JSON.stringify(moved.errors || []));
  }
  const toAcceptance = agency.transitionProject(project.id, 'acceptance', {
    actingRole: 'client',
    delivery: { summary: 'The build is ready.', items: [] },
  });
  check('the project enters acceptance', toAcceptance.ok === true, JSON.stringify(toAcceptance.errors || []));

  const noticeRun = outbox.once();
  check('the delivery notice goes out once', noticeRun.notices === 1, JSON.stringify(noticeRun));

  const notices = sent('foundry', 'harbor');
  check('one delivery notice was sent', notices.length === 1, `${notices.length}`);
  const notice = notices[0];
  check('the notice is signed', io.verify(notice) === true);
  check('the notice is from Foundry to Harbor',
    notice.from === 'foundry' && notice.to === 'harbor');
  check('the notice is a delivery notice', notice.kind === 'delivery_ready', notice.kind);
  check('the notice names the Harbor project',
    notice.payload.harborProjectId === 'proj_harbor_1', notice.payload.harborProjectId);
  check('the notice names the Foundry project',
    notice.payload.foundryProjectId === project.id);
  check('the notice carries every criterion',
    notice.payload.criteria.length === 2 &&
    notice.payload.criteria.every((c) => c.met === true && c.evidence));
  check('the notice carries the deliverables with their refs',
    notice.payload.deliverables.length === 2 &&
    notice.payload.deliverables.some((d) => d.ref === 'aaaaaaa'),
    JSON.stringify(notice.payload.deliverables));
  check('the notice carries the hours spent', notice.payload.hoursSpent === 8,
    String(notice.payload.hoursSpent));

  const again = outbox.once();
  check('the notice is not sent twice', again.notices === 0, JSON.stringify(again));

  console.log('\nFoundry takes a request from Harbor');

  const proposal = io.send({
    from: 'harbor',
    to: 'foundry',
    kind: 'project_proposal',
    contact: 'ella',
    payload: {
      title: 'Harbor build request',
      goal: 'Build the trading strategy Harbor asked for.',
      estimatedHours: 24,
      harborProjectId: 'proj_harbor_2',
      acceptanceCriteria: [
        { id: 'ac_1', text: 'The commit ref of the delivered script is recorded in the delivery payload.' },
        { id: 'ac_2', text: 'The acceptance checklist of the request is stored on the Foundry project.' },
      ],
    },
  });
  check('the proposal is signed', io.verify(proposal) === true);

  const received = await inbox.once();
  check('the proposal was received', received.acknowledged === 1, JSON.stringify(received));

  const projects = (await api('GET', '/api/agency/projects')).json.projects || [];
  const carried = projects.find((p) => p.name === 'Harbor build request');
  check('the request became a Foundry project', !!carried, projects.map((p) => p.name).join(','));
  check('the project is Harbor\'s', carried && carried.client === 'harbor');
  check('the project answers to the Harbor request',
    carried && carried.handoff && carried.handoff.to === 'harbor' &&
    carried.handoff.partnerProjectId === 'proj_harbor_2',
    carried && carried.handoff ? JSON.stringify(carried.handoff) : '');
  const carriedDetail = carried ? (await api('GET', `/api/agency/project/${carried.id}`)).json.project : null;
  check('the project carries the client checklist',
    carriedDetail && Array.isArray(carriedDetail.acceptanceCriteria) &&
    carriedDetail.acceptanceCriteria.length === 2,
    carriedDetail ? String((carriedDetail.acceptanceCriteria || []).length) : 'no project');

  const state = (await api('GET', '/api/agency/state')).json;
  const tasks = (state && state.tasks) || [];
  const planning = tasks.filter((t) => t.projectId === (carried && carried.id) && t.phase === 'Planning');
  check('the office can staff the request', planning.length === 1,
    tasks.filter((t) => t.projectId === (carried && carried.id)).map((t) => `${t.title}/${t.phase}`).join(', '));

  // A verdict reached against evidence belongs to the claim it was checked
  // against. The repeat proposal must not be able to take it back: the
  // acceptance-criteria route is owned by one handler, and that handler
  // honours `merge`.
  const carriedTask = planning[0] && planning[0].id;
  const marked = await api('POST', `/api/agency/project/${carried.id}/verify`, {
    criterionId: 'ac_1',
    met: true,
    evidence: 'commit aaaaaaa records the delivered script',
    metBy: carriedTask ? [carriedTask] : [],
  });
  check('a criterion on the request is verified against evidence',
    marked.json && marked.json.ok === true && marked.json.criterion &&
    marked.json.criterion.met === true,
    JSON.stringify(marked.json && marked.json.error));

  const acks = sent('foundry', 'harbor').filter((m) => m.kind === 'proposal_ack');
  check('the request was acknowledged', acks.length === 1, sent('foundry', 'harbor').map((m) => m.kind).join(','));
  check('the acknowledgement names the Foundry project',
    acks[0] && acks[0].payload.foundryProjectId === (carried && carried.id));
  check('the acknowledgement names the Harbor request it answers',
    acks[0] && acks[0].payload.harborProjectId === 'proj_harbor_2',
    JSON.stringify(acks[0] && acks[0].payload));

  console.log('\nThe same request again joins the open project');

  const repeat = io.send({
    from: 'harbor',
    to: 'foundry',
    kind: 'project_proposal',
    contact: 'ella',
    payload: {
      title: 'Harbor build request',
      goal: 'Build the trading strategy Harbor asked for.',
      estimatedHours: 24,
      harborProjectId: 'proj_harbor_2',
      acceptanceCriteria: [
        { id: 'ac_1', text: 'The commit ref of the delivered script is recorded in the delivery payload.' },
        { id: 'ac_2', text: 'The acceptance checklist of the request is stored on the Foundry project.' },
        { id: 'ac_3', text: 'The request id of the Harbor project is stored on the Foundry project record.' },
      ],
    },
  });
  await inbox.once();

  const afterRepeat = (await api('GET', '/api/agency/projects')).json.projects || [];
  const stillOne = afterRepeat.filter((p) => p.name === 'Harbor build request');
  check('the repeat did not open a second project', stillOne.length === 1, `${stillOne.length}`);
  const repeatDetail = stillOne[0]
    ? (await api('GET', `/api/agency/project/${stillOne[0].id}`)).json.project
    : null;
  check('the repeat did not clear what was verified',
    repeatDetail && Array.isArray(repeatDetail.acceptanceCriteria) &&
    repeatDetail.acceptanceCriteria.length === 3,
    repeatDetail ? String((repeatDetail.acceptanceCriteria || []).length) : 'no project');
  const kept = repeatDetail && (repeatDetail.acceptanceCriteria || []).find((c) => c.id === 'ac_1');
  check('the repeat kept the verdict on the criterion',
    kept && kept.met === true, JSON.stringify(kept));
  check('the repeat kept the evidence behind the verdict',
    kept && kept.evidence === 'commit aaaaaaa records the delivered script',
    JSON.stringify(kept));
  check('the repeat kept the moment the verdict was reached',
    kept && typeof kept.verifiedAt === 'number' && kept.verifiedAt > 0,
    JSON.stringify(kept && kept.verifiedAt));
  const tasksAfter = ((await api('GET', '/api/agency/state')).json.tasks || [])
    .filter((t) => t.projectId === (stillOne[0] && stillOne[0].id));
  check('the repeat did not open a second task', tasksAfter.length === 1, `${tasksAfter.length}`);

  console.log('\nThe client accepts the delivery');

  const verdict = io.send({
    from: 'harbor',
    to: 'foundry',
    kind: 'accepted',
    contact: 'ella',
    payload: {
      harborProjectId: 'proj_harbor_1',
      foundryProjectId: project.id,
      decision: 'accept',
      note: 'every acceptance criterion is met with evidence',
      decidedBy: 'po',
    },
  });
  check('the verdict is signed', io.verify(verdict) === true);
  await inbox.once();

  const closed = (await api('GET', '/api/agency/projects')).json.projects || [];
  const closedProject = closed.find((p) => p.id === project.id);
  check('the accepted project is closed', closedProject && closedProject.status === 'done',
    closedProject ? closedProject.status : 'missing');
  check('the handoff ended accepted',
    closedProject && closedProject.handoff && closedProject.handoff.state === 'accepted',
    closedProject && closedProject.handoff ? closedProject.handoff.state : 'missing');

  const replies = sent('foundry', 'harbor').filter((m) => m.kind === 'status_update');
  check('the verdict was answered', replies.length >= 1, `${replies.length}`);

  console.log('\nThe handoff only moves along the protocol');

  const illegal = await api('POST', `/api/agency/project/${project.id}/handoff`, { state: 'proposed' });
  check('an accepted handoff cannot be reopened',
    illegal.json && illegal.json.ok === false &&
    (illegal.json.error && illegal.json.error.code === 'illegal_handoff_transition'),
    JSON.stringify(illegal.json));
  const unknown = await api('POST', `/api/agency/project/${project.id}/handoff`, { state: 'shipped' });
  check('an unknown handoff state is refused',
    unknown.json && unknown.json.ok === false &&
    (unknown.json.error && unknown.json.error.code === 'unknown_handoff_state'),
    JSON.stringify(unknown.json));

  await new Promise((resolve) => office.server.close(resolve));
  fs.rmSync(exchange, { recursive: true, force: true });
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
