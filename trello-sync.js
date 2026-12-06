'use strict';
/**
 * trello-sync.js — keep the office board and its Trello mirror in step.
 *
 * Trello is the work surface; the office board stays the authority. The
 * office pushes its state to the cards, and a card move is a *request*: the
 * office applies it through its own transition rules and a refused move is
 * put back on the card. "Done" on a card submits the work to Review, never
 * to done, because acceptance belongs to the office.
 *
 * The mapping is idempotent: every run reconciles the same board, so a missed
 * run or a restart costs nothing. Links are stored where the office already
 * keeps them (task.trelloCardId / task.trelloBoardId); the last reconciled
 * list of each card lives in <state>/trello-sync.json so a change can be
 * attributed to one side or the other.
 */

const fs = require('fs');
const path = require('path');
const { STATE_DIR, OFFICE_ROOT } = require('./office-paths');

const ROOT = OFFICE_ROOT;

// The boards are named by the office that owns them, not by the host they
// happen to run on: the state directory already says which office this is.
const BOARDS = {
  foundry: '6b148bbc1716ba9d4dda3998',
  harbor: '6b148bca426c9b834ade543b',
};

const LISTS = ['Epics', 'Backlog', 'Ready', 'In Progress', 'Review', 'Blocked', 'Done'];

const STATUS_LIST = {
  backlog: 'Backlog',
  ready: 'Ready',
  in_progress: 'In Progress',
  review: 'Review',
  blocked: 'Blocked',
  done: 'Done',
  cancelled: 'Done',
};

// What a card move asks the office to do. Done is deliberately Review: the
// office accepts the work, the board does not.
const LIST_STATUS = {
  Backlog: 'backlog',
  Ready: 'ready',
  'In Progress': 'in_progress',
  Review: 'review',
  Blocked: 'blocked',
  Done: 'review',
};

// A task becomes a card when it leaves the backlog: that is the DoR gate.
const CARD_STATUSES = new Set(['ready', 'in_progress', 'review', 'blocked']);

function officeId() {
  return /stocks/i.test(OFFICE_ROOT) ? 'harbor' : 'foundry';
}

function snapshotPath() {
  return path.join(STATE_DIR, 'trello-sync.json');
}

function loadSnapshot() {
  try {
    return JSON.parse(fs.readFileSync(snapshotPath(), 'utf8'));
  } catch (e) {
    return { cards: {} };
  }
}

function saveSnapshot(snap) {
  const file = snapshotPath();
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(snap));
  fs.renameSync(tmp, file);
}

function callerFor(task) {
  return task.ownerId || task.role || 'orchestrator_lead';
}

/**
 * Run a board write as the task's own principal, and as the office's lead when
 * that principal cannot write (an owner id the roster no longer holds).
 */
function writeAs(agency, task, attempt) {
  const first = callerFor(task);
  let res = attempt(first);
  if ((!res || !res.ok) && first !== 'orchestrator_lead') res = attempt('orchestrator_lead');
  return res;
}

function tick(ok, label) {
  return `- [${ok ? 'x' : ' '}] ${label}`;
}

function criteriaText(project) {
  const list = (project && project.acceptanceCriteria) || [];
  return list.map((c) => '- ' + (typeof c === 'string' ? c : (c && (c.text || c.title)) || JSON.stringify(c))).join('\n');
}

function cardDesc(task, project) {
  const ac = criteriaText(project);
  const owner = task.ownerId || task.role || 'unassigned';
  return [
    `Task: ${task.id}`,
    `Project: ${task.projectId}`,
    `Owner: ${owner}`,
    `Estimate: ${task.estimateHours || 0}h`,
    `Sprint: ${task.sprintId || '-'}`,
    '',
    '## Definition of Ready',
    tick(Boolean(task.title), 'Judul jelas'),
    tick(Boolean(task.projectId), 'Terikat epic'),
    tick(Boolean(task.ownerId || task.role), 'Owner/role jelas'),
    tick(Boolean(task.description || ac), 'Acceptance criteria tertulis'),
    tick((task.estimateHours || 0) > 0, 'Estimasi'),
    tick(task.status !== 'blocked', 'Dependensi selesai, tanpa blocker'),
    tick(Boolean(task.description), 'Konteks cukup'),
    '',
    '## Definition of Done',
    tick(Boolean(task.deliverable), 'Deliverable ada'),
    tick(task.acceptanceStatus === 'accepted', 'Acceptance criteria terverifikasi QA/PO'),
    tick(!task.blockedReason, 'Tanpa blocker'),
    tick(task.status === 'done', 'Diterima kantor'),
    '- [ ] Test lulus (diverifikasi di kantor)',
    '',
    ac ? `## Acceptance criteria (epic)\n${ac}` : '',
    task.description ? `## Konteks\n${task.description}` : '',
    '',
    '_Kantor tetap otoritas acceptance. Kartu di Done hanya mengirim task ke Review._',
  ].filter(Boolean).join('\n');
}

function epicDesc(project) {
  const ac = criteriaText(project);
  return [
    `Project: ${project.id}`,
    `Status: ${project.status || 'registered'}`,
    `Client: ${project.client || 'internal'}`,
    `Budget: ${project.budgetHours || 0}h`,
    project.goal ? `\n## Goal\n${project.goal}` : '',
    ac ? `\n## Acceptance criteria\n${ac}` : '',
  ].filter(Boolean).join('\n');
}

function trelloCreds() {
  // Foundry owns the one credential reader; Harbor's older tree has no
  // collab-notify, so it reads the same config directly.
  try {
    const c = require('./collab-notify').creds();
    if (c.trelloKey && c.trelloToken) return c;
  } catch (e) { /* not this tree */ }
  try {
    const file = process.env.OPENCODE_CONFIG || '/home/opencode/.config/opencode/opencode.jsonc';
    const raw = fs.readFileSync(file, 'utf8');
    let cfg;
    try { cfg = JSON.parse(raw); }
    catch (e) {
      // opencode.jsonc is JSON with comments; strip them without touching
      // string contents (which may contain URLs).
      let out = '';
      let i = 0;
      let inString = false;
      while (i < raw.length) {
        const ch = raw[i];
        if (inString) {
          out += ch;
          if (ch === '\\') { out += raw[i + 1] || ''; i += 2; continue; }
          if (ch === '"') inString = false;
          i++;
          continue;
        }
        if (ch === '"') { inString = true; out += ch; i++; continue; }
        if (ch === '/' && raw[i + 1] === '/') {
          while (i < raw.length && raw[i] !== '\n') i++;
          continue;
        }
        if (ch === '/' && raw[i + 1] === '*') {
          i += 2;
          while (i < raw.length && !(raw[i] === '*' && raw[i + 1] === '/')) i++;
          i += 2;
          continue;
        }
        out += ch;
        i++;
      }
      cfg = JSON.parse(out);
    }
    const env = ((cfg.mcp || {}).servers || {}).trello?.environment || {};
    return { trelloKey: env.TRELLO_API_KEY || null, trelloToken: env.TRELLO_API_TOKEN || null };
  } catch (e) {
    return {};
  }
}

function makeApi(fetchImpl, creds) {
  return async function api(method, endpoint, params = {}) {
    const qs = new URLSearchParams({ key: creds.trelloKey, token: creds.trelloToken, ...params });
    const r = await fetchImpl(`https://api.trello.com/1${endpoint}?${qs}`, { method });
    if (!r.ok) throw new Error(`trello ${method} ${endpoint} -> ${r.status}`);
    return r.json();
  };
}

async function ensureLists(api, boardId) {
  const lists = await api('GET', `/boards/${boardId}/lists`, { fields: 'name' });
  const byName = {};
  for (const l of lists) if (!l.closed) byName[l.name] = l.id;
  // The board was born with "To Do"; Ready is the same gate with the name the
  // DoR uses. Renaming keeps the cards already sitting in it.
  if (byName['To Do'] && !byName.Ready) {
    await api('PUT', `/lists/${byName['To Do']}/name`, { value: 'Ready' });
    byName.Ready = byName['To Do'];
    delete byName['To Do'];
  }
  for (const name of LISTS) {
    if (!byName[name]) {
      const l = await api('POST', `/boards/${boardId}/lists`, { name, pos: 'bottom' });
      byName[name] = l.id;
    }
  }
  return byName;
}

async function boardCards(api, boardId) {
  return api('GET', `/boards/${boardId}/cards`, { fields: 'name,desc,idList,shortUrl', filter: 'open' });
}

function cardTaskId(card) {
  const m = /^Task: (\S+)$/m.exec(card.desc || '');
  return m ? m[1] : null;
}

function cardProjectId(card) {
  const m = /^Project: (\S+)$/m.exec(card.desc || '');
  return m ? m[1] : null;
}

async function ensureEpic(api, lists, project, cards) {
  const existing = cards.find((c) => c.idList === lists.Epics && cardProjectId(c) === project.id);
  if (existing) return existing;
  const card = await api('POST', '/cards', {
    idList: lists.Epics,
    name: `[EPIC] ${project.name}`,
    desc: epicDesc(project),
  });
  cards.push(card);
  return card;
}

async function ensureTaskCard(api, boardId, lists, task, project, cards, agency, log) {
  let card = task.trelloCardId ? cards.find((c) => c.id === task.trelloCardId) : null;
  if (!card) card = cards.find((c) => cardTaskId(c) === task.id);
  const desired = STATUS_LIST[task.status] || 'Ready';

  if (!card) {
    if (!CARD_STATUSES.has(task.status) || !lists[desired]) return null;
    card = await api('POST', '/cards', {
      idList: lists[desired],
      name: task.title,
      desc: cardDesc(task, project),
    });
    cards.push(card);
    log(`created card for ${task.id} (${desired})`);
  } else if (lists[desired] && card.idList !== lists[desired]) {
    await api('PUT', `/cards/${card.id}`, { idList: lists[desired] });
    card.idList = lists[desired];
    log(`moved ${task.id} to ${desired}`);
  }

  if (!task.trelloCardId || task.trelloBoardId !== boardId) {
    const res = writeAs(agency, task, (caller) => agency.updateTask(task.id, { trelloCardId: card.id, trelloBoardId: boardId }, caller));
    if (res && res.ok) {
      task.trelloCardId = card.id;
      task.trelloBoardId = boardId;
    } else {
      log(`could not link ${task.id}: ${res && res.reason}`);
    }
  }
  return card;
}

function withoutHeader(desc, key) {
  return (desc || '')
    .split('\n')
    .filter((line) => !new RegExp(`^${key}: `).test(line))
    .join('\n')
    .trim();
}

function withHeader(desc, key, id) {
  const rest = withoutHeader(desc, key);
  return [`${key}: ${id}`, rest].filter(Boolean).join('\n');
}

/**
 * Turn cards the office did not write into work: an epic card with no
 * `Project:` header registers a project, and a Backlog/Ready card with no
 * `Task:` header becomes a task. The header is written back to the card, so a
 * card is only ever turned into work once. A card is a request, so a card the
 * office refuses is left alone for the next run rather than guessed at.
 */
async function createFromCards(api, boardId, lists, cards, agency, log) {
  const listName = {};
  for (const [name, id] of Object.entries(lists)) listName[id] = name;
  const board = agency.state();
  const projects = new Map(board.projects.map((p) => [p.id, p]));
  const activeProject = () =>
    board.projects.find((p) => !['done', 'closed', 'cancelled'].includes(p.status));

  for (const card of cards) {
    const list = listName[card.idList];
    if (!list) continue;

    if (list === 'Epics') {
      if (cardProjectId(card)) continue;
      const name = (card.name || '').replace(/^\[EPIC\]\s*/i, '').trim() || 'Untitled project';
      const known = board.projects.find((p) => p.name === name && !['closed', 'cancelled'].includes(p.status));
      let project = known;
      if (!project) {
        project = agency.createProject({ name, goal: withoutHeader(card.desc, 'Project') });
        projects.set(project.id, project);
        log(`registered project ${project.id} from card ${card.id}`);
      }
      const desc = withHeader(card.desc, 'Project', project.id);
      if (desc !== (card.desc || '')) {
        await api('PUT', `/cards/${card.id}`, { desc });
        card.desc = desc;
      }
      continue;
    }

    if (list !== 'Backlog' && list !== 'Ready') continue;
    if (cardTaskId(card)) continue;

    const named = cardProjectId(card);
    const projectId = named && projects.has(named) ? named : (activeProject() || {}).id;
    const res = agency.createTask(
      {
        title: card.name || 'Untitled task',
        projectId,
        description: withoutHeader(withoutHeader(card.desc, 'Task'), 'Project'),
        trelloCardId: card.id,
        trelloBoardId: boardId,
      },
      'orchestrator_lead',
    );
    if (!res || res.ok === false || !res.id) {
      log(`could not create work from card ${card.id}: ${res && res.reason}`);
      continue;
    }
    const task = res;
    const wanted = LIST_STATUS[list];
    if (wanted && task.status !== wanted) {
      const moved = agency.setTaskStatus(task.id, wanted, `Trello: card in ${list}`, 'orchestrator_lead');
      if (!moved || !moved.ok) log(`created ${task.id} but could not set ${wanted}: ${moved && moved.reason}`);
    }
    const desc = withHeader(card.desc, 'Task', task.id);
    if (desc !== (card.desc || '')) {
      await api('PUT', `/cards/${card.id}`, { desc });
      card.desc = desc;
    }
    log(`created task ${task.id} from card ${card.id} (${list})`);
  }
}

async function pull(api, lists, tasks, cards, snap, agency, log) {
  const listName = {};
  for (const [name, id] of Object.entries(lists)) listName[id] = name;
  for (const task of tasks) {
    const entry = snap.cards[task.id];
    if (!entry || !task.trelloCardId) continue;
    const card = cards.find((c) => c.id === entry.cardId);
    if (!card) continue;
    // Only the side that did not change since the last run may win: if the
    // office moved the task, the card follows; if the card moved, the office
    // is asked.
    if (task.status !== entry.status) continue;
    if (card.idList === entry.listId) continue;
    const name = listName[card.idList];
    const wanted = LIST_STATUS[name];
    if (!wanted || wanted === task.status) continue;
    const res = writeAs(agency, task, (caller) => agency.setTaskStatus(task.id, wanted, `Trello: card moved to ${name}`, caller));
    if (res && res.ok) {
      log(`card moved ${task.id} to ${wanted}`);
      await api('POST', `/cards/${card.id}/actions/comments`, { text: `office applied ${wanted} (card -> ${name})` });
    } else {
      log(`refused ${task.id} -> ${wanted}: ${res && res.reason}; putting the card back`);
      await api('PUT', `/cards/${card.id}`, { idList: lists[STATUS_LIST[task.status]] || lists.Ready });
      await api('POST', `/cards/${card.id}/actions/comments`, { text: `office refused ${wanted}: ${res && res.reason}` });
    }
  }
}

/**
 * Reconcile one board once. Returns a small report for the caller.
 * options: { boardId, fetchImpl, snapshotPath, log }
 */
async function syncTrello(options = {}) {
  const log = options.log || ((m) => console.log('[trello-sync] ' + m));
  const boardId = options.boardId || BOARDS[officeId()];
  const { trelloKey, trelloToken } = trelloCreds();
  if (!trelloKey || !trelloToken) return { ok: false, reason: 'no_credentials' };
  const fetchImpl = options.fetchImpl || fetch;
  const api = makeApi(fetchImpl, { trelloKey, trelloToken });
  const agency = require('./agency');

  const before = options.snapshotPath ? loadSnapAt(options.snapshotPath) : loadSnapshot();
  const lists = await ensureLists(api, boardId);
  const cards = await boardCards(api, boardId);
  const board = agency.state();
  const projects = new Map(board.projects.map((p) => [p.id, p]));

  await pull(api, lists, board.tasks, cards, before, agency, log);

  // Cards the office did not write are requests too: turn them into work
  // before the push reconciles the board.
  await createFromCards(api, boardId, lists, cards, agency, log);

  // The pull may have moved tasks; the push must see the board as it is now.
  const current = agency.state();
  const currentProjects = new Map(current.projects.map((p) => [p.id, p]));
  const tasks = current.tasks;

  for (const project of current.projects) {
    if (['done', 'closed', 'cancelled'].includes(project.status)) continue;
    await ensureEpic(api, lists, project, cards);
  }

  let pushed = 0;
  for (const task of tasks) {
    const card = await ensureTaskCard(api, boardId, lists, task, currentProjects.get(task.projectId), cards, agency, log);
    if (card) pushed++;
  }

  const after = { boardId, cards: {} };
  for (const task of tasks) {
    const card = task.trelloCardId
      ? cards.find((c) => c.id === task.trelloCardId)
      : cards.find((c) => cardTaskId(c) === task.id);
    if (!card) continue;
    after.cards[task.id] = { cardId: card.id, listId: card.idList, status: task.status };
  }
  if (options.snapshotPath) saveSnapAt(options.snapshotPath, after); else saveSnapshot(after);
  return { ok: true, cards: pushed, linked: Object.keys(after.cards).length };
}

function loadSnapAt(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return { cards: {} }; }
}

function saveSnapAt(file, snap) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(snap));
  fs.renameSync(tmp, file);
}

module.exports = { syncTrello, STATUS_LIST, LIST_STATUS, LISTS };
