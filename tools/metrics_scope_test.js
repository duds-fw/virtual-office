'use strict';
/**
 * Proves that GET /api/agency/metrics answers about the project it was asked
 * about, and about nothing else.
 *
 *   - a request that names a known project is answered with 200 and a report
 *     whose `project` field is that project;
 *   - a request that names a project the office does not know is refused with
 *     404 and the office's own error envelope (`project_not_found`), rather
 *     than answered with some other project's numbers;
 *   - a request that names no project is answered with 200 and the report of
 *     the office's active project — not a 404, not an error envelope;
 *   - the report scoped to project A does not carry project B's identity: the
 *     `project` field names A, and the numbers are A's own.
 *
 * The office's own API serves the requests, in this process: a second office
 * process would keep its own copy of the board and the two would write over
 * each other. The board is scratch.
 *
 * Run it against a scratch state directory of its own:
 *
 *   node tools/metrics_scope_test.js
 *
 * The harness asks tools/test-state.js for the directory it may empty, and
 * that directory is the harness's own choice: the environment never names it.
 * A run inside the office's service environment therefore still gets scratch
 * space of its own, and the office's live state is never the one this run
 * touches. No check is skipped:
 * a missing prerequisite is a failure, and the run exits 1 when anything
 * failed.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

const { prepareState } = require('./test-state');
// The board is scratch: the harness must not empty the office's live book.
const STATE = prepareState('/tmp/agency-metrics-scope-harness');

// The office's modules resolve the state directory when they load, so they
// are required only after the harness has claimed its own.
const agency = require(path.join(ROOT, 'agency.js'));
const office = require(path.join(ROOT, 'server.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/** The owner's credential of the scratch office; the store writes it on first start. */
function ownerToken() {
  return `owner.${fs.readFileSync(path.join(STATE, 'owner.secret'), 'utf8').trim()}`;
}

/** A GET against the office's own API, as the owner. */
async function api(route) {
  const res = await fetch(`${base}${route}`, {
    headers: { 'X-Agency-Token': ownerToken(), 'Content-Type': 'application/json' },
  });
  let json = null;
  try { json = await res.json(); } catch (_) { json = null; }
  return { status: res.status, json };
}

let base = '';

/**
 * The scratch board.
 *
 * Two projects with distinct ids, one of them live and therefore the office's
 * active project, and one task on the other one so that the two scopes cannot
 * report the same numbers. Every project the office seeds on a fresh board is
 * cancelled first: the office has exactly one live project afterwards, so the
 * default scope is unambiguous.
 */
function buildBoard() {
  const listed = agency.listProjects();
  const seeded = Array.isArray(listed) ? listed : (listed.projects || []);
  for (const p of seeded) {
    const cancelled = agency.transitionProject(p.id, 'cancelled', {
      actingRole: 'product_owner_product_manager',
    });
    check(`the seeded project ${p.id} is cancelled`, cancelled.ok === true,
      JSON.stringify(cancelled.errors || []));
  }

  const active = agency.createProject({
    name: 'Metrics scope default',
    goal: 'The project the office reports on when a request names no project.',
    budgetHours: 40,
  });
  const other = agency.createProject({
    name: 'Metrics scope other',
    goal: 'A second project, so that one scope cannot stand in for the other.',
    budgetHours: 40,
  });
  check('the two scratch projects have distinct ids', active.id !== other.id,
    `${active.id} / ${other.id}`);

  // The default project is live: it is the one the office reports on by default.
  const criteria = agency.setAcceptanceCriteria(active.id, [
    { id: 'ac_1', text: 'The metrics report names the project it was asked about.' },
  ]);
  check('the default project carries a usable checklist', criteria.ok === true,
    JSON.stringify(criteria.errors || []));
  for (const stage of ['triaged', 'planning', 'delivering']) {
    const moved = agency.transitionProject(active.id, stage, {
      actingRole: 'product_owner_product_manager',
    });
    check(`the default project moves to ${stage}`, moved.ok === true,
      JSON.stringify(moved.errors || []));
  }

  // One task on the other project: the two scopes now hold different work.
  const task = agency.createTask({
    title: 'Work that belongs to the other project',
    projectId: other.id,
    phase: 'Planning',
    role: 'product_owner_product_manager',
    estimateHours: 4,
  });
  check('the other project holds a task', !!(task && task.id),
    JSON.stringify(task && task.ok === false ? task.reason : task));

  return { active, other };
}

(async () => {
  office.initCredentialStore();
  await new Promise((resolve) => office.server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${office.server.address().port}`;

  const { active, other } = buildBoard();

  console.log('\nA request that names a known project is answered about that project');

  // The known project is deliberately NOT the office's default project: if the
  // route ignored projectId and answered about whatever it would answer
  // about anyway, this request would come back naming `active`, and every
  // check below would say so.
  const scoped = await api(`/api/agency/metrics?projectId=${encodeURIComponent(other.id)}`);
  check('the scoped request is answered with 200', scoped.status === 200, String(scoped.status));
  check('the scoped report is not an error envelope',
    !(scoped.json && scoped.json.ok === false), JSON.stringify(scoped.json && scoped.json.error));
  check('the scoped report names the project it was asked about',
    !!(scoped.json && scoped.json.project) && scoped.json.project.id === other.id,
    scoped.json && scoped.json.project ? scoped.json.project.id : 'no project');
  check('the scoped report is not the default project',
    !!(scoped.json && scoped.json.project) && scoped.json.project.id !== active.id,
    scoped.json && scoped.json.project ? scoped.json.project.id : 'no project');

  console.log('\nThe default project, named explicitly, is the active project');

  const activeScoped = await api(`/api/agency/metrics?projectId=${encodeURIComponent(active.id)}`);
  check('the default project is answered with 200', activeScoped.status === 200, String(activeScoped.status));
  check('the report names the default project',
    !!(activeScoped.json && activeScoped.json.project) && activeScoped.json.project.id === active.id,
    activeScoped.json && activeScoped.json.project ? activeScoped.json.project.id : 'no project');
  check('the default project holds no open work',
    !!(activeScoped.json && activeScoped.json.throughput) && activeScoped.json.throughput.open === 0,
    activeScoped.json && activeScoped.json.throughput ? JSON.stringify(activeScoped.json.throughput) : 'no throughput');
  check('the two scopes report different work',
    !!(scoped.json && activeScoped.json && scoped.json.throughput && activeScoped.json.throughput) &&
    scoped.json.throughput.open !== activeScoped.json.throughput.open,
    `${scoped.json && scoped.json.throughput ? scoped.json.throughput.open : '?'} / ` +
    `${activeScoped.json && activeScoped.json.throughput ? activeScoped.json.throughput.open : '?'}`);

  console.log('\nA request that names an unknown project is refused');

  const UNKNOWN_ID = 'proj_unknown_scope_zzz';
  const board = agency.listProjects();
  const boardProjects = Array.isArray(board) ? board : (board.projects || []);
  check('the board holds the default project',
    boardProjects.some((p) => p.id === active.id),
    boardProjects.map((p) => p.id).join(', '));
  check('the id asked about is not one the board holds',
    !boardProjects.some((p) => p.id === UNKNOWN_ID), UNKNOWN_ID);

  const unknown = await api(`/api/agency/metrics?projectId=${encodeURIComponent(UNKNOWN_ID)}`);
  check('the unknown project is answered with 404', unknown.status === 404, String(unknown.status));
  check('the refusal carries the office error envelope with project_not_found',
    !!(unknown.json && unknown.json.ok === false) && !!(unknown.json.error) &&
    unknown.json.error.code === 'project_not_found',
    JSON.stringify(unknown.json));
  check('the refusal carries a message', !!(unknown.json && unknown.json.error) &&
    typeof unknown.json.error.message === 'string' && unknown.json.error.message.length > 0,
    JSON.stringify(unknown.json && unknown.json.error));
  check('the refusal carries no report about a project',
    !(unknown.json && unknown.json.project) ||
    !boardProjects.some((p) => p.id === (unknown.json.project && unknown.json.project.id)),
    JSON.stringify(unknown.json && unknown.json.project));

  console.log('\nA request that names no project is answered about the active project');

  const fallback = await api('/api/agency/metrics');
  check('the unscoped request is answered with 200', fallback.status === 200, String(fallback.status));
  check('the unscoped request is not an error envelope',
    !(fallback.json && fallback.json.ok === false),
    JSON.stringify(fallback.json && fallback.json.error));
  check('the unscoped report names a project',
    !!(fallback.json && fallback.json.project), 'no project');
  check('the unscoped report names the active project',
    !!(fallback.json && fallback.json.project) && fallback.json.project.id === active.id,
    fallback.json && fallback.json.project ? fallback.json.project.id : 'no project');
  check('the unscoped report names a project the board holds',
    !!(fallback.json && fallback.json.project) &&
    boardProjects.some((p) => p.id === fallback.json.project.id),
    fallback.json && fallback.json.project ? fallback.json.project.id : 'no project');
  check('the unscoped report is the report of the active project',
    !!(fallback.json && activeScoped.json) && !!fallback.json.project && !!activeScoped.json.project &&
    fallback.json.project.id === activeScoped.json.project.id &&
    JSON.stringify(fallback.json.throughput) === JSON.stringify(activeScoped.json.throughput),
    `${fallback.json && fallback.json.project ? fallback.json.project.id : '?'} / ` +
    `${activeScoped.json && activeScoped.json.project ? activeScoped.json.project.id : '?'}`);

  if (typeof office.server.closeAllConnections === 'function') office.server.closeAllConnections();
  await new Promise((resolve) => office.server.close(resolve));
  fs.rmSync(STATE, { recursive: true, force: true });
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
