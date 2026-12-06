'use strict';
/**
 * trello_sync_test.js — the board mirror reconciles idempotently, and a card
 * move is a request the office may accept, refuse, or soften (Done -> Review).
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'trello-sync-test-'));
process.env.AGENCY_STATE_DIR = dir;

const agency = require('../agency');
const { syncTrello } = require('../trello-sync');

let pass = 0;
let fail = 0;
function check(ok, label) {
  if (ok) { pass++; console.log('  PASS  ' + label); }
  else { fail++; console.log('  FAIL  ' + label); }
}

// --- an in-memory Trello -----------------------------------------------------
const board = {
  lists: [{ id: 'l-todo', name: 'To Do', closed: false }],
  cards: [],
};
let seq = 0;
async function fakeFetch(url, opts = {}) {
  const u = new URL(url);
  const method = opts.method || 'GET';
  const q = u.searchParams;
  const p = u.pathname.replace('/1', '');
  let body = null;

  if (method === 'GET' && p === '/boards/B/lists') {
    body = board.lists.map((l) => ({ id: l.id, name: l.name, closed: l.closed }));
  } else if (method === 'PUT' && /^\/lists\/[^/]+\/name$/.test(p)) {
    const id = p.split('/')[2];
    const l = board.lists.find((x) => x.id === id);
    if (l) l.name = q.get('value');
    body = l;
  } else if (method === 'POST' && p === '/boards/B/lists') {
    const l = { id: 'l-' + (++seq), name: q.get('name'), closed: false };
    board.lists.push(l);
    body = l;
  } else if (method === 'GET' && p === '/boards/B/cards') {
    body = board.cards.filter((c) => !c.closed).map((c) => ({ ...c }));
  } else if (method === 'POST' && p === '/cards') {
    const c = { id: 'c-' + (++seq), name: q.get('name'), desc: q.get('desc') || '', idList: q.get('idList'), closed: false };
    board.cards.push(c);
    body = c;
  } else if (method === 'PUT' && /^\/cards\/[^/]+$/.test(p)) {
    const c = board.cards.find((x) => x.id === p.split('/')[2]);
    if (c && q.get('idList')) c.idList = q.get('idList');
    if (c && q.get('desc') !== null) c.desc = q.get('desc');
    body = c;
  } else if (method === 'POST' && /^\/cards\/[^/]+\/actions\/comments$/.test(p)) {
    body = { ok: true };
  } else {
    throw new Error('unexpected trello call ' + method + ' ' + p);
  }
  return { ok: true, status: 200, json: async () => body };
}

function listName(id) { return (board.lists.find((l) => l.id === id) || {}).name; }

(async () => {
  const project = agency.createProject({ name: 'Sync project', goal: 'prove the mirror' });
  project.acceptanceCriteria = ['the card exists', 'the status follows'];
  const task = agency.createTask({ title: 'Mirror me', projectId: project.id, estimateHours: 4, description: 'context', ownerId: agency.ROSTER[0].id }, 'orchestrator_lead');
  const moved = agency.setTaskStatus(task.id, 'ready', 'DoR met', 'orchestrator_lead');
  check(moved.ok, 'task is ready before the sync');

  const snap = path.join(dir, 'snap.json');
  const first = await syncTrello({ boardId: 'B', fetchImpl: fakeFetch, snapshotPath: snap, log: () => {} });
  check(first.ok, 'first sync succeeds');
  check(board.lists.some((l) => l.name === 'Ready') && !board.lists.some((l) => l.name === 'To Do'), 'To Do is renamed Ready');
  check(['Epics', 'Backlog', 'In Progress', 'Review', 'Blocked', 'Done'].every((n) => board.lists.some((l) => l.name === n)), 'work lists exist');
  const epic = board.cards.find((c) => c.idList === (board.lists.find((l) => l.name === 'Epics') || {}).id);
  check(Boolean(epic) && epic.desc.includes(project.id), 'one epic card names the project');
  const card = board.cards.find((c) => c.desc.startsWith('Task: ' + task.id));
  check(Boolean(card), 'a ready task has a card');
  check(agency.state().tasks.find((t) => t.id === task.id).trelloCardId === card.id, 'the card id is linked on the task');

  const cardsBefore = board.cards.length;
  await syncTrello({ boardId: 'B', fetchImpl: fakeFetch, snapshotPath: snap, log: () => {} });
  check(board.cards.length === cardsBefore, 'a second sync creates nothing new');

  // A role moves the card to Review from Ready: the office refuses (work must
  // start first) and the card goes back where the office says it belongs.
  card.idList = board.lists.find((l) => l.name === 'Review').id;
  await syncTrello({ boardId: 'B', fetchImpl: fakeFetch, snapshotPath: snap, log: () => {} });
  check(agency.state().tasks.find((t) => t.id === task.id).status === 'ready', 'a refused card move leaves the task alone');
  check(listName(card.idList) === 'Ready', 'a refused card move is put back');

  // The office starts the work, the card follows, and then a card move to
  // Review is a legal request the office applies.
  agency.setTaskStatus(task.id, 'in_progress', 'work started', 'orchestrator_lead');
  await syncTrello({ boardId: 'B', fetchImpl: fakeFetch, snapshotPath: snap, log: () => {} });
  check(listName(card.idList) === 'In Progress', 'the card follows the office to In Progress');
  card.idList = board.lists.find((l) => l.name === 'Review').id;
  await syncTrello({ boardId: 'B', fetchImpl: fakeFetch, snapshotPath: snap, log: () => {} });
  check(agency.state().tasks.find((t) => t.id === task.id).status === 'review', 'a card move to Review reaches the task');

  // A role moves the card to Done: the office only submits it to Review.
  card.idList = board.lists.find((l) => l.name === 'Done').id;
  await syncTrello({ boardId: 'B', fetchImpl: fakeFetch, snapshotPath: snap, log: () => {} });
  const after = agency.state().tasks.find((t) => t.id === task.id);
  check(after.status !== 'done', 'Done on the card never accepts the work');
  check(listName(card.idList) === 'Review', 'the card is put back to Review, not left in Done');

  // A card the office did not write is a request: an epic card registers a
  // project, a Ready card becomes a task, and each card gets its header back
  // so the next run does not create the work twice.
  const epicList = board.lists.find((l) => l.name === 'Epics').id;
  const readyList = board.lists.find((l) => l.name === 'Ready').id;
  board.cards.push({ id: 'owner-epic', name: '[EPIC] Owner epic', desc: 'Ship the owner thing', idList: epicList, closed: false });
  board.cards.push({ id: 'owner-task', name: 'Owner task', desc: 'do the thing', idList: readyList, closed: false });

  const projectsBefore = agency.state().projects.length;
  const tasksBefore = agency.state().tasks.length;
  await syncTrello({ boardId: 'B', fetchImpl: fakeFetch, snapshotPath: snap, log: () => {} });
  const ownerEpic = board.cards.find((c) => c.id === 'owner-epic');
  const ownerTask = board.cards.find((c) => c.id === 'owner-task');
  const createdProject = agency.state().projects.find((p) => p.name === 'Owner epic');
  const createdTask = agency.state().tasks.find((t) => t.title === 'Owner task');
  check(Boolean(createdProject), 'an epic card registers a project');
  check((ownerEpic.desc || '').startsWith('Project: ' + (createdProject || {}).id), 'the epic card names its project');
  check(Boolean(createdTask) && createdTask.status === 'ready', 'a Ready card becomes a ready task');
  check(createdTask && createdTask.trelloCardId === 'owner-task', 'the new task is linked to its card');
  check((ownerTask.desc || '').includes('Task: ' + (createdTask || {}).id), 'the task card names its task');

  await syncTrello({ boardId: 'B', fetchImpl: fakeFetch, snapshotPath: snap, log: () => {} });
  check(agency.state().projects.length === projectsBefore + 1, 'a second sync registers no project twice');
  check(agency.state().tasks.length === tasksBefore + 1, 'a second sync creates no task twice');

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
