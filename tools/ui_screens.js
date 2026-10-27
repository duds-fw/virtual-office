'use strict';
/**
 * ui_screens.js — the screens of the office console and what each must show.
 *
 * One definition, used by two paths: the repeatable sweep in ui_verify.js and
 * the script the Playwright MCP server runs (which has no access to this file
 * and so is handed a copy of it).
 *
 * A screen is described as data, never as code, so that it can be serialised
 * into the MCP script. The three functions below are the only logic, and they
 * are stringified into that script as well.
 */

/**
 * The screens.
 *
 * measures: what to read out of the page. kinds are visible, children, text,
 * count, attr, size and hasClass.
 * ready: a selector that must have children before the screen is read. The
 * console fills its panels from the API, so a screen is read when its content
 * has arrived rather than after a fixed pause.
 * checks: what must hold of those measurements. ops are truthy, falsy, eq,
 * neq and gte.
 */
const SCREENS = {
  dashboard: {
    label: 'Dashboard',
    enter: [{ kind: 'view', view: 'dashboard' }],
    ready: '#capGrid',
    settle: 800,
    measures: [
      { id: 'viewVisible', kind: 'visible', selector: '#view-dashboard' },
      { id: 'navView', kind: 'attr', selector: '#viewNav .vnav-btn.is-active', attr: 'data-view' },
      { id: 'keyGateVisible', kind: 'visible', selector: '#keygate' },
      { id: 'capGridKids', kind: 'children', selector: '#capGrid' },
      { id: 'capHealthLen', kind: 'text', selector: '#capHealth' },
      { id: 'statusLen', kind: 'text', selector: '#opencodeStatus' },
    ],
    checks: [
      { label: 'the dashboard is shown', measure: 'viewVisible', op: 'truthy' },
      { label: 'the dashboard is the active view', measure: 'navView', op: 'eq', value: 'dashboard' },
      { label: 'the console is authenticated (no key gate)', measure: 'keyGateVisible', op: 'falsy' },
      { label: 'the capacity grid has content', measure: 'capGridKids', op: 'gte', value: 1 },
      { label: 'the office health panel has content', measure: 'capHealthLen', op: 'gte', value: 1 },
      { label: 'the status line has content', measure: 'statusLen', op: 'gte', value: 1 },
    ],
  },

  office: {
    label: 'Office',
    enter: [{ kind: 'view', view: 'office' }],
    ready: '#agentList',
    settle: 1500,
    measures: [
      { id: 'viewVisible', kind: 'visible', selector: '#view-office' },
      { id: 'keyGateVisible', kind: 'visible', selector: '#keygate' },
      { id: 'sceneCanvas', kind: 'count', selector: '#scene canvas' },
      { id: 'canvasSize', kind: 'size', selector: '#scene canvas' },
      { id: 'rosterVisible', kind: 'visible', selector: '#rosterPanel' },
      { id: 'rosterKids', kind: 'children', selector: '#agentList' },
      { id: 'siteNameLen', kind: 'text', selector: '#siteName' },
    ],
    checks: [
      { label: 'the office view is shown', measure: 'viewVisible', op: 'truthy' },
      { label: 'the console is authenticated (no key gate)', measure: 'keyGateVisible', op: 'falsy' },
      { label: 'the 3D scene has a canvas', measure: 'sceneCanvas', op: 'gte', value: 1 },
      { label: 'the canvas has a real size', measure: 'canvasSize', op: 'neq', value: '0x0' },
      { label: 'the roster is shown', measure: 'rosterVisible', op: 'truthy' },
      { label: 'the roster is populated', measure: 'rosterKids', op: 'gte', value: 1 },
      { label: 'the site is named', measure: 'siteNameLen', op: 'gte', value: 1 },
    ],
  },

  menu: {
    label: 'Menu',
    enter: [{ kind: 'view', view: 'dashboard' }, { kind: 'menu' }],
    ready: '#popup-feed',
    settle: 800,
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
      case 'count': out[m.id] = document.querySelectorAll(m.selector).length; break;
      case 'attr': out[m.id] = el ? (el.getAttribute(m.attr) || '') : ''; break;
      case 'size': out[m.id] = el ? `${el.width}x${el.height}` : ''; break;
      case 'hasClass': out[m.id] = !!el && el.classList.contains(m.class); break;
      default: out[m.id] = null;
    }
  }
  return out;
}

/** Put the console into the state a screen is read in. */
function enter(step) {
  if (step.kind === 'view') {
    const btn = document.querySelector(`#viewNav .vnav-btn[data-view="${step.view}"]`);
    if (btn) btn.click();
  } else if (step.kind === 'menu') {
    if (typeof window.toggleMenu === 'function') window.toggleMenu();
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
    default: return false;
  }
}

module.exports = { SCREENS, collect, enter, judge };
