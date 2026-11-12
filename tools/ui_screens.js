'use strict';
/**
 * ui_screens.js — the screens of FOUNDRY and what each must show.
 *
 * One definition, used by two paths: the repeatable sweep in ui_verify.js and
 * the script the Playwright MCP server runs (which has no access to this file
 * and so is handed a copy of it).
 *
 * A screen is described as data, never as code, so that it can be serialised
 * into the MCP script. The functions below are the only logic, and they are
 * stringified into that script as well.
 *
 * The product is a router: every screen is a hash route, and the screens are
 * read in one page per pass. The `enter` steps are therefore repeatable —
 * they set the route, not a one-shot gesture — and no check may depend on
 * the viewport, because the same screen is read on a desktop and on a phone.
 */

/**
 * The screens.
 *
 * measures: what to read out of the page. kinds are visible, children, text,
 * textValue, count, attr, size, hasClass and js.
 * ready: the conditions that must hold before the screen is read. Each is
 *   { selector, kind, value? } where kind is
 *     count — the selector matches at least `value` elements;
 *     children — the element has at least one child;
 *     text — the element has non-empty text;
 *     text-in — the element's text is one of the given values;
 *     visible — the element is on screen;
 *     js — the expression is truthy.
 *   A condition must name content the app actually fills: a selector that
 *   matches static markup is ready before the data arrives, and the screen
 *   is then read too early.
 * checks: what must hold of those measurements. ops are truthy, falsy, eq,
 * neq, gte, lte and in.
 */
const SCREENS = {
  home: {
    label: 'Command Center',
    enter: [{ kind: 'route', route: 'home' }],
    ready: [
      { selector: '#fdContent [data-project]', kind: 'count', value: 1 },
      { selector: '#fdContent .fd-orb', kind: 'js', expr: 'Array.from(document.querySelectorAll("#fdContent .fd-orb")).filter(function (e) { return e.getClientRects().length; }).length' },
    ],
    settle: 600,
    measures: [
      { id: 'title', kind: 'textValue', selector: '#fdContent .fd-page-head h1' },
      { id: 'orbVisible', kind: 'js', expr: 'Array.from(document.querySelectorAll("#fdContent .fd-orb")).filter(function (e) { return e.getClientRects().length; }).length' },
      { id: 'projects', kind: 'count', selector: '#fdContent [data-project]' },
      { id: 'panels', kind: 'count', selector: '#fdContent .fd-panel' },
      { id: 'banners', kind: 'count', selector: '#fdContent .fd-banner' },
      { id: 'live', kind: 'js', expr: 'window.officeStatus && window.officeStatus().live' },
      { id: 'connected', kind: 'js', expr: 'window.officeStatus && window.officeStatus().connected' },
      { id: 'simulated', kind: 'js', expr: 'window.officeStatus && window.officeStatus().simulated' },
      { id: 'offices', kind: 'js', expr: 'window.officeStatus && window.officeStatus().offices' },
      { id: 'agents', kind: 'js', expr: 'window.officeStatus && window.officeStatus().agents' },
    ],
    checks: [
      { label: 'the command centre is the screen', measure: 'title', op: 'eq', value: 'Command Center' },
      { label: 'the office core is drawn', measure: 'orbVisible', op: 'truthy' },
      { label: 'the board is on the screen', measure: 'projects', op: 'gte', value: 1 },
      { label: 'the screen has panels', measure: 'panels', op: 'gte', value: 1 },
      { label: 'the office is not offline', measure: 'banners', op: 'eq', value: 0 },
      { label: 'the screen reads the live office', measure: 'live', op: 'truthy' },
      { label: 'the office is connected', measure: 'connected', op: 'truthy' },
      { label: 'the screen is not a simulation', measure: 'simulated', op: 'falsy' },
      { label: 'the virtual offices are counted', measure: 'offices', op: 'gte', value: 1 },
      { label: 'the workforce is counted', measure: 'agents', op: 'gte', value: 1 },
    ],
  },

  projects: {
    label: 'Projects',
    enter: [{ kind: 'route', route: 'projects' }],
    ready: [{ selector: '#fdContent [data-project]', kind: 'count', value: 1 }],
    settle: 600,
    measures: [
      { id: 'title', kind: 'textValue', selector: '#fdContent .fd-page-head h1' },
      { id: 'rows', kind: 'count', selector: '#fdContent [data-project]' },
      { id: 'chips', kind: 'count', selector: '#fdContent .fd-chip' },
      { id: 'names', kind: 'text', selector: '#fdContent .fd-project-name' },
    ],
    checks: [
      { label: 'the projects screen is the screen', measure: 'title', op: 'eq', value: 'Projects' },
      { label: 'the board is listed', measure: 'rows', op: 'gte', value: 1 },
      { label: 'the filters are there', measure: 'chips', op: 'gte', value: 3 },
      { label: 'the projects are named', measure: 'names', op: 'gte', value: 1 },
    ],
  },

  project: {
    label: 'Project detail',
    enter: [
      { kind: 'route', route: 'projects' },
      { kind: 'project' },
    ],
    ready: [{ selector: '#fdContent .fd-hex', kind: 'count', value: 6 }],
    settle: 700,
    measures: [
      { id: 'title', kind: 'text', selector: '#fdContent .fd-page-head h1' },
      { id: 'tabs', kind: 'count', selector: '#fdContent .fd-tab' },
      { id: 'hexes', kind: 'count', selector: '#fdContent .fd-hex' },
      { id: 'tiles', kind: 'count', selector: '#fdContent .fd-tile' },
      { id: 'brief', kind: 'text', selector: '#fdContent .fd-kv' },
      { id: 'criteria', kind: 'count', selector: '#fdContent .fd-pillbadge' },
    ],
    checks: [
      { label: 'the page names the project', measure: 'title', op: 'gte', value: 5 },
      { label: 'the project has its tabs', measure: 'tabs', op: 'gte', value: 4 },
      { label: 'the lifecycle has its six stages', measure: 'hexes', op: 'eq', value: 6 },
      { label: 'the project has its facts', measure: 'tiles', op: 'gte', value: 3 },
      { label: 'the brief is filled', measure: 'brief', op: 'gte', value: 20 },
      { label: 'the acceptance criteria are on the screen', measure: 'criteria', op: 'gte', value: 1 },
    ],
  },

  agents: {
    label: 'Agents',
    enter: [{ kind: 'route', route: 'agents' }],
    ready: [{ selector: '#fdContent [data-agent]', kind: 'count', value: 1 }],
    settle: 600,
    measures: [
      { id: 'title', kind: 'textValue', selector: '#fdContent .fd-page-head h1' },
      { id: 'agents', kind: 'count', selector: '#fdContent [data-agent]' },
      { id: 'chips', kind: 'count', selector: '#fdContent .fd-chip' },
      { id: 'names', kind: 'text', selector: '#fdContent .fd-agent-name' },
    ],
    checks: [
      { label: 'the agents screen is the screen', measure: 'title', op: 'eq', value: 'Agents' },
      { label: 'the roster is listed', measure: 'agents', op: 'gte', value: 1 },
      { label: 'the roster can be filtered', measure: 'chips', op: 'gte', value: 2 },
      { label: 'the agents are named', measure: 'names', op: 'gte', value: 1 },
    ],
  },

  offices: {
    label: 'Virtual Offices',
    enter: [{ kind: 'route', route: 'offices' }],
    ready: [{ selector: '#fdContent .fd-office-node', kind: 'count', value: 1 }],
    settle: 600,
    measures: [
      { id: 'title', kind: 'textValue', selector: '#fdContent .fd-page-head h1' },
      { id: 'nodes', kind: 'count', selector: '#fdContent .fd-office-node' },
      { id: 'collab', kind: 'count', selector: '#fdContent .fd-collab' },
    ],
    checks: [
      { label: 'the offices screen is the screen', measure: 'title', op: 'eq', value: 'Virtual Offices' },
      { label: 'the network is drawn', measure: 'nodes', op: 'gte', value: 1 },
      { label: 'the collaboration is listed', measure: 'collab', op: 'gte', value: 1 },
    ],
  },

  organization: {
    label: 'Organization',
    enter: [{ kind: 'route', route: 'organization' }],
    ready: [{ selector: '#fdContent .fd-wl-row', kind: 'count', value: 1 }],
    settle: 600,
    measures: [
      { id: 'title', kind: 'textValue', selector: '#fdContent .fd-page-head h1' },
      { id: 'workload', kind: 'count', selector: '#fdContent .fd-wl-row' },
      { id: 'board', kind: 'count', selector: '#fdContent .fd-board-row' },
      { id: 'boardPanel', kind: 'count', selector: '#fdContent section[aria-labelledby="fdBoardTitle"]' },
      { id: 'rows', kind: 'count', selector: '#fdContent .fd-row' },
      { id: 'composer', kind: 'count', selector: '#fdContent textarea' },
      { id: 'escPanel', kind: 'count', selector: '#fdContent .fd-escalations' },
      { id: 'escRows', kind: 'count', selector: '#fdContent .fd-esc-row' },
      { id: 'escLevels', kind: 'count', selector: '#fdContent .fd-esc-level' },
      { id: 'escOwners', kind: 'count', selector: '#fdContent .fd-esc-owner' },
      { id: 'escAges', kind: 'count', selector: '#fdContent .fd-esc-age' },
      { id: 'escResolvedHead', kind: 'textValue', selector: '#fdContent .fd-esc-resolved-head' },
      { id: 'escResolvedRows', kind: 'count', selector: '#fdContent .fd-esc-resolved-row' },
      { id: 'boardCount', kind: 'js', expr: "(function(){var p=document.querySelector('#fdContent section[aria-labelledby=\"fdBoardTitle\"]');var b=p&&p.querySelector('.fd-panel-head .fd-count');if(!b)return false;var n=document.querySelectorAll('#fdContent .fd-board-row').length;return String(b.textContent).trim()===String(n);})()" },
      { id: 'escInvariants', kind: 'js', expr: "(function(){var b=document.querySelector('#fdContent .fd-escalations .fd-count');var r=Array.from(document.querySelectorAll('#fdContent .fd-esc-row'));if(!b||String(b.textContent).trim()!==String(r.length))return false;for(var i=0;i<r.length;i++){var x=r[i];if(!x.querySelector('.fd-esc-level')||!x.querySelector('.fd-esc-owner')||!x.querySelector('.fd-esc-age'))return false;var l=x.querySelector('.fd-esc-level');if(!l.classList.contains('tone-cyan')&&!l.classList.contains('tone-amber')&&!l.classList.contains('tone-danger'))return false;}var h=document.querySelector('#fdContent .fd-esc-resolved-head');if(!h)return false;var n=document.querySelectorAll('#fdContent .fd-esc-resolved-row').length;var m=String(h.textContent).trim().match(/^Resolved \\((\\d+)\\)$/);if(!m||Number(m[1])!==n)return false;return true;})()" },
    ],
    checks: [
      { label: 'the organization screen is the screen', measure: 'title', op: 'eq', value: 'Organization' },
      { label: 'the workload is shown', measure: 'workload', op: 'gte', value: 1 },
      { label: 'the office board is on the screen', measure: 'boardPanel', op: 'gte', value: 1 },
      { label: 'the board count badge matches the board rows', measure: 'boardCount', op: 'truthy' },
      { label: 'the leadership and the escalations are listed', measure: 'rows', op: 'gte', value: 1 },
      { label: 'the orchestrator can be given a goal', measure: 'composer', op: 'gte', value: 1 },
      { label: 'the escalations panel is on the screen', measure: 'escPanel', op: 'gte', value: 1 },
      { label: 'the escalation rows carry a level, an owner and an age', measure: 'escInvariants', op: 'truthy' },
      { label: 'the resolved escalations are counted', measure: 'escResolvedHead', op: 'truthy' },
    ],
  },

  analytics: {
    label: 'Analytics',
    enter: [{ kind: 'route', route: 'analytics' }],
    ready: [{ selector: '#fdContent .fd-tile', kind: 'count', value: 1 }],
    settle: 600,
    measures: [
      { id: 'title', kind: 'textValue', selector: '#fdContent .fd-page-head h1' },
      { id: 'tiles', kind: 'count', selector: '#fdContent .fd-tile' },
      { id: 'chart', kind: 'count', selector: '#fdContent .fd-chart' },
      { id: 'facts', kind: 'count', selector: '#fdContent .fd-kv' },
    ],
    checks: [
      { label: 'the analytics screen is the screen', measure: 'title', op: 'eq', value: 'Analytics' },
      { label: 'the figures are on the screen', measure: 'tiles', op: 'gte', value: 1 },
      { label: 'the trend is drawn', measure: 'chart', op: 'gte', value: 1 },
      { label: 'the delivery facts are listed', measure: 'facts', op: 'gte', value: 1 },
    ],
  },

  execution: {
    label: 'Execution',
    enter: [{ kind: 'route', route: 'execution' }],
    ready: [{ selector: '#fdContent .fd-row', kind: 'count', value: 1 }],
    settle: 600,
    measures: [
      { id: 'title', kind: 'textValue', selector: '#fdContent .fd-page-head h1' },
      { id: 'orbVisible', kind: 'js', expr: 'Array.from(document.querySelectorAll("#fdContent .fd-orb")).filter(function (e) { return e.getClientRects().length; }).length' },
      { id: 'phases', kind: 'count', selector: '#fdContent .fd-row' },
    ],
    checks: [
      { label: 'the execution screen is the screen', measure: 'title', op: 'eq', value: 'Execution' },
      { label: 'the office core is drawn', measure: 'orbVisible', op: 'truthy' },
      { label: 'the phases are listed', measure: 'phases', op: 'gte', value: 5 },
    ],
  },

  activity: {
    label: 'Activity Log',
    enter: [{ kind: 'route', route: 'activity' }],
    ready: [{ selector: '#fdContent .fd-activity', kind: 'count', value: 1 }],
    settle: 600,
    measures: [
      { id: 'title', kind: 'textValue', selector: '#fdContent .fd-page-head h1' },
      { id: 'entries', kind: 'count', selector: '#fdContent .fd-activity' },
      { id: 'texts', kind: 'text', selector: '#fdContent .fd-activity-text' },
    ],
    checks: [
      { label: 'the activity log is the screen', measure: 'title', op: 'eq', value: 'Activity Log' },
      { label: 'the journal is listed', measure: 'entries', op: 'gte', value: 1 },
      { label: 'the journal lines carry text', measure: 'texts', op: 'gte', value: 1 },
    ],
  },

  settings: {
    label: 'Settings',
    enter: [{ kind: 'route', route: 'settings' }],
    ready: [{ selector: '#fdContent .fd-switch', kind: 'count', value: 1 }],
    settle: 600,
    measures: [
      { id: 'title', kind: 'textValue', selector: '#fdContent .fd-page-head h1' },
      { id: 'switches', kind: 'count', selector: '#fdContent .fd-switch' },
      { id: 'toggles', kind: 'count', selector: '#fdContent [data-toggle]' },
      { id: 'facts', kind: 'count', selector: '#fdContent .fd-kv' },
      { id: 'simulationOn', kind: 'js', expr: '!!(document.querySelector(\'[data-toggle="simulation"]\') || {}).classList && document.querySelector(\'[data-toggle="simulation"]\').classList.contains("is-on")' },
    ],
    checks: [
      { label: 'the settings screen is the screen', measure: 'title', op: 'eq', value: 'Settings' },
      { label: 'the settings are listed', measure: 'switches', op: 'gte', value: 1 },
      { label: 'the modes can be switched', measure: 'toggles', op: 'gte', value: 1 },
      { label: 'the office is described', measure: 'facts', op: 'gte', value: 1 },
      { label: 'the sweep reads the live office, not a drill', measure: 'simulationOn', op: 'falsy' },
    ],
  },

  integrations: {
    label: 'Integrations',
    enter: [{ kind: 'route', route: 'integrations' }],
    ready: [
      { selector: '#fdContent .fd-row', kind: 'count', value: 1 },
      // The model hierarchy is filled from the capacity read model, so the
      // screen is not ready until that panel actually holds a model.
      { selector: '#fdContent', kind: 'js', expr: 'Array.from(document.querySelectorAll("#fdContent .fd-panel")).filter(function (p) { return /Model hierarchy/i.test((p.querySelector("h2") || {}).textContent || ""); }).reduce(function (n, p) { return n + p.querySelectorAll(".fd-row").length; }, 0)' },
    ],
    settle: 600,
    measures: [
      { id: 'title', kind: 'textValue', selector: '#fdContent .fd-page-head h1' },
      { id: 'rows', kind: 'count', selector: '#fdContent .fd-row' },
      { id: 'facts', kind: 'count', selector: '#fdContent .fd-kv' },
      { id: 'modelRows', kind: 'js', expr: 'Array.from(document.querySelectorAll("#fdContent .fd-panel")).filter(function (p) { return /Model hierarchy/i.test((p.querySelector("h2") || {}).textContent || ""); }).reduce(function (n, p) { return n + p.querySelectorAll(".fd-row").length; }, 0)' },
      { id: 'kiroRows', kind: 'js', expr: 'Array.from(document.querySelectorAll("#fdContent .fd-panel")).filter(function (p) { return /Model hierarchy/i.test((p.querySelector("h2") || {}).textContent || ""); }).reduce(function (n, p) { return n + Array.from(p.querySelectorAll(".fd-row-title")).filter(function (t) { return /kiro/i.test(t.textContent || ""); }).length; }, 0)' },
      { id: 'freeRows', kind: 'js', expr: 'Array.from(document.querySelectorAll("#fdContent .fd-panel")).filter(function (p) { return /Model hierarchy/i.test((p.querySelector("h2") || {}).textContent || ""); }).reduce(function (n, p) { return n + Array.from(p.querySelectorAll(".fd-row-sub")).filter(function (s) { return /^free tier/i.test((s.textContent || "").trim()); }).length; }, 0)' },
    ],
    checks: [
      { label: 'the integrations screen is the screen', measure: 'title', op: 'eq', value: 'Integrations' },
      { label: 'the models and the channel are listed', measure: 'rows', op: 'gte', value: 1 },
      { label: 'the budget is stated', measure: 'facts', op: 'gte', value: 1 },
      { label: 'the model hierarchy lists the models the office can serve', measure: 'modelRows', op: 'gte', value: 1 },
      { label: 'the removed free route is not offered', measure: 'kiroRows', op: 'eq', value: 0 },
      { label: 'the free tier is still offered', measure: 'freeRows', op: 'gte', value: 1 },
    ],
  },

  more: {
    label: 'More',
    enter: [{ kind: 'route', route: 'more' }],
    ready: [{ selector: '#fdContent .fd-menu-item', kind: 'count', value: 1 }],
    settle: 600,
    measures: [
      { id: 'title', kind: 'textValue', selector: '#fdContent .fd-page-head h1' },
      { id: 'items', kind: 'count', selector: '#fdContent .fd-menu-item' },
    ],
    checks: [
      { label: 'the more screen is the screen', measure: 'title', op: 'eq', value: 'FOUNDRY' },
      { label: 'the product menu is listed', measure: 'items', op: 'gte', value: 3 },
    ],
  },
};

/**
 * Is the console up?
 *
 * The app is a module: it finishes loading after the page is on screen, and
 * it publishes its hooks only when it has. A step that calls one of those
 * hooks too early finds nothing, and the screen is then read in the wrong
 * state. So the sweep waits for the app before it puts it into a state.
 */
function appReady() {
  return typeof window.officeStatus === 'function';
}

/** Whether the conditions that must hold before a screen is read do hold. */
function readyOk(conditions) {
  for (const c of conditions || []) {
    const el = document.querySelector(c.selector);
    if (c.kind === 'count') {
      if (document.querySelectorAll(c.selector).length < Number(c.value)) return false;
    } else if (c.kind === 'children') {
      if (!el || el.children.length === 0) return false;
    } else if (c.kind === 'text') {
      if (!el || !el.textContent || !el.textContent.trim()) return false;
    } else if (c.kind === 'text-in') {
      const t = el ? (el.textContent || '').trim() : '';
      if (!Array.isArray(c.value) || !c.value.includes(t)) return false;
    } else if (c.kind === 'visible') {
      if (!el || !el.getClientRects().length) return false;
    } else if (c.kind === 'js') {
      let v = null;
      try { v = (0, eval)(c.expr); } catch (e) { v = null; }
      if (!v) return false;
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
      case 'js': {
        // A value the app publishes about itself, read in the page.
        try {
          out[m.id] = (0, eval)(m.expr);
        } catch (e) {
          out[m.id] = null;
        }
        break;
      }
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
 * Put the app into the state a screen is read in.
 *
 * Every step is repeatable, because the screens are read in one page: a step
 * that opened a drawer would leave it open for the next screen.
 */
function enter(step) {
  if (step.kind === 'route') {
    location.hash = `#/${step.route}`;
  } else if (step.kind === 'project') {
    const el = document.querySelector('#fdContent [data-project]');
    if (el) el.click();
  } else if (step.kind === 'filter') {
    const el = document.querySelector(`#fdContent [data-filter="${step.filter}"][data-value="${step.value}"]`);
    if (el) el.click();
  } else if (step.kind === 'tab') {
    const el = document.querySelector(`#fdContent [data-tab="${step.tab}"]`);
    if (el) el.click();
  } else if (step.kind === 'toggle') {
    const el = document.querySelector(`#fdContent [data-toggle="${step.toggle}"]`);
    // Only switch it on when it is off: the step has to be repeatable.
    if (el && !el.classList.contains('is-on')) el.click();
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
    case 'lte': return Number(v) <= Number(check.value);
    default: return false;
  }
}

module.exports = { SCREENS, appReady, readyOk, collect, enter, judge, scrollTo };
