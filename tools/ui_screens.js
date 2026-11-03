'use strict';
/**
 * ui_screens.js — the screens of the office console and what each must show.
 *
 * One definition, used by two paths: the repeatable sweep in ui_verify.js and
 * the script the Playwright MCP server runs (which has no access to this file
 * and so is handed a copy of it).
 *
 * A screen is described as data, never as code, so that it can be serialised
 * into the MCP script. The four functions below are the only logic, and they
 * are stringified into that script as well.
 */

/**
 * The screens.
 *
 * measures: what to read out of the page. kinds are visible, children, text,
 * textValue, count, attr, size and hasClass.
 * ready: the conditions that must hold before the screen is read. Each is
 *   { selector, kind, value? } where kind is
 *     children — the element has at least one child, which is how a panel
 *       that the console fills from the API announces that it has content;
 *     text — the element has non-empty text;
 *     text-in — the element's text is one of the given values.
 *   A condition must name content the app actually fills: a selector that
 *   matches static markup is ready before the data arrives, and the screen
 *   is then read too early.
 * checks: what must hold of those measurements. ops are truthy, falsy, eq,
 * neq, gte and in.
 */
/**
 * The office view: the Kantor room.
 *
 * The room is drawn as one inline SVG from the roster, so the checks look
 * for the drawn people and for the absence of the old 3D canvas.
 */
const KANTOR_SCREEN = {
  label: 'Kantor',
  enter: [{ kind: 'view', view: 'office' }],
  // The roster is filled from the engine's vocabulary, and the room is drawn
  // from that roster: both arrive after the module has run.
  ready: [
    { selector: '#agentList', kind: 'children' },
    { selector: '#kantor', kind: 'children' },
    { selector: '#kantorOfficeStatus', kind: 'text' },
  ],
  settle: 800,
  measures: [
    { id: 'viewVisible', kind: 'visible', selector: '#view-office' },
    { id: 'navView', kind: 'attr', selector: '#viewNav .vnav-btn.is-active', attr: 'data-view' },
    { id: 'keyGateVisible', kind: 'visible', selector: '#keygate' },
    { id: 'kantorPresent', kind: 'count', selector: '#scene svg#kantor' },
    { id: 'kantorNodeCount', kind: 'count', selector: '#kantor .agent-node' },
    { id: 'kantorBubbleCount', kind: 'count', selector: '#kantor .speech-bubble' },
    { id: 'canvasCount', kind: 'count', selector: '#scene canvas' },
    { id: 'rosterVisible', kind: 'visible', selector: '#rosterPanel' },
    { id: 'rosterKids', kind: 'children', selector: '#agentList' },
    { id: 'rosterCards', kind: 'count', selector: '#agentList .agent[data-agent-id]' },
    { id: 'siteNameLen', kind: 'text', selector: '#siteName' },
    { id: 'officeStatusLen', kind: 'text', selector: '#kantorOfficeStatus' },
    { id: 'activeTasksLen', kind: 'text', selector: '#kantorActiveTasks' },
    { id: 'activeSprintsLen', kind: 'text', selector: '#kantorActiveSprints' },
    { id: 'activityKids', kind: 'children', selector: '#kantorActivityFeed' },
  ],
  checks: [
    { label: 'the office view is shown', measure: 'viewVisible', op: 'truthy' },
    { label: 'the office view is active', measure: 'navView', op: 'eq', value: 'office' },
    { label: 'the console is authenticated (no key gate)', measure: 'keyGateVisible', op: 'falsy' },
    { label: 'the Kantor room is drawn', measure: 'kantorPresent', op: 'gte', value: 1 },
    { label: 'the agents are drawn', measure: 'kantorNodeCount', op: 'gte', value: 1 },
    { label: 'no 3D canvas remains', measure: 'canvasCount', op: 'eq', value: 0 },
    { label: 'the roster is shown', measure: 'rosterVisible', op: 'truthy' },
    { label: 'the roster is populated', measure: 'rosterKids', op: 'gte', value: 1 },
    { label: 'the roster cards carry agent ids', measure: 'rosterCards', op: 'gte', value: 1 },
    { label: 'the site is named', measure: 'siteNameLen', op: 'gte', value: 1 },
    { label: 'the office status is populated', measure: 'officeStatusLen', op: 'gte', value: 1 },
    { label: 'the active task count is populated', measure: 'activeTasksLen', op: 'gte', value: 1 },
    { label: 'the active sprint count is populated', measure: 'activeSprintsLen', op: 'gte', value: 1 },
    { label: 'the activity panel has content', measure: 'activityKids', op: 'gte', value: 1 },
  ],
};

const SCREENS = {
  dashboard: {
    label: 'Dashboard',
    enter: [{ kind: 'view', view: 'dashboard' }],
    // The capacity panels are filled from /api/agency/capacity and the status
    // line from /api/opencode/live. Both are fetched over the network, so
    // neither arrives instantly.
    ready: [
      { selector: '#capHealth', kind: 'children' },
      { selector: '#capHost', kind: 'children' },
      { selector: '#opencodeStatus', kind: 'text-in', value: ['active + background', 'simulation only', 'offline'] },
    ],
    settle: 800,
    measures: [
      { id: 'viewVisible', kind: 'visible', selector: '#view-dashboard' },
      { id: 'navView', kind: 'attr', selector: '#viewNav .vnav-btn.is-active', attr: 'data-view' },
      { id: 'keyGateVisible', kind: 'visible', selector: '#keygate' },
      { id: 'capHealthKids', kind: 'children', selector: '#capHealth' },
      { id: 'capHealthLen', kind: 'text', selector: '#capHealth' },
      { id: 'capHostKids', kind: 'children', selector: '#capHost' },
      { id: 'statusText', kind: 'textValue', selector: '#opencodeStatus' },
    ],
    checks: [
      { label: 'the dashboard is shown', measure: 'viewVisible', op: 'truthy' },
      { label: 'the dashboard is the active view', measure: 'navView', op: 'eq', value: 'dashboard' },
      { label: 'the console is authenticated (no key gate)', measure: 'keyGateVisible', op: 'falsy' },
      { label: 'the office health panel has content', measure: 'capHealthKids', op: 'gte', value: 1 },
      { label: 'the office health panel has text', measure: 'capHealthLen', op: 'gte', value: 1 },
      { label: 'the host panel has content', measure: 'capHostKids', op: 'gte', value: 1 },
      { label: 'the status line reports a known state', measure: 'statusText', op: 'in',
        value: ['active + background', 'simulation only', 'offline'] },
    ],
  },

  // The office view. `office` is the alias of `kantor`: the old name still
  // works, so every existing --view office invocation stays valid.
  kantor: KANTOR_SCREEN,
  office: KANTOR_SCREEN,

  // The game layer over the office: the same shift game Harbor plays, with
  // this office's board behind it.
  shift: {
    label: 'Harbor Shift',
    enter: [{ kind: 'view', view: 'office' }, { kind: 'deck' }],
    // The objectives are measured from the board, so they only appear once
    // the office has answered.
    ready: [
      { selector: '#shiftObjectives', kind: 'children' },
      { selector: '#deck-objectives', kind: 'children' },
      { selector: '#deck-shift', kind: 'children' },
    ],
    settle: 900,
    measures: [
      { id: 'barVisible', kind: 'visible', selector: '#shiftBar' },
      { id: 'levelText', kind: 'textValue', selector: '#shiftLevel' },
      { id: 'xpText', kind: 'textValue', selector: '#shiftXpText' },
      { id: 'scoreText', kind: 'textValue', selector: '#shiftScore' },
      { id: 'focusPips', kind: 'count', selector: '#shiftFocus i' },
      { id: 'clockText', kind: 'textValue', selector: '#shiftClock' },
      { id: 'objChips', kind: 'count', selector: '#shiftObjectives .obj-chip' },
      { id: 'deckActive', kind: 'hasClass', selector: '#deck-popup', class: 'active' },
      { id: 'deckObjKids', kind: 'children', selector: '#deck-objectives' },
      { id: 'shiftKids', kind: 'children', selector: '#deck-shift' },
      { id: 'shiftButton', kind: 'count', selector: '#deck-shift-btn' },
      { id: 'pulseKids', kind: 'children', selector: '#deck-pulse' },
      { id: 'keyGateVisible', kind: 'visible', selector: '#keygate' },
    ],
    checks: [
      { label: 'the shift HUD is on screen', measure: 'barVisible', op: 'truthy' },
      { label: 'the HUD shows a level', measure: 'levelText', op: 'truthy' },
      { label: 'the HUD shows xp progress', measure: 'xpText', op: 'truthy' },
      { label: 'the HUD shows a score', measure: 'scoreText', op: 'truthy' },
      { label: 'the HUD shows focus', measure: 'focusPips', op: 'gte', value: 1 },
      { label: 'the HUD shows the shift clock', measure: 'clockText', op: 'truthy' },
      { label: 'the objectives are on the HUD', measure: 'objChips', op: 'gte', value: 3 },
      { label: 'the deck is open', measure: 'deckActive', op: 'truthy' },
      { label: 'the deck lists the objectives', measure: 'deckObjKids', op: 'gte', value: 3 },
      { label: 'the deck shows the shift in play', measure: 'shiftKids', op: 'gte', value: 1 },
      { label: 'the shift can be ended or restarted', measure: 'shiftButton', op: 'gte', value: 1 },
      { label: 'the deck shows the board pulse', measure: 'pulseKids', op: 'gte', value: 1 },
      { label: 'the console is authenticated (no key gate)', measure: 'keyGateVisible', op: 'falsy' },
    ],
  },

  menu: {
    label: 'Menu',
    enter: [{ kind: 'view', view: 'dashboard' }, { kind: 'menu' }],
    // Every panel of the menu is filled by one pass of updatePopup().
    ready: [
      { selector: '#popup-feed', kind: 'children' },
      { selector: '#popup-board', kind: 'children' },
      { selector: '#popup-metrics', kind: 'children' },
      { selector: '#popup-workload', kind: 'children' },
      { selector: '#popup-client', kind: 'children' },
    ],
    settle: 800,
    // The menu is a scrollable panel, so the panels the checks read are not
    // all in the first picture.
    captures: [
      { name: 'lower', selector: '#menu-popup', scroll: 'end' },
    ],
    measures: [
      { id: 'popupVisible', kind: 'visible', selector: '#menu-popup' },
      { id: 'popupActive', kind: 'hasClass', selector: '#menu-popup', class: 'active' },
      { id: 'keyGateVisible', kind: 'visible', selector: '#keygate' },
      { id: 'feedKids', kind: 'children', selector: '#popup-feed' },
      { id: 'boardLen', kind: 'text', selector: '#popup-board' },
      { id: 'metricsLen', kind: 'text', selector: '#popup-metrics' },
      { id: 'workloadKids', kind: 'children', selector: '#popup-workload' },
      { id: 'clientLen', kind: 'text', selector: '#popup-client' },
    ],
    checks: [
      { label: 'the menu popup is open', measure: 'popupActive', op: 'truthy' },
      { label: 'the console is authenticated (no key gate)', measure: 'keyGateVisible', op: 'falsy' },
      { label: 'the activity feed has entries', measure: 'feedKids', op: 'gte', value: 1 },
      { label: 'the sprint board has content', measure: 'boardLen', op: 'gte', value: 1 },
      { label: 'the delivery metrics have content', measure: 'metricsLen', op: 'gte', value: 1 },
      { label: 'the workload panel has content', measure: 'workloadKids', op: 'gte', value: 1 },
      { label: 'the client panel has content', measure: 'clientLen', op: 'gte', value: 1 },
    ],
  },
};

/**
 * Whether a screen's readiness conditions hold.
 *
 * Kept as one plain function, and as one plain function that takes its
 * conditions as an argument, so that it can be handed to page.waitForFunction()
 * and also stringified into the script the MCP server runs.
 */
function readyOk(conditions) {
  for (const c of conditions || []) {
    const el = document.querySelector(c.selector);
    if (!el) return false;
    if (c.kind === 'children') {
      if (el.children.length === 0) return false;
    } else if (c.kind === 'text') {
      if (!el.textContent || !el.textContent.trim()) return false;
    } else if (c.kind === 'text-in') {
      const t = (el.textContent || '').trim();
      if (!Array.isArray(c.value) || !c.value.includes(t)) return false;
    } else {
      return false;
    }
  }
  return true;
}

/**
 * Read the measurements of a screen out of the page.
 *
 * Kept as one plain function so that it can be handed to page.evaluate() and
 * also stringified into the script the MCP server runs.
 */
function collect(measures) {
  const vis = (sel) => {
    const el = document.querySelector(sel);
    return !!el && !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  };
  const out = {};
  for (const m of measures) {
    const el = document.querySelector(m.selector);
    switch (m.kind) {
      case 'visible': out[m.id] = vis(m.selector); break;
      case 'children': out[m.id] = el ? el.children.length : -1; break;
      case 'text': out[m.id] = el ? (el.textContent || '').trim().length : 0; break;
      case 'textValue': out[m.id] = el ? (el.textContent || '').trim() : ''; break;
      case 'count': out[m.id] = document.querySelectorAll(m.selector).length; break;
      case 'attr': out[m.id] = el ? (el.getAttribute(m.attr) || '') : ''; break;
      case 'size': out[m.id] = el ? `${el.width}x${el.height}` : ''; break;
      case 'hasClass': out[m.id] = !!el && el.classList.contains(m.class); break;
      default: out[m.id] = null;
    }
  }
  return out;
}

/**
 * Scroll a panel to the place a picture should show.
 *
 * The menu is a scrollable panel: one picture cannot show the whole of it,
 * and the checks read panels that the first picture has scrolled past.
 */
function scrollTo(cap) {
  const el = document.querySelector(cap.selector);
  if (!el) return;
  if (cap.scroll === 'end') el.scrollTop = el.scrollHeight;
  else if (cap.scroll === 'start') el.scrollTop = 0;
}

/**
 * Put the console into the state a screen is read in.
 *
 * The console's module is deferred and loads its vocabulary before it wires
 * the views up, so a click can arrive before the console is ready to react to
 * it. Waiting for the console's ready flag keeps that race out of the check.
 */
async function enter(step) {
  if (step.kind === 'view') {
    await new Promise((resolve) => {
      const started = Date.now();
      const check = () => {
        if (window.consoleReady || Date.now() - started > 10000) resolve();
        else setTimeout(check, 50);
      };
      check();
    });
    const btn = document.querySelector(`#viewNav .vnav-btn[data-view="${step.view}"]`);
    if (btn) btn.click();
  } else if (step.kind === 'menu') {
    if (typeof window.toggleMenu === 'function') window.toggleMenu();
  } else if (step.kind === 'deck') {
    if (typeof window.shiftToggleDeck === 'function') window.shiftToggleDeck(true);
  }
}

/** Whether one check holds of the measurements. */
function judge(check, probe) {
  const v = probe[check.measure];
  switch (check.op || 'truthy') {
    case 'truthy': return Boolean(v);
    case 'falsy': return !v;
    case 'gte': return Number(v) >= Number(check.value);
    case 'eq': return v === check.value;
    case 'neq': return v !== check.value;
    case 'in': return Array.isArray(check.value) && check.value.includes(v);
    default: return false;
  }
}

/**
 * Whether the console has published its hooks.
 *
 * The shift layer is installed by its own module: a screen that measures the
 * deck before the layer is there measures a deck that does not exist yet.
 */
function appReady() {
  return typeof window.shiftSnapshot === 'function';
}

module.exports = { SCREENS, appReady, readyOk, collect, enter, judge, scrollTo };
