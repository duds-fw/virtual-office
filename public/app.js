/* ============================================================================
 * FOUNDRY — the product.
 *
 * FOUNDRY is the office's front door: a shell, a command centre and the
 * screens around it, all drawn from the engine's own state.
 *
 * The rules this file obeys, without exception:
 *   1. Every number on screen is a number the engine published. When the
 *      office cannot be reached the screen says OFFLINE; it never fills the
 *      gap with a plausible number.
 *   2. Simulation is a mode the reader switches on, in Settings, and it is
 *      labelled on every screen that shows it.
 *   3. The console session is the owner's credential. The key gate is the
 *      only way into the board and the secret never leaves the tab.
 * ========================================================================= */

import {
  buildModel, classifyEvent, EVENT_TONE, CAT_CSS, categoryFor,
  simulationBoard, simulationActivity,
  titleCase, timeAgo, num, pct, initials, shortName,
} from './model.js?v=__BUILD__';

/* ------------------------------------------------------------------- icons */

const ICONS = {
  menu: 'M3 6h18M3 12h18M3 18h18',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35',
  bell: 'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  users: 'M16 19v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V19M9 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M22 19v-1.5a4 4 0 0 0-3-3.87M16 2.1a4 4 0 0 1 0 7.75',
  building: 'M4 21V6l7-3v18M11 21h9V11h-9M4 21h17M14 15h2M14 18h2M7 8h1M7 12h1M7 16h1',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  plus: 'M12 5v14M5 12h14',
  chevronRight: 'M9 6l6 6-6 6',
  chevronDown: 'M6 9l6 6 6-6',
  arrowLeft: 'M19 12H5M11 18l-6-6 6-6',
  cube: 'M21 16V8l-9-5-9 5v8l9 5 9-5zM3.3 7.5 12 12.5l8.7-5M12 22V12.5',
  activity: 'M22 12h-4l-3 9L9 3l-3 9H2',
  cloud: 'M17.5 19a4.5 4.5 0 1 0-.5-9 4.5 4.5 0 0 0-.5 0A6 6 0 0 0 5.5 11 4 4 0 0 0 6 19z',
  palette: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1',
  download: 'M12 3v12M7 11l5 5 5-5M4 21h16',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01',
  check: 'M20 6 9 17l-5-5',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  code: 'M16 18l6-6-6-6M8 6l-6 6 6 6',
  flask: 'M9 3h6M10 3v6.5L4.8 18a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 9.5V3',
  database: 'M12 7c4.4 0 8-1.1 8-2.5S16.4 2 12 2 4 3.1 4 4.5 7.6 7 12 7zM4 4.5v15C4 20.9 7.6 22 12 22s8-1.1 8-2.5v-15M4 12c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  image: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  refresh: 'M21 12a9 9 0 1 1-3-6.7M21 3v6h-6',
  expand: 'M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6',
  clipboard: 'M9 3h6v3H9zM7 5H5v16h14V5h-2M9 12h6M9 16h4',
  network: 'M12 2v6M12 16v6M2 12h6M16 12h6M12 12m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
};

/** An inline stroke icon. */
function icon(name, size = 18) {
  const d = ICONS[name] || ICONS.info;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

/** The FOUNDRY mark: a hexagon around a cube. */
function logoMark(size = 38) {
  return `<svg class="fd-logo" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path d="M24 3 42 13.5v21L24 45 6 34.5v-21z" stroke="url(#fdLogoGrad)" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M24 15.5 33 20.7v10.6L24 36.5 15 31.3V20.7z" stroke="url(#fdLogoGrad)" stroke-width="2" stroke-linejoin="round"/>
    <path d="M15 20.7 24 26l9-5.3M24 26v10.5" stroke="url(#fdLogoGrad)" stroke-width="1.6" stroke-linejoin="round"/>
    <defs><linearGradient id="fdLogoGrad" x1="6" y1="3" x2="42" y2="45" gradientUnits="userSpaceOnUse">
      <stop stop-color="#38e0ff"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs>
  </svg>`;
}

/* -------------------------------------------------------------- utilities */

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function bytes(n) {
  const v = num(n, 0);
  if (!v) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(v) / Math.log(1024)));
  return `${(v / Math.pow(1024, i)).toFixed(i ? 1 : 0)} ${units[i]}`;
}

function duration(seconds) {
  const s = Math.max(0, Math.round(num(seconds, 0)));
  const d = Math.floor(s / 86400);
  const hrs = Math.floor((s % 86400) / 3600);
  const mins = Math.floor((s % 3600) / 60);
  if (d) return `${d}d ${hrs}h`;
  if (hrs) return `${hrs}h ${mins}m`;
  return `${mins}m`;
}

function dateLabel(ts) {
  if (!ts) return '—';
  const d = new Date(num(ts, 0));
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function pctLabel(v) { return `${Math.round(num(v, 0))}%`; }

/* --------------------------------------------------------------- the store */

const state = {
  route: 'home',
  param: null,
  tab: 'overview',
  filters: { projects: 'all', agents: 'all' },
  board: null,
  activity: [],
  activityCursor: null,
  vocab: null,
  capacity: null,
  live: null,
  connected: false,
  journalReachable: false,
  locked: false,
  simulated: false,
  model: null,
  query: '',
  analyticsDays: 7,
  lastSync: 0,
  shift: null,
  shiftBoard: null,
  // The revision of the board the console holds. The office sends the board
  // only when it has moved; the console names what it has.
  boardRev: null,
};

const PILL_TABS = [
  ['home', 'Overview', 'home'],
  ['projects', 'Projects', 'folder'],
  ['agents', 'Agents', 'users'],
  ['offices', 'Virtual Offices', 'cube'],
  ['analytics', 'Metrics', 'chart'],
];

const SIDEBAR = [
  ['home', 'Command Center', 'home'],
  ['projects', 'Projects', 'folder'],
  ['agents', 'Agents', 'users'],
  ['offices', 'Virtual Offices', 'cube'],
  ['organization', 'Organization', 'network'],
  ['analytics', 'Analytics', 'chart'],
];

const TABS_MOBILE = [
  ['home', 'Home', 'home'],
  ['projects', 'Projects', 'folder'],
  ['agents', 'Agents', 'users'],
  ['offices', 'VO', 'cube'],
  ['more', 'More', 'more'],
];

const ROUTE_TITLES = {
  home: ['Command Center', 'Project-Driven AI Workforce Orchestration'],
  projects: ['Projects', 'Everything the office is running'],
  project: ['Project', 'The work, its tasks and its people'],
  agents: ['Agents', 'The workforce the office runs'],
  offices: ['Virtual Offices', 'The offices FOUNDRY works with'],
  organization: ['Organization', 'The people, the roles and the work'],
  analytics: ['Analytics', 'What the office actually did'],
  execution: ['Execution', 'The phases work moves through'],
  activity: ['Activity Log', "The office's own record of what it did"],
  settings: ['Settings', 'The console, the office and the keys'],
  more: ['FOUNDRY', 'The product, and everything behind it'],
  integrations: ['Integrations', 'Models, channels and budget'],
};

/* ------------------------------------------------------------------- auth */

const AGENCY_KEY_STORAGE = 'agency_owner_secret';

function normalizeOwnerToken(value) {
  const s = String(value == null ? '' : value).trim();
  if (!s) return '';
  return s.indexOf('owner.') === 0 ? s : `owner.${s}`;
}

function readOwnerToken() {
  try { return normalizeOwnerToken(sessionStorage.getItem(AGENCY_KEY_STORAGE) || ''); }
  catch (_) { return ''; }
}

function storeOwnerToken(token) {
  try { sessionStorage.setItem(AGENCY_KEY_STORAGE, token); } catch (_) { /* storage refused */ }
}

function unauthorizedResponse() {
  return new Response(JSON.stringify({ code: 'unauthorized' }), {
    status: 401, headers: { 'Content-Type': 'application/json' },
  });
}

async function mintConsoleSession(token) {
  try {
    const res = await fetch('/', { headers: { 'X-Agency-Token': token }, cache: 'no-store' });
    return res.ok;
  } catch (_) { return false; }
}

/**
 * The console's fetch.
 *
 * A 401 means the session is gone: re-mint it once with the stored owner key
 * and retry once. With no key stored the key gate opens instead of retrying.
 */
async function apiFetch(path, opts) {
  const res = await fetch(path, opts);
  if (res.status !== 401) {
    if (state.locked) { state.locked = false; render(); }
    return res;
  }
  const token = readOwnerToken();
  if (!token) {
    showKeyPanel('The office refused this browser — paste the owner secret to read the board.');
    state.locked = true;
    render();
    return unauthorizedResponse();
  }
  await mintConsoleSession(token);
  const again = await fetch(path, opts);
  if (again.status === 401) {
    showKeyPanel('That key was not accepted by the office.');
    state.locked = true;
  } else {
    state.locked = false;
  }
  render();
  return again;
}

function showKeyPanel(message) {
  const gate = document.getElementById('keygate');
  if (!gate) return;
  const wasHidden = gate.hidden;
  gate.hidden = false;
  const msg = document.getElementById('keygateMsg');
  if (msg) {
    msg.textContent = message || '';
    msg.className = message ? 'keygate-msg is-error' : 'keygate-msg';
  }
  if (wasHidden) {
    const input = document.getElementById('keygateInput');
    if (input) { input.focus(); if (input.select) input.select(); }
  }
}

function hideKeyPanel() {
  const gate = document.getElementById('keygate');
  if (gate) gate.hidden = true;
  const input = document.getElementById('keygateInput');
  if (input) input.value = '';
  const msg = document.getElementById('keygateMsg');
  if (msg) { msg.textContent = ''; msg.className = 'keygate-msg'; }
}

async function submitOwnerKey(raw) {
  const token = normalizeOwnerToken(raw);
  const msg = document.getElementById('keygateMsg');
  const btn = document.getElementById('keygateSubmit');
  if (!token) { showKeyPanel('Enter the owner secret.'); return; }
  if (btn) btn.disabled = true;
  if (msg) { msg.textContent = 'Opening the office...'; msg.className = 'keygate-msg'; }
  storeOwnerToken(token);
  const accepted = await mintConsoleSession(token);
  if (!accepted) {
    if (btn) btn.disabled = false;
    showKeyPanel('That key was not accepted by the office.');
    return;
  }
  hideKeyPanel();
  if (btn) btn.disabled = false;
  await boot();
}

/* ------------------------------------------------------------ the office io */

async function loadVocabulary() {
  try {
    const res = await apiFetch('/api/agency/vocabulary', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    console.error('[vocabulary] the engine did not serve it:', e.message);
    return { taskStatuses: [], taskStatusTones: {}, projectStatuses: [], projectStages: [], phases: [], phaseRoles: [], gates: [], roles: [] };
  }
}

async function syncActivity() {
  let entries = null;
  let reachable = false;
  try {
    // The journal only grows, so the console asks for what it has not seen
    // and keeps what it already had. Handed the whole record every seven
    // seconds, the browser downloaded and parsed 2.34 MB of JSON each time
    // (2026-11-27, 10,255 entries) and the number grew with every event the
    // office ever recorded.
    const url = state.activityCursor === null
      ? '/api/agency/activity'
      : '/api/agency/activity?since=' + encodeURIComponent(state.activityCursor);
    const res = await apiFetch(url, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      entries = Array.isArray(data.entries) ? data.entries : [];
      reachable = true;
      // The array the shift layer indexes into has to stay the same array:
      // it walks it by index, so replacing it would move the ground under
      // it. A journal that was rotated is the one case where the console
      // takes what it gets as the whole journal — and so is an office that
      // answers with the whole record (an older server that does not know
      // the cursor), because appending that to what the console already has
      // would double the feed every seven seconds.
      const whole = Number.isInteger(data.count) && entries.length === data.count;
      state.activity = (data.reset || whole) ? entries : state.activity.concat(entries);
      if (typeof data.count === 'number') state.activityCursor = data.count;
    }
  } catch (_) { /* the journal is not reachable right now */ }
  state.journalReachable = reachable;
}

async function syncLive() {
  try {
    // The board is the whole office — every task, the roster, the sprints —
    // and it changes rarely. The console names the revision it holds and the
    // office sends the board only when it has moved: handed the whole board
    // every seven seconds, the browser downloaded and parsed 900 KB each time
    // (2026-11-27) for a board that changes a few times a day.
    const url = state.boardRev
      ? '/api/opencode/live?board=' + encodeURIComponent(state.boardRev)
      : '/api/opencode/live';
    const res = await apiFetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.live = data;
    state.connected = !!data.connected;
    if (data.agency) {
      state.board = data.agency;
      state.boardRev = data.boardRev || null;
      // A board the layer is measuring is measured against the office as it
      // is now; an override from an earlier probe would keep it on a board
      // the office has already left behind.
      state.shiftBoard = null;
    }
    state.lastSync = Date.now();
    await syncActivity();
    // The layer only knows the office moved if the console says so: without
    // this the shift in play stays the one drawn at install time and the xp
    // for real office events never arrives.
    if (state.shift) {
      try {
        state.shift.onBoard();
        state.shift.onActivity();
      } catch (err) {
        console.error('[shift] the layer could not follow the office:', err);
      }
    }
  } catch (err) {
    console.error('[console] the office could not be read:', err);
    state.connected = false;
  }
  rebuild();
  render();
}

async function syncCapacity() {
  try {
    const res = await apiFetch('/api/agency/capacity', { cache: 'no-store' });
    if (!res.ok) return;
    state.capacity = await res.json();
    rebuild();
    render();
  } catch (_) { /* capacity is a read model; its absence is not a failure */ }
}

/** Rebuild the model from whatever the engine last published. */
function rebuild() {
  if (!state.board && !state.vocab) { state.model = null; return; }
  const board = state.simulated ? simulationBoard(state.board, state.vocab) : state.board;
  const activity = state.simulated ? simulationActivity(state.activity) : state.activity;
  state.model = buildModel({
    board,
    activity,
    vocabulary: state.vocab,
    capacity: state.capacity,
    connected: state.connected,
    simulated: state.simulated,
    locked: state.locked,
  });
}

/* ------------------------------------------------------------- selectors */

const model = () => state.model;

function activeProjects() {
  const m = model();
  if (!m) return [];
  return m.projects.filter((p) => p.active).sort((a, b) => {
    if (b.stageIndex !== a.stageIndex) return b.stageIndex - a.stageIndex;
    return b.tasksWorking - a.tasksWorking;
  });
}

function visibleProjects() {
  const m = model();
  if (!m) return [];
  const filter = state.filters.projects;
  let list = m.projects.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  if (filter === 'active') list = list.filter((p) => p.active);
  else if (filter === 'review') list = list.filter((p) => p.tasksReview > 0 || p.stage === 'acceptance');
  else if (filter === 'completed') list = list.filter((p) => !p.active);
  const q = state.query.trim().toLowerCase();
  if (q) list = list.filter((p) => String(p.name).toLowerCase().includes(q));
  return list;
}

function visibleAgents() {
  const m = model();
  if (!m) return [];
  const filter = state.filters.agents;
  let list = m.agents.slice().sort((a, b) => {
    const aw = a.status === 'working' ? 1 : 0;
    const bw = b.status === 'working' ? 1 : 0;
    if (aw !== bw) return bw - aw;
    return b.utilization - a.utilization;
  });
  if (filter === 'working') list = list.filter((a) => a.status === 'working');
  else if (filter === 'idle') list = list.filter((a) => a.status !== 'working');
  const q = state.query.trim().toLowerCase();
  if (q) list = list.filter((a) => `${a.name} ${a.title} ${a.matrixRole}`.toLowerCase().includes(q));
  return list;
}

function partnerOffices() {
  const m = model();
  if (!m) return [];
  return m.offices.filter((o) => o.kind !== 'owner');
}

/** What an agent is doing, in the office's own words. */
const PHASE_VERB = {
  Planning: 'Planning',
  Analysis: 'Analyzing',
  Design: 'Designing',
  Development: 'Building',
  Review: 'Reviewing',
  Deployment: 'Deploying',
  Operations: 'Operating',
};

function agentActivity(agent) {
  if (!agent.currentTask) return 'Idle';
  return PHASE_VERB[agent.phase] || agent.phase || 'Working';
}

function agentAccent(agent) {
  return CAT_CSS[agent.category] || CAT_CSS.engineering;
}

const CATEGORY_ICON = {
  command: 'sparkles', engineering: 'code', research: 'flask',
  data: 'database', creative: 'image', operations: 'settings',
  security: 'shield', quality: 'check',
};

function categoryIcon(category) {
  const name = CATEGORY_ICON[category] || 'code';
  return ICONS[name] ? name : 'code';
}

/* ------------------------------------------------------------- components */

function projectRow(p, nameMax = 34) {
  const tone = p.tasksBlocked > 0 ? 'danger' : (p.tasksReview > 0 ? 'violet' : 'cyan');
  const tasks = p.tasks.length;
  const meta = [titleCase(p.stage), pctLabel(pct(p.progress)), `${tasks} task${tasks === 1 ? '' : 's'}`];
  return `<button type="button" class="fd-project" data-project="${esc(p.id)}">
    <span class="fd-folder">${icon('folder', 20)}</span>
    <span class="fd-project-main">
      <span class="fd-project-name">${esc(shortName(p.name, nameMax))}</span>
      <span class="fd-project-meta">${esc(meta.join(' · '))}</span>
      <span class="fd-meter is-tall tone-${tone}"><i style="width:${pct(p.progress)}%"></i></span>
    </span>
    <span class="fd-project-side">
      <span class="fd-pillbadge tone-${p.tasksBlocked > 0 ? 'danger' : (p.tasksReview > 0 ? 'violet' : 'muted')}">${p.tasksBlocked > 0 ? 'Blocked' : (p.tasksReview > 0 ? 'Review' : titleCase(p.stage))}</span>
      ${icon('chevronRight', 16)}
    </span>
  </button>`;
}

function agentCard(a) {
  const accent = agentAccent(a);
  const pctv = pct(a.utilization);
  return `<button type="button" class="fd-agent" style="--agent-accent:${accent}" data-agent="${esc(a.id)}">
    <span class="fd-agent-icon">${icon(categoryIcon(a.category), 16)}</span>
    <span class="fd-agent-main">
      <span class="fd-agent-name">${esc(a.name)}</span>
      <span class="fd-agent-sub">${esc(agentActivity(a))}</span>
      <span class="fd-meter tone-${pctv > 85 ? 'amber' : 'cyan'}"><i style="width:${pctv}%"></i></span>
    </span>
    <span class="fd-agent-pct">${pctv}%</span>
  </button>`;
}

function statTile(label, value, iconName, delta) {
  return `<div class="fd-tile">
    <span class="fd-tile-icon">${icon(iconName, 22)}</span>
    <span>
      <span class="fd-tile-label">${esc(label)}</span><br>
      <span class="fd-tile-value">${esc(value)}</span>
      ${delta ? `<br><span class="fd-tile-delta ${delta.down ? 'is-down' : ''}">${esc(delta.text)}</span>` : ''}
    </span>
  </div>`;
}

/** The JARVIS orb: the office's own core, drawn in the browser. */
function orbSvg(size = 300, subtitle = 'Orchestration Intelligence', label = 'JARVIS') {
  const c = size / 2;
  const r = size * 0.26;
  const labelY = c + r + size * 0.10;
  const subY = labelY + size * 0.06;
  return `<svg class="fd-orb" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(label)}">
    <defs>
      <radialGradient id="fdOrbFill" cx="50%" cy="42%" r="58%">
        <stop offset="0%" stop-color="#0d3f6b"/>
        <stop offset="62%" stop-color="#07203c"/>
        <stop offset="100%" stop-color="#030b1a"/>
      </radialGradient>
      <radialGradient id="fdOrbGlow" cx="50%" cy="50%" r="50%">
        <stop offset="55%" stop-color="rgba(56,224,255,0)"/>
        <stop offset="80%" stop-color="rgba(56,224,255,0.30)"/>
        <stop offset="100%" stop-color="rgba(56,224,255,0)"/>
      </radialGradient>
      <linearGradient id="fdOrbLine" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#38e0ff"/><stop offset="100%" stop-color="#a78bfa"/>
      </linearGradient>
      <clipPath id="fdOrbClip"><circle cx="${c}" cy="${c}" r="${r}"/></clipPath>
    </defs>
    <circle cx="${c}" cy="${c}" r="${r * 1.42}" fill="url(#fdOrbGlow)"/>
    <g class="fd-orb-ring">
      <ellipse cx="${c}" cy="${c}" rx="${r * 1.62}" ry="${r * 0.42}" fill="none" stroke="url(#fdOrbLine)" stroke-width="1.2" opacity="0.65"/>
      <ellipse cx="${c}" cy="${c}" rx="${r * 1.30}" ry="${r * 0.26}" fill="none" stroke="#38e0ff" stroke-width="1" opacity="0.4"/>
    </g>
    <g class="fd-orb-ring rev">
      <ellipse cx="${c}" cy="${c}" rx="${r * 0.42}" ry="${r * 1.62}" fill="none" stroke="url(#fdOrbLine)" stroke-width="1.2" opacity="0.55"/>
    </g>
    <circle cx="${c}" cy="${c}" r="${r}" fill="url(#fdOrbFill)" stroke="url(#fdOrbLine)" stroke-width="1.6"/>
    <g clip-path="url(#fdOrbClip)" stroke="#38e0ff" fill="none" opacity="0.42">
      <ellipse cx="${c}" cy="${c}" rx="${r * 0.42}" ry="${r}" stroke-width="1"/>
      <ellipse cx="${c}" cy="${c}" rx="${r * 0.74}" ry="${r}" stroke-width="0.9"/>
      <ellipse cx="${c}" cy="${c}" rx="${r}" ry="${r * 0.34}" stroke-width="0.9"/>
      <ellipse cx="${c}" cy="${c}" rx="${r}" ry="${r * 0.68}" stroke-width="0.8"/>
      <line x1="${c - r}" y1="${c}" x2="${c + r}" y2="${c}" stroke-width="0.8"/>
    </g>
    <g transform="translate(${c} ${c})">
      <path d="M0 -19 16 -9.5v19L0 19 -16 9.5v-19z" fill="none" stroke="url(#fdOrbLine)" stroke-width="2" stroke-linejoin="round"/>
      <path d="M0 -8 7 -4v8L0 8 -7 4v-8z" fill="rgba(56,224,255,0.16)" stroke="#38e0ff" stroke-width="1.4" stroke-linejoin="round"/>
    </g>
    <text x="${c}" y="${labelY}" text-anchor="middle" fill="#eaf6ff" font-size="${size * 0.075}" font-weight="800" letter-spacing="1">${esc(label)}</text>
    <text x="${c}" y="${subY}" text-anchor="middle" fill="#8fb6da" font-size="${size * 0.042}">${esc(subtitle)}</text>
  </svg>`;
}

/** The virtual office network: the office and the offices it works with. */
function officeNetworkSvg(offices, size = 300) {
  const c = size / 2;
  const nodes = offices.slice(0, 4);
  const positions = [
    [c - size * 0.30, c - size * 0.20],
    [c + size * 0.30, c - size * 0.20],
    [c - size * 0.30, c + size * 0.22],
    [c + size * 0.30, c + size * 0.22],
  ];
  const colors = ['#38e0ff', '#a78bfa', '#34d399', '#fbbf24'];
  let links = '';
  let marks = '';
  nodes.forEach((o, i) => {
    const [x, y] = positions[i];
    links += `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="${colors[i]}" stroke-width="1.2" stroke-dasharray="4 5" opacity="0.75"/>`;
    marks += `<g class="fd-office-node">
      <rect x="${x - 17}" y="${y - 17}" width="34" height="34" rx="9" fill="rgba(10,22,44,0.9)" stroke="${colors[i]}" stroke-width="1.6"/>
      <g transform="translate(${x - 9} ${y - 10}) scale(0.75)" fill="none" stroke="${colors[i]}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 21V6l7-3v18M11 21h9V11h-9M4 21h17M14 15h2M14 18h2M7 8h1M7 12h1M7 16h1"/>
      </g>
      <text x="${x}" y="${y + 34}" text-anchor="middle" fill="#e9f2ff" font-size="10.5" font-weight="600">${esc(String(o.label).slice(0, 14))}</text>
      <text x="${x}" y="${y + 46}" text-anchor="middle" fill="#7f97bd" font-size="9">${esc(officeRole(o))}</text>
    </g>`;
  });
  return `<svg width="${size}" height="${size * 0.86}" viewBox="0 0 ${size} ${size * 0.86}" role="img" aria-label="Virtual office network">
    ${links}
    <circle cx="${c}" cy="${c}" r="${size * 0.15}" fill="rgba(8,20,42,0.95)" stroke="#38e0ff" stroke-width="2"/>
    <text x="${c}" y="${c + 4}" text-anchor="middle" fill="#eaf6ff" font-size="11" font-weight="700">FOUNDRY</text>
    ${marks}
  </svg>`;
}

function officeRole(office) {
  const hasIn = (office.incoming || []).length > 0;
  const hasOut = (office.outgoing || []).length > 0;
  if (hasIn && hasOut) return 'Partner';
  if (hasIn) return 'Client';
  if (hasOut) return 'Handoff';
  return 'Office';
}

const STAGE_LABELS = {
  registered: 'Intake',
  triaged: 'Analysis',
  planning: 'Planning',
  delivering: 'Execution',
  acceptance: 'Review',
  done: 'Delivery',
};

function stageLabel(stage) { return STAGE_LABELS[stage] || titleCase(stage); }

/** The project lifecycle band: the engine's own stages, in the engine's order. */
function lifecycleBand(project) {
  const m = model();
  const stages = (m && m.stages) || [];
  if (!stages.length) return '';
  const idx = project ? project.stageIndex : -1;
  let cells = '';
  stages.forEach((stage, i) => {
    if (i) cells += `<span class="fd-lifecycle-arrow">${icon('chevronRight', 14)}</span>`;
    let cls = '';
    let state = 'Pending';
    if (project) {
      if (i < idx) { cls = 'is-done'; state = 'Complete'; }
      else if (i === idx) { cls = 'is-current'; state = 'Current'; }
      else { state = 'Pending'; }
      if (project.tasksBlocked > 0 && i === idx) { cls = 'is-blocked'; state = 'Blocked'; }
    }
    cells += `<div class="fd-hex ${cls}">${esc(stageLabel(stage))}<span class="fd-hex-state">${esc(state)}</span></div>`;
  });
  return `<div class="fd-lifecycle">
    <div class="fd-lifecycle-title">
      <span style="color:var(--fd-cyan)">${icon('refresh', 24)}</span>
      <div>
        <h3>Project Lifecycle</h3>
        <p>${esc(project ? project.name : 'The stages a project moves through')}</p>
      </div>
    </div>
    ${cells}
  </div>`;
}

function donut(percent, label) {
  const r = 42;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(100, percent)) / 100);
  return `<div class="fd-donut">
    <svg width="104" height="104" viewBox="0 0 104 104" role="img" aria-label="${esc(label)} ${percent}%">
      <circle cx="52" cy="52" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10"/>
      <circle cx="52" cy="52" r="${r}" fill="none" stroke="url(#fdDonutGrad)" stroke-width="10" stroke-linecap="round"
        stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 52 52)"/>
      <defs><linearGradient id="fdDonutGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#38e0ff"/><stop offset="100%" stop-color="#34d399"/></linearGradient></defs>
    </svg>
    <span class="fd-donut-label">${Math.round(percent)}%</span>
  </div>`;
}

/** The trend chart: tasks the office actually finished, day by day. */
function trendChart(series, labels) {
  const w = 640;
  const h = 190;
  const padL = 30;
  const padB = 24;
  const padT = 12;
  const max = Math.max(1, ...series);
  const step = series.length > 1 ? (w - padL - 10) / (series.length - 1) : 0;
  const pts = series.map((v, i) => {
    const x = padL + step * i;
    const y = padT + (1 - v / max) * (h - padT - padB);
    return [x, y];
  });
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${padL},${h - padB} ${line} ${pts.length ? pts[pts.length - 1][0].toFixed(1) : padL},${h - padB}`;
  const grid = [0, 0.5, 1].map((f) => {
    const y = padT + f * (h - padT - padB);
    return `<line x1="${padL}" y1="${y}" x2="${w}" y2="${y}" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
            <text class="fd-chart-axis" x="4" y="${y + 3}">${Math.round(max * (1 - f))}</text>`;
  }).join('');
  const dots = pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#38e0ff"/>`).join('');
  const labelsHtml = labels.map((l, i) => {
    if (!pts[i]) return '';
    return `<text class="fd-chart-axis" x="${pts[i][0].toFixed(1)}" y="${h - 8}" text-anchor="middle">${esc(l)}</text>`;
  }).join('');
  return `<svg class="fd-chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Completed work per day">
    <defs><linearGradient id="fdChartFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(56,224,255,0.34)"/><stop offset="100%" stop-color="rgba(56,224,255,0)"/>
    </linearGradient></defs>
    ${grid}
    <polygon class="fd-chart-area" points="${area}"/>
    <polyline class="fd-chart-line" points="${line}"/>
    ${dots}${labelsHtml}
  </svg>`;
}

/* ------------------------------------------------------------- the screens */

function offlineNote() {
  if (state.locked) {
    return `<div class="fd-banner">${icon('alert', 16)} The office refused this browser. Paste the owner secret to read the board.</div>`;
  }
  if (state.simulated) {
    return `<div class="fd-banner">${icon('alert', 16)} SIMULATION — the numbers below are a drill, not the office's live state. Turn it off in Settings.</div>`;
  }
  if (!state.connected) {
    return `<div class="fd-banner">${icon('alert', 16)} OFFLINE — the office is not answering. Nothing below is invented; it will fill in when the office replies.</div>`;
  }
  return '';
}

function screenHome() {
  const m = model();
  if (!m) return `<div class="fd-empty">The office has not answered yet.</div>`;
  const active = activeProjects();
  const agents = m.agents.slice().sort((a, b) => {
    const aw = a.status === 'working' ? 1 : 0;
    const bw = b.status === 'working' ? 1 : 0;
    if (aw !== bw) return bw - aw;
    return b.utilization - a.utilization;
  });
  const stageAgents = agents.slice(0, 6);
  const left = stageAgents.slice(0, 3);
  const right = stageAgents.slice(3, 6);
  const offices = partnerOffices();
  const recent = m.projects.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 6);
  const listed = active.length ? active.slice(0, 6) : recent;
  const listNote = active.length
    ? ''
    : '<div class="fd-note">Nothing is in flight. These are the office&rsquo;s last deliveries.</div>';
  const lifecycleProject = active[0] || recent[0] || null;

  const totalTasks = m.tasks.length;
  const doneTasks = m.tasks.filter((t) => m.doneStatuses.includes(t.status)).length;
  const workingTasks = m.tasks.filter((t) => t.status === m.workingStatus).length;
  const blockedTasks = m.tasks.filter((t) => m.blockedStatuses.includes(t.status)).length;
  const overall = totalTasks ? (doneTasks / totalTasks) * 100 : 0;

  const workforce = m.workforce;
  const offlineAgents = Math.max(0, workforce.total - workforce.working - workforce.available);

  const cap = state.capacity;
  const providers = cap && cap.hierarchy && Array.isArray(cap.hierarchy.models) ? cap.hierarchy.models : [];
  const providerHealthy = providers.filter((p) => p.healthy === true).length;
  const providerTotal = providers.length;
  const runtime = cap && cap.resources ? cap.resources : null;
  const healthLine = !state.connected ? 'Office Offline'
    : (blockedTasks || m.openEscalations.length ? 'Attention needed'
      : (m.jarvis.label === 'Idle' ? 'All Systems Operational' : 'All Systems Operational'));

  const desktop = `
  <div class="fd-desktop-only">
    <div class="fd-grid fd-grid-home">
      <section class="fd-panel">
        <div class="fd-panel-head">
          <h2><span style="color:var(--fd-cyan)">${icon('cube', 18)}</span> ${active.length ? 'Active Projects' : 'Recent Deliveries'}</h2>
          <span class="fd-count">${listed.length}</span>
        </div>
        <div class="fd-panel-body">
          ${listNote}${listed.map(projectRow).join('')}
        </div>
      </section>

      <section class="fd-stage">
        <div class="fd-stage-col">${left.map(agentCard).join('')}</div>
        <div class="fd-stage-orb">${orbSvg(300)}</div>
        <div class="fd-stage-col">${right.map(agentCard).join('')}</div>
      </section>

      <section class="fd-panel">
        <div class="fd-panel-head">
          <h2><span style="color:var(--fd-cyan)">${icon('network', 18)}</span> Virtual Office Network</h2>
          <span class="fd-count">${offices.length}</span>
        </div>
        <div class="fd-panel-body">
          ${offices.length ? officeNetworkSvg(offices, 260) : '<div class="fd-empty">The office works with no other office yet.</div>'}
        </div>
      </section>
    </div>

    ${lifecycleBand(lifecycleProject)}

    <div class="fd-grid fd-grid-stats">
      <section class="fd-stat">
        <div class="fd-stat-head"><span style="color:var(--fd-cyan)">${icon('folder', 18)}</span> Projects Overview</div>
        <div class="fd-stat-main">
          <div>
            <div class="fd-stat-figure">${m.counts.total}</div>
            <div class="fd-stat-caption">Total Projects</div>
          </div>
          <div class="fd-legend">
            <span><i style="background:var(--fd-green)"></i>${m.counts.active} Active</span>
            <span><i style="background:var(--fd-cyan)"></i>${m.counts.pending} In Progress</span>
            <span><i style="background:var(--fd-violet)"></i>${m.counts.pendingReview} Review</span>
            <span><i style="background:var(--fd-muted)"></i>${m.counts.completed} Completed</span>
          </div>
        </div>
      </section>

      <section class="fd-stat">
        <div class="fd-stat-head"><span style="color:var(--fd-cyan)">${icon('users', 18)}</span> Agents Workforce</div>
        <div class="fd-stat-main">
          <div>
            <div class="fd-stat-figure">${workforce.total}</div>
            <div class="fd-stat-caption">Active Agents</div>
          </div>
          <div class="fd-legend">
            <span><i style="background:var(--fd-green)"></i>${workforce.working} Working</span>
            <span><i style="background:var(--fd-cyan)"></i>${workforce.available} Idle</span>
            <span><i style="background:var(--fd-muted)"></i>${offlineAgents} Offline</span>
          </div>
        </div>
      </section>

      <section class="fd-stat">
        <div class="fd-stat-head"><span style="color:var(--fd-cyan)">${icon('activity', 18)}</span> Execution Status</div>
        <div class="fd-stat-main">
          ${donut(overall, 'Overall progress')}
          <div class="fd-legend">
            <span><i style="background:var(--fd-green)"></i>${doneTasks} Tasks Done</span>
            <span><i style="background:var(--fd-cyan)"></i>${workingTasks} In Progress</span>
            <span><i style="background:var(--fd-red)"></i>${blockedTasks} Blocked</span>
          </div>
        </div>
      </section>

      <section class="fd-stat">
        <div class="fd-stat-head"><span style="color:var(--fd-cyan)">${icon('activity', 18)}</span> System Health</div>
        <div>
          <div class="fd-note ${state.connected ? 'is-ok' : 'is-bad'}" style="border-style:solid">
            ${icon(state.connected ? 'check' : 'alert', 14)} ${esc(healthLine)}
          </div>
        </div>
        <div class="fd-legend">
          <span><i style="background:var(--fd-cyan)"></i>AI Providers ${providerTotal ? `${providerHealthy} / ${providerTotal}` : '—'}</span>
          <span><i style="background:var(--fd-green)"></i>Runtime ${runtime ? `${pctLabel(runtime.memory.usedPercent)} mem` : '—'}</span>
          <span><i style="background:var(--fd-blue)"></i>API ${state.connected ? '100%' : '0%'}</span>
        </div>
      </section>
    </div>
  </div>

  <div class="fd-mobile-only">
    <div class="fd-stage" style="min-height:0;margin-bottom:16px">
      <div class="fd-stage-orb">${orbSvg(230)}</div>
    </div>
    <div class="fd-grid fd-grid-tiles" style="margin-bottom:18px">
      ${statTile('Projects', String(m.counts.total), 'folder')}
      ${statTile('Agents', String(workforce.total), 'users')}
      ${statTile('Virtual Offices', String(offices.length), 'building')}
      ${statTile('Execution', pctLabel(overall), 'activity')}
    </div>
    <section class="fd-panel">
      <div class="fd-panel-head">
        <h2><span style="color:var(--fd-cyan)">${icon('cube', 18)}</span> ${active.length ? 'Active Projects' : 'Recent Deliveries'}</h2>
        <span class="fd-count">${listed.length}</span>
      </div>
      <div class="fd-panel-body">
        ${listNote}${listed.map(projectRow).join('')}
      </div>
    </section>
  </div>`;

  return desktop;
}

function screenProjects() {
  const m = model();
  if (!m) return `<div class="fd-empty">The office has not answered yet.</div>`;
  const list = visibleProjects();
  const chips = ['all', 'active', 'review', 'completed'].map((f) => {
    const label = { all: 'All', active: 'Active', review: 'Review', completed: 'Completed' }[f];
    return `<button type="button" class="fd-chip ${state.filters.projects === f ? 'is-active' : ''}" data-filter="projects" data-value="${f}">${label}</button>`;
  }).join('');
  return `
  <div class="fd-chips">${chips}</div>
  <div class="fd-list">
    ${list.length ? list.map((p) => projectRow(p, 90)).join('') : '<div class="fd-empty">No project matches.</div>'}
  </div>`;
}

function screenProject(id) {
  const m = model();
  if (!m) return `<div class="fd-empty">The office has not answered yet.</div>`;
  const p = m.projects.find((x) => x.id === id);
  if (!p) return `<div class="fd-empty">That project is not on the board.</div>`;
  const raw = (state.board && Array.isArray(state.board.projects) ? state.board.projects : []).find((x) => x.id === id) || {};
  const agents = p.assigned.map((aid) => m.agentById.get(aid)).filter(Boolean);
  const tabs = [['overview', 'Overview'], ['tasks', 'Tasks'], ['agents', 'Agents'], ['deliverables', 'Deliverables']];
  const tabBar = tabs.map(([key, label]) => `<button type="button" class="fd-tab ${state.tab === key ? 'is-active' : ''}" data-tab="${key}">${label}</button>`).join('');

  const activity = m.log.filter((l) => {
    const text = String(l.text || '').toLowerCase();
    return text.includes(String(p.name).toLowerCase().split(':')[0].trim()) || text.includes(String(p.id).toLowerCase());
  }).slice(0, 8);

  let body = '';
  if (state.tab === 'tasks') {
    body = p.tasks.length ? `<div class="fd-list">${p.tasks.map((t) => `
      <div class="fd-row">
        <div class="fd-row-main">
          <div class="fd-row-title">${esc(t.title)}</div>
          <div class="fd-row-sub">${esc(t.phase || '—')} · ${t.estimateHours ? `${t.estimateHours}h` : 'no estimate'}${t.deliverable ? ` · ${esc(t.deliverable)}` : ''}</div>
        </div>
        <span class="fd-pillbadge tone-${t.tone === 'ok' ? 'ok' : (t.tone === 'danger' ? 'danger' : (t.tone === 'warn' ? 'amber' : (t.tone === 'accent' ? 'violet' : 'muted')))}">${esc(titleCase(t.status))}</span>
      </div>`).join('')}</div>` : '<div class="fd-empty">No task yet.</div>';
  } else if (state.tab === 'agents') {
    body = agents.length ? `<div class="fd-list">${agents.map(agentCard).join('')}</div>` : '<div class="fd-empty">Nobody is assigned yet.</div>';
  } else if (state.tab === 'deliverables') {
    body = p.deliverables.length ? `<div class="fd-list">${p.deliverables.map((d) => `
      <div class="fd-row">
        <div class="fd-row-main">
          <div class="fd-row-title">${esc(d.deliverable)}</div>
          <div class="fd-row-sub">${esc(d.title)}</div>
        </div>
        <span class="fd-pillbadge tone-${d.status === 'done' ? 'ok' : 'muted'}">${esc(titleCase(d.status))}</span>
      </div>`).join('')}</div>` : '<div class="fd-empty">No deliverable recorded.</div>';
  } else {
    const criteria = Array.isArray(raw.acceptanceCriteria) ? raw.acceptanceCriteria : [];
    body = `
      ${lifecycleBand(p)}
      <div class="fd-grid fd-grid-tiles" style="margin:16px 0">
        ${statTile('Tasks', `${p.tasksDone} / ${p.tasksTotal}`, 'clipboard')}
        ${statTile('Agents', String(agents.length), 'users')}
        ${statTile('Deadline', p.dueAt ? dateLabel(p.dueAt) : '—', 'clock')}
      </div>
      <div class="fd-grid fd-grid-two">
        <section class="fd-panel">
          <div class="fd-panel-head"><h2>${icon('info', 17)} The brief</h2></div>
          <div class="fd-panel-body">
            <dl class="fd-kv">
              <dt>Goal</dt><dd>${esc(raw.goal || '—')}</dd>
              <dt>From</dt><dd>${esc(p.source.label)}</dd>
              <dt>Stage</dt><dd>${esc(titleCase(p.status))}</dd>
              <dt>Budget</dt><dd>${p.budgetHours ? `${p.budgetHours}h · ${p.hoursSpent}h spent` : '—'}</dd>
              <dt>Created</dt><dd>${esc(dateLabel(p.createdAt))}</dd>
              ${p.handoff && p.handoff.to ? `<dt>Handoff</dt><dd>${esc(titleCase(String(p.handoff.to)))} · ${esc(String(p.handoff.state || ''))}</dd>` : ''}
            </dl>
          </div>
        </section>
        <section class="fd-panel">
          <div class="fd-panel-head"><h2>${icon('check', 17)} Acceptance criteria</h2>
            <span class="fd-count">${p.criteriaMet} / ${p.criteriaTotal}</span></div>
          <div class="fd-panel-body">
            ${criteria.length ? criteria.map((c) => `
              <div class="fd-row">
                <span style="color:${c.met ? 'var(--fd-green)' : 'var(--fd-muted)'}">${icon(c.met ? 'check' : 'clock', 16)}</span>
                <div class="fd-row-main">
                  <div class="fd-row-title">${esc(c.claim || c.text || c.criterion || '—')}</div>
                  ${c.evidence ? `<div class="fd-row-sub">${esc(shortName(String(c.evidence), 160))}</div>` : ''}
                  ${c.metBy && c.metBy.length ? `<div class="fd-row-sub">Verified by ${esc(c.metBy.join(', '))}</div>` : ''}
                </div>
                <span class="fd-pillbadge tone-${c.met ? 'ok' : 'muted'}">${c.met ? 'Met' : 'Unmet'}</span>
              </div>`).join('') : '<div class="fd-empty">No criteria published.</div>'}
          </div>
        </section>
      </div>
      <section class="fd-panel" style="margin-top:18px">
        <div class="fd-panel-head"><h2>${icon('activity', 17)} Recent Activity</h2></div>
        <div class="fd-panel-body">
          ${activity.length ? activity.map((l) => `
            <div class="fd-activity">
              <span class="fd-activity-icon" style="color:var(--fd-cyan)">${icon('activity', 16)}</span>
              <div>
                <div class="fd-activity-text">${esc(l.text)}</div>
                <div class="fd-activity-time">${esc(l.who)} · ${esc(timeAgo(l.at))}</div>
              </div>
            </div>`).join('') : '<div class="fd-empty">No journal line names this project yet.</div>'}
        </div>
      </section>`;
  }

  return `
  <button type="button" class="fd-btn is-ghost fd-mobile-only" data-nav="projects" style="margin-bottom:12px">
    ${icon('arrowLeft', 16)} Back
  </button>
  <section class="fd-panel">
    <div class="fd-panel-body">
      <div style="display:flex;align-items:center;gap:14px">
        <span style="color:var(--fd-cyan)">${icon('folder', 26)}</span>
        <div style="flex:1 1 auto;min-width:0">
          <div style="font-size:18px;font-weight:700">${esc(p.name)}</div>
          <div style="font-size:12px;color:var(--fd-muted)">From: ${esc(p.source.label)}</div>
        </div>
        <span class="fd-pillbadge tone-cyan">${esc(titleCase(p.status))}</span>
      </div>
      <div class="fd-meter is-tall"><i style="width:${pct(p.progress)}%"></i></div>
      <div style="font-size:11.5px;color:var(--fd-muted);text-align:right">${pctLabel(pct(p.progress))}</div>
    </div>
  </section>
  <div class="fd-tabs">${tabBar}</div>
  ${body}`;
}

function screenAgents() {
  const m = model();
  if (!m) return `<div class="fd-empty">The office has not answered yet.</div>`;
  const list = visibleAgents();
  const chips = ['all', 'working', 'idle'].map((f) => {
    const label = { all: 'All', working: 'Working', idle: 'Idle' }[f];
    return `<button type="button" class="fd-chip ${state.filters.agents === f ? 'is-active' : ''}" data-filter="agents" data-value="${f}">${label}</button>`;
  }).join('');
  return `
  <div class="fd-chips">${chips}</div>
  <div class="fd-grid fd-grid-cards">
    ${list.length ? list.map((a) => `
      <section class="fd-panel" data-agent="${esc(a.id)}">
        <div class="fd-panel-body">
          <div style="display:flex;align-items:center;gap:12px">
            <span class="fd-agent-icon" style="--agent-accent:${agentAccent(a)};width:38px;height:38px;border-radius:11px;display:grid;place-items:center;color:${agentAccent(a)};background:color-mix(in srgb, ${agentAccent(a)} 14%, transparent);border:1px solid color-mix(in srgb, ${agentAccent(a)} 30%, transparent)">
              ${icon(categoryIcon(a.category), 18)}
            </span>
            <div style="flex:1 1 auto;min-width:0">
              <div class="fd-agent-name" style="font-size:14px;font-weight:700">${esc(a.name)}</div>
              <div class="fd-agent-sub" style="font-size:11.5px;color:var(--fd-muted)">${esc(a.title || a.matrixRole)}</div>
            </div>
            <span class="fd-pillbadge tone-${a.status === 'working' ? 'cyan' : (a.status === 'blocked' ? 'danger' : 'muted')}">${esc(titleCase(a.status))}</span>
          </div>
          <div style="font-size:12px;color:var(--fd-text-2)">
            ${a.currentTask ? esc(a.currentTask) : 'No task in flight'}
          </div>
          <div class="fd-meter ${a.utilization > 0.85 ? 'tone-amber' : 'tone-cyan'}"><i style="width:${pct(a.utilization)}%"></i></div>
          <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--fd-muted)">
            <span>${esc(a.phase || '—')} · ${a.loadHours}h / ${a.capacityHours}h</span>
            <span>${pctLabel(pct(a.utilization))}</span>
          </div>
        </div>
      </section>`).join('') : '<div class="fd-empty">No agent matches.</div>'}
  </div>`;
}

function screenOffices() {
  const m = model();
  if (!m) return `<div class="fd-empty">The office has not answered yet.</div>`;
  const offices = partnerOffices();
  const collaborations = [];
  for (const o of offices) {
    for (const out of (o.outgoing || [])) {
      const p = m.projects.find((x) => x.id === out.projectId);
      if (p) collaborations.push({ office: o, project: p, state: out.state });
    }
    for (const pid of (o.incoming || [])) {
      const p = m.projects.find((x) => x.id === pid);
      if (p) collaborations.push({ office: o, project: p, state: 'received' });
    }
  }
  collaborations.sort((a, b) => (b.project.createdAt || 0) - (a.project.createdAt || 0));

  return `
  <section class="fd-panel">
    <div class="fd-panel-body" style="align-items:center">
      ${offices.length ? officeNetworkSvg(offices, 320) : '<div class="fd-empty">The office works with no other office yet.</div>'}
    </div>
  </section>
  <section class="fd-panel" style="margin-top:18px">
    <div class="fd-panel-head"><h2>${icon('network', 17)} Virtual Offices</h2><span class="fd-count">${offices.length}</span></div>
    <div class="fd-panel-body">
      ${offices.length ? offices.map((o) => `
        <div class="fd-row">
          <span style="color:var(--fd-cyan)">${icon('building', 18)}</span>
          <div class="fd-row-main">
            <div class="fd-row-title">${esc(o.label)}</div>
            <div class="fd-row-sub">${esc(officeRole(o))} · ${(o.projects || []).length} project(s) · ${(o.incoming || []).length} in · ${(o.outgoing || []).length} out</div>
          </div>
        </div>`).join('') : '<div class="fd-empty">No partner office yet.</div>'}
    </div>
  </section>
  <section class="fd-panel" style="margin-top:18px">
    <div class="fd-panel-head"><h2>${icon('activity', 17)} Recent Collaboration</h2></div>
    <div class="fd-panel-body">
      ${collaborations.length ? collaborations.slice(0, 8).map((c) => `
        <div class="fd-collab">
          <span class="fd-collab-icon">${icon('building', 20)}</span>
          <div class="fd-collab-main">
            <div class="fd-collab-title">${esc(c.office.label)}</div>
            <div class="fd-collab-sub">${c.state === 'received' ? 'Received' : esc(titleCase(String(c.state || 'Handoff')))}${c.state === 'received' ? '' : `: ${esc(c.project.name)}`}</div>
            <div class="fd-collab-time">${esc(timeAgo(c.project.createdAt))}</div>
          </div>
        </div>`).join('') : '<div class="fd-empty">No collaboration recorded.</div>'}
    </div>
  </section>`;
}

/* ------------------------------------------- the office board and workload */

/**
 * The engine's tone, as FOUNDRY's pill class.
 *
 * The engine publishes a tone word per status; the console owns the class
 * that carries it. A tone the console does not know falls back to the muted
 * pill rather than to a colour it invented.
 */
function statusToneClass(tone) {
  const map = {
    ok: 'tone-ok',
    danger: 'tone-danger',
    warn: 'tone-amber',
    accent: 'tone-violet',
    info: 'tone-cyan',
    muted: 'tone-muted',
  };
  return map[String(tone || '')] || 'tone-muted';
}

/** The slug a phase chip carries: `Development` -> `development`. */
function phaseClass(phase) {
  return String(phase || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

/**
 * An age, the way the escalation panel writes it.
 *
 * `just now` under the hour, `3h` under the day, `3d 7h` beyond it. A clock
 * that went backwards reads `just now`; a clock that cannot be read at all
 * says so instead of inventing a number.
 */
function ageLabel(ts) {
  const t = Number(ts);
  if (!t || !Number.isFinite(t)) return 'age —';
  const delta = Date.now() - t;
  if (!Number.isFinite(delta) || delta < 0) return 'just now';
  const hours = Math.floor(delta / 3600000);
  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d ${hours % 24}h`;
}

/**
 * The meter tone of a capacity bar.
 *
 * Amber while the bar is filling, red once it is over. An agent booked to
 * exactly their capacity is fully booked, not over: the tone stays amber.
 */
function capacityTone(loadHours, capacityHours) {
  const load = num(loadHours, 0);
  const cap = num(capacityHours, 0);
  if (!cap) return '';
  if (load > cap) return 'tone-danger';
  const ratio = load / cap;
  if (ratio > 0.95) return 'tone-danger';
  if (ratio >= 0.7) return 'tone-amber';
  return '';
}

/** The gate that applies to a phase, as the vocabulary published it. */
function gateForPhase(phase) {
  const gates = state.vocab && Array.isArray(state.vocab.gates) ? state.vocab.gates : [];
  return gates.find((g) => g && g.phase === phase) || null;
}

/** The rank a board row sorts by: the engine's own status groups, in order. */
function boardStatusRank(m, status) {
  if (status === m.workingStatus) return 0;
  if ((m.readyStatuses || []).includes(status)) return 1;
  if ((m.reviewStatuses || []).includes(status)) return 2;
  if ((m.blockedStatuses || []).includes(status)) return 3;
  return 4;
}

/** A text that fits: `max` characters, an ellipsis, and the whole thing kept. */
function trimText(value, max) {
  const text = String(value == null ? '' : value);
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** The note a panel shows when the last poll is older than three polls. */
function staleNote() {
  if (!state.lastSync) return '';
  const age = Date.now() - state.lastSync;
  if (age <= 21000) return '';
  return `<div class="fd-note is-warn">last updated ${Math.round(age / 1000)}s ago</div>`;
}

/**
 * The Office Board: every open task on the screen, ordered the way the
 * office works — in flight, ready, in review, blocked, then the rest.
 */
function renderBoard(m) {
  const title = `<h2 id="fdBoardTitle">${icon('list', 17)} Office Board</h2>`;
  if (!m) {
    return `<section class="fd-panel" aria-labelledby="fdBoardTitle">
      <div class="fd-panel-head">${title}</div>
      <div class="fd-panel-body" aria-busy="true"><div class="fd-empty">The office has not answered yet.</div></div>
    </section>`;
  }
  const raw = state.board && state.board.tasks;
  if (!Array.isArray(raw)) {
    return `<section class="fd-panel" aria-labelledby="fdBoardTitle">
      <div class="fd-panel-head">${title}</div>
      <div class="fd-panel-body"><div class="fd-note is-bad">Office board unavailable — agency payload malformed.</div></div>
    </section>`;
  }

  const metrics = m.metrics || {};
  const project = metrics.project || null;
  const sprint = metrics.currentSprint || null;
  const closed = m.closedStatuses || [];
  const all = m.tasks || [];
  const open = all
    .filter((t) => !closed.includes(t.status))
    .sort((a, b) => {
      const ra = boardStatusRank(m, a.status);
      const rb = boardStatusRank(m, b.status);
      if (ra !== rb) return ra - rb;
      return num(a.createdAt, 0) - num(b.createdAt, 0);
    });
  const done = all.filter((t) => closed.includes(t.status));
  const inFlight = open.filter((t) => t.status === m.workingStatus).length;
  const blocked = open.filter((t) => (m.blockedStatuses || []).includes(t.status)).length;

  const row = (t) => {
    const owner = t.ownerId ? m.agentById.get(t.ownerId) : null;
    const ownerName = owner ? owner.name : 'unassigned';
    const chips = [];
    const gate = gateForPhase(t.phase);
    if (gate && (!t.gates || t.gates[gate.id] !== 'approved')) {
      chips.push(`<span class="fd-board-gate">${icon('shield', 13)} ${esc(gate.label)}</span>`);
    }
    if (t.dueAt) chips.push(`<span class="fd-pillbadge tone-muted">${esc(dateLabel(t.dueAt))}</span>`);
    if (t.acceptanceStatus === 'accepted') chips.push('<span class="fd-pillbadge tone-ok">accepted</span>');
    if (t.acceptanceStatus === 'changes_requested') chips.push('<span class="fd-pillbadge tone-danger">changes requested</span>');
    if (t.deliverable) chips.push(`<span class="fd-pillbadge tone-cyan">${icon('check', 13)}</span>`);
    const isBlocked = (m.blockedStatuses || []).includes(t.status);
    const escalation = isBlocked ? (m.openEscalations || []).find((e) => e.taskId === t.id) : null;
    if (escalation) chips.push(`<span class="fd-board-age">${esc(ageLabel(escalation.blockedSince))} blocked</span>`);
    const facts = [
      t.status,
      t.estimateHours ? `${num(t.estimateHours, 0)}h` : null,
      t.points ? `${num(t.points, 0)}pt` : null,
      ownerName,
    ].filter(Boolean).join(' · ');
    return `<div class="fd-row fd-board-row">
      <span class="fd-board-phase is-${esc(phaseClass(t.phase))}">${esc(t.phase || '—')}</span>
      <div class="fd-row-main">
        <div class="fd-row-title" title="${esc(t.title)}">${esc(trimText(t.title, 64))}</div>
        <div class="fd-row-sub">${esc(facts)}</div>
        ${isBlocked && t.blockedReason ? `<div class="fd-row-sub is-danger">${esc(trimText(t.blockedReason, 72))}</div>` : ''}
      </div>
      ${chips.join('')}
      <span class="fd-pillbadge ${statusToneClass(m.statusTones[t.status])}">${esc(t.status)}</span>
    </div>`;
  };

  const closedRows = done.map((t) => `<div class="fd-row fd-board-closed">
      <span class="fd-board-phase is-${esc(phaseClass(t.phase))}">${esc(t.phase || '—')}</span>
      <div class="fd-row-main"><div class="fd-row-title">${esc(trimText(t.title, 64))}</div></div>
      <span class="fd-pillbadge ${statusToneClass(m.statusTones[t.status])}">${esc(t.status)}</span>
    </div>`).join('');
  const closedBlock = done.length ? `
      <button type="button" class="fd-board-toggle" data-board-toggle aria-expanded="false">Closed tasks (${done.length})</button>
      <div class="fd-board-closed-list" data-board-closed hidden>${closedRows}</div>` : '';

  const meta = [];
  if (project) {
    meta.push(`<span title="${esc(project.goal || '')}">${esc(shortName(project.name, 48))}</span>`);
    if (sprint) meta.push(`<span>${esc(sprint.name)} · ${num(sprint.daysRemaining, 0)}d left</span>`);
    else meta.push('<span>No active sprint</span>');
  }
  meta.push(`<span>${inFlight} in flight</span>`);
  meta.push(`<span>${blocked} blocked</span>`);

  return `<section class="fd-panel" aria-labelledby="fdBoardTitle">
    <div class="fd-panel-head">${title}<span class="fd-count">${open.length}</span></div>
    <div class="fd-panel-body">
      ${staleNote()}
      <div class="fd-row-sub">${meta.join(' · ')}</div>
      ${open.length ? `<div class="fd-board">${open.map(row).join('')}</div>` : '<div class="fd-empty">No open tasks on the board.</div>'}
      ${closedBlock}
    </div>
  </section>`;
}

/**
 * The Workload & Resources panel: the people, their capacity and the token
 * state of their session. Managers keep the Leadership panel; this panel is
 * the workers, and its totals are the totals of the rows it draws.
 */
function renderWorkload(m) {
  const title = `<h2 id="fdWorkloadTitle">${icon('users', 17)} Workload &amp; Resources</h2>`;
  if (!m) {
    return `<section class="fd-panel" aria-labelledby="fdWorkloadTitle">
      <div class="fd-panel-head">${title}</div>
      <div class="fd-panel-body" aria-busy="true"><div class="fd-empty">The office has not answered yet.</div></div>
    </section>`;
  }
  const raw = state.board && state.board.roster;
  if (raw != null && !Array.isArray(raw)) {
    return `<section class="fd-panel" aria-labelledby="fdWorkloadTitle">
      <div class="fd-panel-head">${title}</div>
      <div class="fd-panel-body"><div class="fd-note is-bad">Workload unavailable — agency payload malformed.</div></div>
    </section>`;
  }

  const people = (m.agents || []).filter((a) => a.manager === false);
  const order = state.vocab && Array.isArray(state.vocab.departments) ? state.vocab.departments : [];
  const groups = new Map();
  for (const a of people) {
    const dept = a.department || '';
    if (!groups.has(dept)) groups.set(dept, []);
    groups.get(dept).push(a);
  }
  const keys = [...groups.keys()].sort((x, y) => {
    const ix = order.indexOf(x);
    const iy = order.indexOf(y);
    if (ix === -1 && iy === -1) return x.localeCompare(y);
    if (ix === -1) return 1;
    if (iy === -1) return -1;
    return ix - iy;
  });

  const load = people.reduce((s, a) => s + num(a.loadHours, 0), 0);
  const cap = people.reduce((s, a) => s + num(a.capacityHours, 0), 0);
  const over = people.filter((a) => num(a.loadHours, 0) > num(a.capacityHours, 0)).length;
  const percent = cap ? pct(load / cap) : 0;

  const row = (a) => {
    const aLoad = num(a.loadHours, 0);
    const aCap = num(a.capacityHours, 0);
    const bar = aCap
      ? `<span class="fd-meter ${capacityTone(aLoad, aCap)}"><i style="width:${pct(aLoad / aCap)}%"></i></span>`
      : '';
    const line = aCap
      ? `${num(aLoad, 0)} h of ${num(aCap, 0)} h (${pctLabel(pct(aLoad / aCap))})`
      : '— capacity n/a';
    const tokenTone = a.tokenExhausted ? 'is-red' : (num(a.tokenUtilization, 0) >= 0.8 ? 'is-amber' : 'is-green');
    const tokenTitle = `${num(a.tokenToday, 0)} / ${a.tokenCapacity == null ? '—' : num(a.tokenCapacity, 0)}`;
    const now = a.currentTask ? `now: ${esc(trimText(a.currentTask, 40))}` : 'no task';
    return `<div class="fd-row fd-wl-row">
      <span class="fd-agent-icon" style="--agent-accent:${agentAccent(a)}">${icon(categoryIcon(a.category), 16)}</span>
      <div class="fd-row-main">
        <div class="fd-row-title">${esc(a.name)}</div>
        <div class="fd-row-sub">${esc(a.title || a.matrixRole)} · ${esc(a.status)}</div>
      </div>
      <div class="fd-wl-load">${bar}<div class="fd-row-sub">${esc(line)}</div></div>
      <span class="fd-wl-token ${tokenTone}" title="${esc(tokenTitle)}"></span>
      <div class="fd-row-sub fd-wl-now">${now}</div>
    </div>`;
  };

  const body = people.length ? `<div class="fd-wl">${keys.map((dept) => `
      <div class="fd-wl-dept">${esc(dept || 'Unassigned')}</div>
      ${groups.get(dept).sort((a, b) => {
        const ra = num(a.capacityHours, 0) ? num(a.loadHours, 0) / num(a.capacityHours, 0) : 0;
        const rb = num(b.capacityHours, 0) ? num(b.loadHours, 0) / num(b.capacityHours, 0) : 0;
        if (rb !== ra) return rb - ra;
        return String(a.name).localeCompare(String(b.name));
      }).map(row).join('')}`).join('')}</div>`
    : '<div class="fd-empty">No agents registered.</div>';

  return `<section class="fd-panel" aria-labelledby="fdWorkloadTitle">
    <div class="fd-panel-head">${title}<span class="fd-count">${people.length}</span></div>
    <div class="fd-panel-body">
      ${staleNote()}
      <div class="fd-row-sub">${num(load, 0)} h of ${num(cap, 0)} h (${pctLabel(percent)}) · ${over ? `<span class="fd-wl-over">${over} over capacity</span>` : '<span class="fd-wl-ok">none over capacity</span>'}</div>
      ${body}
    </div>
  </section>`;
}

/**
 * The Escalations panel: every open escalation with the level the engine gave
 * it, the owner that level escalates to, and how long it has been blocked.
 * Under the open rows the resolved escalations are listed, with their count.
 *
 * The panel is read-only. It renders no control and reads no other source
 * than the model the live poll already produces.
 */
function renderEscalations(m) {
  const title = `<h2 id="fdEscalationsTitle">${icon('clipboard', 17)} Escalations</h2>`;
  const open = (m && m.openEscalations) || [];
  const resolved = ((m && m.escalations) || []).filter((e) => e && e.resolvedAt);

  const levelOf = (e) => {
    const level = num(e.level, 1);
    return level >= 1 ? level : 1;
  };
  const toneOf = (level) => (level >= 3 ? 'tone-danger' : (level === 2 ? 'tone-amber' : 'tone-cyan'));

  const openRows = open.map((e) => {
    const level = levelOf(e);
    return `<div class="fd-row fd-esc-row">
      <span style="color:var(--fd-red)">${icon('alert', 18)}</span>
      <div class="fd-row-main">
        <div class="fd-row-title">${esc(e.taskTitle || e.taskId || 'Escalation')}</div>
        <div class="fd-row-sub">${esc(e.reason || '')}</div>
      </div>
      <span class="fd-pillbadge fd-esc-level ${toneOf(level)}">L${esc(level)}</span>
      <span class="fd-esc-owner">${esc(e.owner || 'unassigned')}</span>
      <span class="fd-esc-age">${esc(ageLabel(e.blockedSince))}</span>
    </div>`;
  }).join('');

  const resolvedRows = resolved.map((e) => `<div class="fd-row fd-esc-resolved-row">
      <div class="fd-row-main">
        <div class="fd-row-title">${esc(e.taskTitle || e.taskId || 'Escalation')}</div>
        <div class="fd-row-sub">${esc(e.resolution || '—')}</div>
      </div>
      <span class="fd-esc-owner">${esc(e.owner || 'unassigned')}</span>
      <span class="fd-esc-age">${esc(ageLabel(e.resolvedAt))}</span>
    </div>`).join('');

  return `<section class="fd-panel fd-escalations" aria-labelledby="fdEscalationsTitle">
    <div class="fd-panel-head">${title}<span class="fd-count">${open.length}</span></div>
    <div class="fd-panel-body">
      ${openRows || '<div class="fd-empty">Nothing is escalated.</div>'}
      <div class="fd-esc-resolved-head">Resolved (${resolved.length})</div>
      ${resolvedRows}
    </div>
  </section>`;
}

function screenOrganization() {
  const m = model();
  if (!m) {
    return `${renderBoard(null)}${renderWorkload(null)}${renderEscalations(null)}<div class="fd-empty">The office has not answered yet.</div>`;
  }
  const board = state.board || {};
  const standup = board.standup || null;
  const leaders = m.agents.filter((a) => a.manager);

  return `
  ${renderBoard(m)}
  ${renderWorkload(m)}

  <div class="fd-grid fd-grid-two">
    <section class="fd-panel">
      <div class="fd-panel-head"><h2>${icon('users', 17)} Leadership</h2><span class="fd-count">${leaders.length}</span></div>
      <div class="fd-panel-body">
        ${leaders.map((a) => `
          <div class="fd-row">
            <span style="color:var(--fd-cyan)">${icon(categoryIcon(a.category), 18)}</span>
            <div class="fd-row-main">
              <div class="fd-row-title">${esc(a.name)}</div>
              <div class="fd-row-sub">${esc(a.title || a.matrixRole)}</div>
            </div>
            <span class="fd-pillbadge tone-muted">${esc(a.phases.length || 0)} phases</span>
          </div>`).join('') || '<div class="fd-empty">No leader on the roster.</div>'}
      </div>
    </section>
    ${renderEscalations(m)}
  </div>

  <div class="fd-section-title">${icon('sparkles', 18)} Orchestrator</div>
  <section class="fd-panel">
    <div class="fd-panel-body">
      <p style="margin:0;color:var(--fd-muted);font-size:12.5px">Give the office a goal. The engine plans and runs it; the board is the only report of what happened.</p>
      <div class="fd-field">
        <label for="goalInput">Goal</label>
        <input class="fd-input" id="goalInput" placeholder="Goal (eg: Build the HRIS product)" />
      </div>
      <div class="fd-field">
        <label for="goalDesc">Context</label>
        <textarea class="fd-textarea" id="goalDesc" rows="3" placeholder="Starter context / description"></textarea>
      </div>
      <div style="display:flex;gap:10px;align-items:center">
        <button type="button" class="fd-btn is-primary" id="goalStart">${icon('play' in ICONS ? 'play' : 'chevronRight', 16)} Start Orchestration</button>
        <span id="goalMsg" style="font-size:12px;color:var(--fd-muted)"></span>
      </div>
    </div>
  </section>

  ${standup ? `<div class="fd-section-title">${icon('activity', 18)} Standup · ${esc(standup.date || '')}</div>
  <section class="fd-panel"><div class="fd-panel-body">
    ${(standup.agents || []).map((sa) => `
      <div class="fd-row">
        <div class="fd-row-main">
          <div class="fd-row-title">${esc(sa.name)} · ${esc(sa.title || '')}</div>
          <div class="fd-row-sub">${esc((sa.done || []).join(' · ') || (sa.inProgress || []).join(' · ') || (sa.blockers || []).join(' · ') || 'no update')}</div>
        </div>
        <span class="fd-pillbadge tone-muted">${esc(sa.loadHours)}/${esc(sa.capacityHours)}h</span>
      </div>`).join('')}
  </div></section>` : ''}`;
}

function screenAnalytics() {
  const m = model();
  if (!m) return `<div class="fd-empty">The office has not answered yet.</div>`;
  const days = state.analyticsDays;
  const now = Date.now();
  const windowMs = days * 86400000;
  const prevStart = now - windowMs * 2;
  const winStart = now - windowMs;
  const tasks = m.tasks || [];
  const done = tasks.filter((t) => m.doneStatuses.includes(t.status));
  const doneInWindow = done.filter((t) => num(t.completedAt, 0) >= winStart).length;
  const donePrev = done.filter((t) => num(t.completedAt, 0) >= prevStart && num(t.completedAt, 0) < winStart).length;
  const newProjects = m.projects.filter((p) => num(p.createdAt, 0) >= winStart).length;
  const newProjectsPrev = m.projects.filter((p) => num(p.createdAt, 0) >= prevStart && num(p.createdAt, 0) < winStart).length;

  const series = [];
  const labels = [];
  for (let i = days - 1; i >= 0; i--) {
    const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);
    const start = dayStart.getTime() - i * 86400000;
    const end = start + 86400000;
    series.push(done.filter((t) => num(t.completedAt, 0) >= start && num(t.completedAt, 0) < end).length);
    labels.push(new Date(start).toLocaleDateString(undefined, { weekday: 'short' }));
  }

  const totalTasks = tasks.length;
  const doneTasks = done.length;
  const overall = totalTasks ? (doneTasks / totalTasks) * 100 : 0;
  const offices = partnerOffices().length;
  const delta = (now, before) => {
    if (!before) return now ? { text: `↑ ${now} new`, down: false } : { text: 'no change', down: false };
    const diff = Math.round(((now - before) / before) * 100);
    if (diff === 0) return { text: 'no change', down: false };
    return { text: `${diff > 0 ? '↑' : '↓'} ${Math.abs(diff)}% vs previous`, down: diff < 0 };
  };

  const cap = state.capacity;
  const metrics = m.metrics || {};
  const currentSprint = metrics.currentSprint || null;

  return `
  <div style="display:flex;justify-content:flex-end;margin-bottom:16px">
    <select class="fd-select" id="analyticsDays" style="width:auto">
      ${[7, 14, 30].map((d) => `<option value="${d}" ${d === days ? 'selected' : ''}>Last ${d} Days</option>`).join('')}
    </select>
  </div>
  <div class="fd-grid fd-grid-tiles">
    ${statTile('Projects', String(m.counts.total), 'folder', delta(newProjects, newProjectsPrev))}
    ${statTile('Execution', pctLabel(overall), 'activity', { text: `${doneInWindow} done in ${days}d`, down: false })}
    ${statTile('Active Agents', String(m.workforce.working), 'users', { text: `${m.workforce.total} on roster`, down: false })}
    ${statTile('Virtual Offices', String(offices), 'building', { text: `${m.offices.length} including this office`, down: false })}
  </div>

  <section class="fd-panel" style="margin-top:18px">
    <div class="fd-panel-head"><h2>${icon('chart', 17)} Project Trend</h2>
      <span class="fd-count">${doneInWindow} finished</span></div>
    <div class="fd-panel-body">
      ${series.some((v) => v > 0)
        ? trendChart(series, labels)
        : `<div class="fd-note">No task was finished in the last ${days} days. The chart stays empty rather than showing a flat line that never happened.</div>`}
    </div>
  </section>

  <div class="fd-grid fd-grid-two" style="margin-top:18px">
    <section class="fd-panel">
      <div class="fd-panel-head"><h2>${icon('activity', 17)} Delivery metrics</h2></div>
      <div class="fd-panel-body">
        <dl class="fd-kv">
          <dt>Tasks done</dt><dd>${doneTasks} of ${totalTasks}</dd>
          <dt>Velocity</dt><dd>${Array.isArray(metrics.velocity) ? metrics.velocity.length : 0} sprint(s) measured</dd>
          <dt>Current sprint</dt><dd>${currentSprint ? esc(currentSprint.name) : '—'}</dd>
          <dt>Days left</dt><dd>${currentSprint && currentSprint.daysRemaining != null ? esc(String(currentSprint.daysRemaining)) : '—'}</dd>
          <dt>Utilisation</dt><dd>${m.workforce.capacity ? pctLabel(pct(m.workforce.load / m.workforce.capacity)) : '—'}</dd>
        </dl>
      </div>
    </section>
    <section class="fd-panel">
      <div class="fd-panel-head"><h2>${icon('clock', 17)} Host &amp; budget</h2></div>
      <div class="fd-panel-body">
        <dl class="fd-kv">
          <dt>CPUs</dt><dd>${cap && cap.resources ? esc(String(cap.resources.cpus)) : '—'}</dd>
          <dt>Memory</dt><dd>${cap && cap.resources ? `${pctLabel(cap.resources.memory.usedPercent)} · ${bytes(cap.resources.memory.freeBytes)} free` : '—'}</dd>
          <dt>Disk</dt><dd>${cap && cap.resources ? `${pctLabel(cap.resources.disk.usedPercent)} · ${bytes(cap.resources.disk.freeBytes)} free` : '—'}</dd>
          <dt>Uptime</dt><dd>${cap && cap.resources ? esc(duration(cap.resources.uptimeSeconds)) : '—'}</dd>
          <dt>Token spend</dt><dd>${state.live && state.live.tokens ? `${state.live.tokens.spentToday.toLocaleString()} / ${state.live.tokens.budget.toLocaleString()}` : '—'}</dd>
        </dl>
      </div>
    </section>
  </div>`;
}

function screenExecution() {
  const m = model();
  if (!m) return `<div class="fd-empty">The office has not answered yet.</div>`;
  const phases = (state.vocab && state.vocab.phases) || [];
  const tasks = m.tasks || [];
  const rows = phases.map((phase) => {
    const own = tasks.filter((t) => t.phase === phase);
    const done = own.filter((t) => m.doneStatuses.includes(t.status)).length;
    const working = own.filter((t) => t.status === m.workingStatus).length;
    const blocked = own.filter((t) => m.blockedStatuses.includes(t.status)).length;
    const ready = own.filter((t) => m.readyStatuses.includes(t.status)).length;
    let state_ = 'Idle';
    let cls = 'muted';
    if (blocked) { state_ = 'Blocked'; cls = 'danger'; }
    else if (working) { state_ = 'In Progress'; cls = 'cyan'; }
    else if (ready) { state_ = 'Waiting'; cls = 'amber'; }
    else if (own.length && done === own.length) { state_ = 'Completed'; cls = 'ok'; }
    return { phase, total: own.length, done, working, blocked, ready, state: state_, cls };
  });

  return `
  <div class="fd-stage" style="grid-template-columns:minmax(0,1fr);min-height:0">
    <div class="fd-stage-orb">${orbSvg(260, `Running ${m.counts.active} project${m.counts.active === 1 ? '' : 's'}`)}</div>
  </div>
  <section class="fd-panel" style="margin-top:18px">
    <div class="fd-panel-head"><h2>${icon('activity', 17)} Phase pipeline</h2><span class="fd-count">${m.counts.active} active</span></div>
    <div class="fd-panel-body">
      ${rows.map((r) => `
        <div class="fd-row" style="align-items:flex-start">
          <span style="color:var(--fd-${r.cls === 'ok' ? 'green' : (r.cls === 'danger' ? 'red' : (r.cls === 'amber' ? 'amber' : 'cyan'))});margin-top:2px">
            ${icon(r.state === 'Completed' ? 'check' : (r.state === 'Blocked' ? 'alert' : 'clock'), 18)}
          </span>
          <div class="fd-row-main">
            <div class="fd-row-title">${esc(r.phase)}</div>
            <div class="fd-row-sub">${r.total} task(s) · ${r.done} done · ${r.working} in flight · ${r.blocked} blocked · ${r.ready} ready</div>
          </div>
          <span class="fd-pillbadge tone-${r.cls === 'ok' ? 'ok' : (r.cls === 'danger' ? 'danger' : (r.cls === 'amber' ? 'amber' : 'cyan'))}">${esc(r.state)}</span>
        </div>`).join('') || '<div class="fd-empty">The engine published no phase.</div>'}
    </div>
  </section>`;
}

function screenActivity() {
  const m = model();
  if (!m) return `<div class="fd-empty">The office has not answered yet.</div>`;
  if (!state.journalReachable) {
    return `<div class="fd-note is-warn">The journal could not be read. The last journal the office published is not shown as if it were live.</div>`;
  }
  const entries = m.log;
  return `<section class="fd-panel"><div class="fd-panel-body">
    ${entries.length ? entries.map((l) => {
      const tone = EVENT_TONE[l.kind] || 'muted';
      const color = tone === 'ok' ? 'var(--fd-green)' : (tone === 'bad' ? 'var(--fd-red)' : (tone === 'warn' ? 'var(--fd-amber)' : (tone === 'violet' ? 'var(--fd-violet)' : (tone === 'cyan' ? 'var(--fd-cyan)' : 'var(--fd-muted)'))));
      return `<div class="fd-activity">
        <span class="fd-activity-icon" style="color:${color}">${icon('activity', 16)}</span>
        <div>
          <div class="fd-activity-text">${esc(l.text)}</div>
          <div class="fd-activity-time">${esc(l.who)} · ${esc(timeAgo(l.at))} · ${esc(titleCase(l.kind))}</div>
        </div>
      </div>`;
    }).join('') : '<div class="fd-empty">The journal is empty.</div>'}
  </div></section>`;
}

function screenSettings() {
  const m = model();
  const cap = state.capacity;
  const live = state.live;
  const version = document.documentElement.dataset.version || '2.0.0';
  return `
  <section class="fd-panel">
    <div class="fd-panel-head"><h2>${icon('activity', 17)} The console</h2></div>
    <div class="fd-panel-body">
      <div class="fd-switch">
        <div>
          <div class="fd-switch-title">Office connection</div>
          <div class="fd-switch-sub">${state.connected ? `Live · last read ${state.lastSync ? timeAgo(state.lastSync) : 'just now'}` : 'The office is not answering'}</div>
        </div>
        <span class="fd-pillbadge tone-${state.connected ? 'ok' : 'danger'}">${state.connected ? 'Connected' : 'Offline'}</span>
      </div>
      <div class="fd-switch">
        <div>
          <div class="fd-switch-title">Simulation mode</div>
          <div class="fd-switch-sub">A drill. The board shows a fictional project so the product can be demonstrated without live work. It is labelled on every screen.</div>
        </div>
        <button type="button" class="fd-toggle ${state.simulated ? 'is-on' : ''}" data-toggle="simulation" role="switch" aria-checked="${state.simulated ? 'true' : 'false'}" aria-label="Simulation mode"></button>
      </div>
      <div class="fd-switch">
        <div>
          <div class="fd-switch-title">Harbor Shift</div>
          <div class="fd-switch-sub">The game layer over the real board. Off by default so the product stays the product.</div>
        </div>
        <button type="button" class="fd-toggle ${state.shift ? 'is-on' : ''}" data-toggle="shift" role="switch" aria-checked="${state.shift ? 'true' : 'false'}" aria-label="Harbor Shift"></button>
      </div>
      <div class="fd-switch">
        <div>
          <div class="fd-switch-title">Theme</div>
          <div class="fd-switch-sub">FOUNDRY ships one theme: the dark field the mockups draw.</div>
        </div>
        <span class="fd-pillbadge tone-muted">Dark</span>
      </div>
      <div class="fd-switch">
        <div>
          <div class="fd-switch-title">Install App (PWA)</div>
          <div class="fd-switch-sub" id="installHint">Run FOUNDRY as an app on this device.</div>
        </div>
        <button type="button" class="fd-btn" id="installBtn">${icon('download', 15)} Install</button>
      </div>
    </div>
  </section>

  <section class="fd-panel" style="margin-top:18px">
    <div class="fd-panel-head"><h2>${icon('info', 17)} About FOUNDRY</h2></div>
    <div class="fd-panel-body">
      <dl class="fd-kv">
        <dt>Version</dt><dd>v${esc(version)} (PWA)</dd>
        <dt>Engine</dt><dd>${m ? `${m.projects.length} projects · ${m.tasks.length} tasks · ${m.agents.length} agents` : '—'}</dd>
        <dt>Site</dt><dd>${esc((state.vocab && state.vocab.site && state.vocab.site.name) || 'Virtual Office')}</dd>
        <dt>Owner channel</dt><dd>${live && live.client ? `${esc(live.client.transport)} · ${live.client.configured ? 'configured' : 'not configured'}` : '—'}</dd>
        <dt>Autonomy</dt><dd>${live && live.autonomy ? `${live.autonomy.enabled ? 'enabled' : 'disabled'} · ${live.autonomy.stepsToday} steps today` : '—'}</dd>
        <dt>Tokens today</dt><dd>${live && live.tokens ? `${live.tokens.spentToday.toLocaleString()} of ${live.tokens.budget.toLocaleString()}` : '—'}</dd>
        <dt>Quota</dt><dd>${cap && cap.quota && cap.quota.ok ? 'within the quota window' : (cap ? 'quota unknown' : '—')}</dd>
      </dl>
    </div>
  </section>`;
}

function screenIntegrations() {
  const cap = state.capacity;
  const live = state.live;
  const models = cap && cap.hierarchy && Array.isArray(cap.hierarchy.models) ? cap.hierarchy.models : [];
  const plan = cap && cap.plan ? cap.plan : null;
  const quota = cap && cap.quota ? cap.quota : null;
  return `
  <section class="fd-panel">
    <div class="fd-panel-head"><h2>${icon('cloud', 17)} Model hierarchy</h2><span class="fd-count">${models.length}</span></div>
    <div class="fd-panel-body">
      ${models.length ? models.map((mo) => `
        <div class="fd-row">
          <span style="color:var(--fd-cyan)">${icon('cube', 18)}</span>
          <div class="fd-row-main">
            <div class="fd-row-title">${esc(mo.key)}</div>
            <div class="fd-row-sub">${esc(mo.tier)} tier · ${mo.served} served · ${mo.failures} failures${mo.lastError ? ` · ${esc(mo.lastError)}` : ''}</div>
          </div>
          <span class="fd-pillbadge tone-${mo.healthy === true ? 'ok' : (mo.healthy === false ? 'danger' : 'muted')}">${mo.healthy === true ? 'Healthy' : (mo.healthy === false ? 'Down' : 'Unknown')}</span>
        </div>`).join('') : '<div class="fd-empty">The engine published no model.</div>'}
    </div>
  </section>

  <section class="fd-panel" style="margin-top:18px">
    <div class="fd-panel-head"><h2>${icon('bell', 17)} Owner channel</h2></div>
    <div class="fd-panel-body">
      <dl class="fd-kv">
        <dt>Transport</dt><dd>${live && live.client ? esc(live.client.transport) : '—'}</dd>
        <dt>Bot</dt><dd>${live && live.client ? esc(live.client.username || '—') : '—'}</dd>
        <dt>Reports</dt><dd>${live && live.client ? (live.client.reportsEnabled ? `daily at ${esc(String(live.client.reportHour))}:00` : 'off') : '—'}</dd>
        <dt>Pending decisions</dt><dd>${live && live.client && live.client.pendingDecisions ? live.client.pendingDecisions.length : 0}</dd>
      </dl>
    </div>
  </section>

  <section class="fd-panel" style="margin-top:18px">
    <div class="fd-panel-head"><h2>${icon('chart', 17)} Token plan &amp; quota</h2></div>
    <div class="fd-panel-body">
      <dl class="fd-kv">
        <dt>Daily budget</dt><dd>${plan ? `${plan.spentTokens.toLocaleString()} of ${plan.dailyBudgetTokens.toLocaleString()} (${plan.usedPercent}%)` : '—'}</dd>
        <dt>Burn rate</dt><dd>${plan ? `${plan.burnRatePerHour.toLocaleString()} tokens/hour` : '—'}</dd>
        <dt>Left in the day</dt><dd>${plan ? `${plan.hoursLeftInDay}h` : '—'}</dd>
        <dt>Quota</dt><dd>${quota && quota.ok ? 'within the window' : 'unknown'}</dd>
        ${quota && Array.isArray(quota.windows) ? quota.windows.map((w) => `<dt>${esc(w.model)}</dt><dd>${esc(w.interval.label)} · ${w.interval.remainingPercent}% left</dd>`).join('') : ''}
      </dl>
    </div>
  </section>`;
}

function screenMore() {
  const items = [
    ['organization', 'Organization', 'users'],
    ['activity', 'Activity Log', 'chart'],
    ['integrations', 'Integrations', 'cloud'],
    ['settings', 'Settings', 'settings'],
  ];
  return `
  <div style="display:flex;align-items:center;gap:14px;margin-bottom:22px">
    ${logoMark(46)}
    <div>
      <div style="font-size:20px;font-weight:800;letter-spacing:.16em">FOUNDRY</div>
      <div style="font-size:12px;color:var(--fd-muted)">v${esc(document.documentElement.dataset.version || '2.0.0')} (PWA)</div>
    </div>
  </div>
  <div class="fd-menu-list">
    ${items.map(([route, label, ic]) => `
      <button type="button" class="fd-menu-item" data-nav="${route}">
        ${icon(ic, 18)} <span>${label}</span>
        <span class="fd-menu-tail">${icon('chevronRight', 16)}</span>
      </button>`).join('')}
    <button type="button" class="fd-menu-item" data-nav="settings">
      ${icon('moon', 18)} <span>Theme</span>
      <span class="fd-menu-tail">Dark ${icon('chevronRight', 16)}</span>
    </button>
    <button type="button" class="fd-menu-item" id="moreInstall">
      ${icon('download', 18)} <span>Install App (PWA)</span>
      <span class="fd-menu-tail">${icon('chevronRight', 16)}</span>
    </button>
    <button type="button" class="fd-menu-item" data-nav="settings">
      ${icon('info', 18)} <span>About FOUNDRY</span>
      <span class="fd-menu-tail">${icon('chevronRight', 16)}</span>
    </button>
  </div>`;
}

/* ---------------------------------------------------------------- routing */

function currentScreen() {
  switch (state.route) {
    case 'projects': return screenProjects();
    case 'project': return screenProject(state.param);
    case 'agents': return screenAgents();
    case 'offices': return screenOffices();
    case 'organization': return screenOrganization();
    case 'analytics': return screenAnalytics();
    case 'execution': return screenExecution();
    case 'activity': return screenActivity();
    case 'settings': return screenSettings();
    case 'integrations': return screenIntegrations();
    case 'more': return screenMore();
    default: return screenHome();
  }
}

function parseHash() {
  const raw = String(location.hash || '').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  if (!parts.length) return { route: 'home', param: null };
  const route = parts[0];
  const param = parts[1] || null;
  const known = ['home', 'projects', 'project', 'agents', 'offices', 'organization', 'analytics', 'execution', 'activity', 'settings', 'integrations', 'more'];
  if (!known.includes(route)) return { route: 'home', param: null };
  return { route, param };
}

function navigate(route, param) {
  const next = param ? `#/${route}/${param}` : `#/${route}`;
  if (location.hash === next) { render(); return; }
  location.hash = next;
}

/* ----------------------------------------------------------------- render */

function render() {
  const content = document.getElementById('fdContent');
  if (!content) return;
  const [baseTitle, sub] = ROUTE_TITLES[state.route] || ROUTE_TITLES.home;
  let title = baseTitle;
  if (state.route === 'project') {
    const m = model();
    const p = m ? m.projects.find((x) => x.id === state.param) : null;
    if (p) title = shortName(p.name, 48);
  }

  content.innerHTML = `
    <div class="fd-page-head">
      <div>
        <h1>${esc(title)}</h1>
        <p>${esc(sub)}</p>
      </div>
      <div class="fd-pills fd-desktop-only">
        ${PILL_TABS.map(([route, label, ic]) => {
          const active = (state.route === route) || (route === 'home' && state.route === 'project') || (route === 'projects' && state.route === 'project');
          return `<button type="button" class="fd-pill ${active ? 'is-active' : ''}" data-nav="${route}">${icon(ic, 16)} ${label}</button>`;
        }).join('')}
      </div>
    </div>
    ${offlineNote()}
    ${currentScreen()}
  `;

  renderSidebar();
  renderTopbar();
  renderTabbar();
  updateSearchResults();
  bindScreenEvents();
}

function renderSidebar() {
  const nav = document.getElementById('fdSidebarNav');
  const drawer = document.getElementById('fdDrawerNav');
  const active = state.route === 'project' ? 'projects' : state.route;
  const items = SIDEBAR.map(([route, label, ic]) => `
    <button type="button" class="fd-nav-item ${active === route ? 'is-active' : ''}" data-nav="${route}">
      ${icon(ic, 18)} <span>${label}</span>
    </button>`).join('') + `
    <div class="fd-nav-sep"></div>
    <button type="button" class="fd-nav-item ${active === 'activity' ? 'is-active' : ''}" data-nav="activity">
      ${icon('list', 18)} <span>Activity Log</span>
    </button>
    <button type="button" class="fd-nav-item ${active === 'settings' ? 'is-active' : ''}" data-nav="settings">
      ${icon('settings', 18)} <span>Settings</span>
    </button>`;
  if (nav) nav.innerHTML = items;
  if (drawer) drawer.innerHTML = items;
}

function renderTopbar() {
  const title = document.getElementById('fdMobileTitle');
  if (title) {
    const [t] = ROUTE_TITLES[state.route] || ROUTE_TITLES.home;
    title.textContent = state.route === 'project' ? 'Project' : t;
  }
  const m = model();
  const badge = document.getElementById('fdBellBadge');
  if (badge) {
    const n = m ? m.openEscalations.length : 0;
    badge.textContent = String(n);
    badge.hidden = n === 0;
  }
  const name = document.getElementById('fdUserName');
  if (name && !name.textContent) name.textContent = 'Owner';
  const body = document.getElementById('fdBellBody');
  const count = document.getElementById('fdBellCount');
  if (body) {
    const items = [];
    for (const e of (m ? m.openEscalations : [])) {
      items.push(`<div class="fd-activity">
        <span class="fd-activity-icon" style="color:var(--fd-red)">${icon('alert', 16)}</span>
        <div>
          <div class="fd-activity-text">${esc(e.taskTitle || e.taskId || 'Escalation')}</div>
          <div class="fd-activity-time">${esc(e.reason || '')} · ${esc(e.owner || 'unassigned')}</div>
        </div>
      </div>`);
    }
    for (const l of (m ? m.log.slice(0, 6) : [])) {
      items.push(`<div class="fd-activity">
        <span class="fd-activity-icon" style="color:var(--fd-cyan)">${icon('activity', 16)}</span>
        <div>
          <div class="fd-activity-text">${esc(l.text)}</div>
          <div class="fd-activity-time">${esc(l.who)} · ${esc(timeAgo(l.at))}</div>
        </div>
      </div>`);
    }
    body.innerHTML = items.length ? items.join('') : '<div class="fd-empty">Nothing to report.</div>';
    if (count) count.textContent = String(m ? m.openEscalations.length : 0);
  }
}

function renderTabbar() {
  const bar = document.getElementById('fdTabbarItems');
  if (!bar) return;
  const active = state.route === 'project' ? 'projects' : state.route;
  bar.innerHTML = TABS_MOBILE.map(([route, label, ic]) => `
    <button type="button" class="fd-tabitem ${active === route ? 'is-active' : ''}" data-nav="${route}">
      ${icon(ic, 20)} <span>${label}</span>
    </button>`).join('');
}

/** The search results popover: real projects, agents and offices. */
function updateSearchResults() {
  const pop = document.getElementById('fdSearchResults');
  if (!pop) return;
  const q = state.query.trim().toLowerCase();
  if (!q) { pop.hidden = true; pop.innerHTML = ''; return; }
  const m = model();
  const hits = [];
  if (m) {
    for (const p of m.projects) {
      if (String(p.name).toLowerCase().includes(q)) hits.push({ kind: 'Project', label: p.name, action: `data-project="${esc(p.id)}"` });
    }
    for (const a of m.agents) {
      if (`${a.name} ${a.title}`.toLowerCase().includes(q)) hits.push({ kind: 'Agent', label: a.name, action: `data-nav="agents"` });
    }
    for (const o of m.offices) {
      if (String(o.label).toLowerCase().includes(q)) hits.push({ kind: 'Office', label: o.label, action: `data-nav="offices"` });
    }
  }
  pop.innerHTML = hits.length
    ? hits.slice(0, 12).map((x) => `<button type="button" class="fd-menu-item" ${x.action}><span>${esc(x.kind)}</span><span class="fd-menu-tail">${esc(x.label)}</span></button>`).join('')
    : '<div class="fd-empty">Nothing matches that.</div>';
  pop.hidden = false;
}

/* ----------------------------------------------------------------- events */

function bindScreenEvents() {
  const content = document.getElementById('fdContent');
  if (!content) return;

  const days = content.querySelector('#analyticsDays');
  if (days) {
    days.addEventListener('change', () => {
      state.analyticsDays = Number(days.value) || 7;
      render();
    });
  }

  const goal = content.querySelector('#goalStart');
  if (goal) {
    goal.addEventListener('click', () => startGoal());
  }
}

async function startGoal() {
  const input = document.getElementById('goalInput');
  const desc = document.getElementById('goalDesc');
  const msg = document.getElementById('goalMsg');
  const text = input ? input.value.trim() : '';
  if (!text) { if (msg) msg.textContent = 'Give the office a goal first.'; return; }
  if (msg) msg.textContent = 'Handing it to the office…';
  try {
    const res = await apiFetch('/api/orchestrate/goal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal: text, description: desc ? desc.value : '' }),
    });
    const data = await res.json();
    if (data && data.ok) {
      if (msg) msg.textContent = data.response ? String(data.response) : 'The office took the goal.';
      if (input) input.value = '';
      await syncLive();
    } else {
      if (msg) msg.textContent = `The office refused the goal: ${(data && data.error) || 'unknown error'}`;
    }
  } catch (e) {
    if (msg) msg.textContent = `The office could not be reached: ${String(e.message || e)}`;
  }
}

/** The PWA install path: a real install prompt when the browser offers one. */
let installPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
  const hint = document.getElementById('installHint');
  if (hint) hint.textContent = 'This browser can install FOUNDRY.';
});

async function installApp() {
  const hint = document.getElementById('installHint');
  try {
    if (!('serviceWorker' in navigator)) {
      if (hint) hint.textContent = 'This browser cannot install apps.';
      return;
    }
    await navigator.serviceWorker.register('./sw.js');
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      installPrompt = null;
      if (hint) hint.textContent = choice.outcome === 'accepted' ? 'FOUNDRY is installed.' : 'The install was declined.';
      return;
    }
    if (hint) hint.textContent = 'Use the browser menu — Install app / Add to Home Screen — to install FOUNDRY.';
  } catch (e) {
    if (hint) hint.textContent = `The install could not start: ${String(e.message || e)}`;
  }
}

async function toggleShift(on) {
  if (on) {
    if (!state.shift) {
      const { installShiftLayer } = await import('./shift-layer.js?v=__BUILD__');
      state.shift = installShiftLayer({
        getBoard: () => {
          // The probe seam measures a board the console was handed, so an
          // override wins over the office's own board while it is set.
          if (state.shiftBoard) return state.shiftBoard;
          return state.simulated ? simulationBoard(state.board, state.vocab) : state.board;
        },
        setBoard: (board) => {
          // The layer puts back the board it saved when a probe ends; that
          // board is the console's own, so the override goes away with it.
          state.shiftBoard = board === state.board ? null : board;
        },
        getActivity: () => state.activity,
        apiFetch: (path, opts) => apiFetch(path, opts),
        refresh: () => syncLive(),
        mount: document.body,
        locate: () => null,
        storeKey: 'harbor.shift.v1',
      });
    }
  } else if (state.shift) {
    const bar = document.getElementById('shiftBar');
    if (bar) bar.remove();
    const deck = document.getElementById('deck-popup');
    if (deck) deck.remove();
    // The override belongs to the layer that measured it; with the layer
    // gone it would only be a board the console no longer trusts.
    state.shiftBoard = null;
    state.shift = null;
  }
  render();
}

/* ------------------------------------------------------------------- boot */

function wireShell() {
  document.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-nav]');
    if (nav) {
      e.preventDefault();
      const route = nav.getAttribute('data-nav');
      closeOverlays();
      navigate(route);
      return;
    }
    const project = e.target.closest('[data-project]');
    if (project) {
      e.preventDefault();
      closeOverlays();
      state.tab = 'overview';
      navigate('project', project.getAttribute('data-project'));
      return;
    }
    const agent = e.target.closest('[data-agent]');
    if (agent) {
      e.preventDefault();
      navigate('agents');
      return;
    }
    const filter = e.target.closest('[data-filter]');
    if (filter) {
      e.preventDefault();
      state.filters[filter.getAttribute('data-filter')] = filter.getAttribute('data-value');
      render();
      return;
    }
    const tab = e.target.closest('[data-tab]');
    if (tab) {
      e.preventDefault();
      state.tab = tab.getAttribute('data-tab');
      render();
      return;
    }
    const boardToggle = e.target.closest('[data-board-toggle]');
    if (boardToggle) {
      e.preventDefault();
      const list = document.querySelector('[data-board-closed]');
      const wasOpen = boardToggle.getAttribute('aria-expanded') === 'true';
      boardToggle.setAttribute('aria-expanded', wasOpen ? 'false' : 'true');
      if (list) list.hidden = wasOpen;
      return;
    }
    const toggle = e.target.closest('[data-toggle]');
    if (toggle) {
      e.preventDefault();
      const what = toggle.getAttribute('data-toggle');
      if (what === 'simulation') {
        state.simulated = !state.simulated;
        rebuild();
        render();
      } else if (what === 'shift') {
        toggleShift(!state.shift);
      }
      return;
    }
    if (e.target.closest('#installBtn') || e.target.closest('#moreInstall') || e.target.closest('#fdInstallSide')) {
      e.preventDefault();
      installApp();
      return;
    }
    if (!e.target.closest('#fdSearchResults') && !e.target.closest('#fdSearch')) {
      const pop = document.getElementById('fdSearchResults');
      if (pop) pop.hidden = true;
    }
  });

  const search = document.getElementById('fdSearchInput');
  if (search) {
    search.addEventListener('input', () => {
      state.query = search.value || '';
      updateSearchResults();
      if (state.route === 'projects' || state.route === 'agents') render();
    });
  }
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const input = document.getElementById('fdSearchInput');
      if (input) { input.focus(); input.select(); }
    }
    if (e.key === 'Escape') closeOverlays();
  });

  const bell = document.getElementById('fdBell');
  if (bell) {
    bell.addEventListener('click', () => {
      const pop = document.getElementById('fdBellPanel');
      if (pop) pop.hidden = !pop.hidden;
    });
  }
  const hamburger = document.getElementById('fdHamburger');
  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const drawer = document.getElementById('fdDrawer');
      const scrim = document.getElementById('fdScrim');
      if (drawer) drawer.classList.toggle('is-open');
      if (scrim) scrim.classList.toggle('is-open');
    });
  }
  const scrim = document.getElementById('fdScrim');
  if (scrim) scrim.addEventListener('click', closeOverlays);

  const gate = document.getElementById('keygateForm');
  if (gate) {
    gate.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('keygateInput');
      submitOwnerKey(input ? input.value : '').catch(() => {});
    });
  }

  window.addEventListener('hashchange', () => {
    const next = parseHash();
    state.route = next.route;
    state.param = next.param;
    if (next.route !== 'project') state.tab = 'overview';
    render();
  });
}

function closeOverlays() {
  const pop = document.getElementById('fdSearchResults');
  if (pop) pop.hidden = true;
  const bell = document.getElementById('fdBellPanel');
  if (bell) bell.hidden = true;
  const drawer = document.getElementById('fdDrawer');
  if (drawer) drawer.classList.remove('is-open');
  const scrim = document.getElementById('fdScrim');
  if (scrim) scrim.classList.remove('is-open');
}

async function boot() {
  wireShell();
  const mark = document.getElementById('fdBrandMark');
  if (mark) mark.innerHTML = logoMark(38);
  const next = parseHash();
  state.route = next.route;
  state.param = next.param;
  state.vocab = await loadVocabulary();
  await syncLive();
  await syncCapacity();
  render();
  setInterval(syncLive, 7000);
  setInterval(syncCapacity, 20000);
}

/**
 * The office's status, for a browser check to assert on.
 *
 * Every field is a number the engine published or a fact about this browser's
 * credential. Nothing here is decoration.
 */
window.officeStatus = () => {
  const m = model();
  return {
    live: !!state.board,
    connected: !!state.connected,
    locked: !!state.locked,
    simulated: !!state.simulated,
    route: state.route,
    phase: m ? m.jarvis.label : '—',
    throughput: m ? String(m.tasks.filter((t) => t.status === m.workingStatus).length) : '0',
    openTasks: m ? m.tasks.filter((t) => m.openStatuses.includes(t.status)).length : 0,
    projects: m ? m.projects.length : 0,
    agents: m ? m.agents.length : 0,
    offices: m ? m.offices.length : 0,
    working: m ? m.agents.filter((a) => a.status === 'working').map((a) => ({ name: a.name, phase: a.phase, task: a.currentTask })) : [],
    idle: m ? m.agents.filter((a) => a.status !== 'working').map((a) => a.name) : [],
    escalations: m ? m.openEscalations.length : 0,
    scene: { state: m ? m.jarvis.key : 'booting', label: m ? m.jarvis.label : '—' },
  };
};

boot().catch((err) => {
  console.error('[console] the office view failed to boot:', err);
  const content = document.getElementById('fdContent');
  if (content) content.innerHTML = '<div class="fd-empty">The console failed to boot. The owner secret is at ~/.config/virtual-office/owner.secret.</div>';
});
