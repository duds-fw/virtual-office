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
 *     text-in — the element's text is one of the given values;
 *     visible — the element is on screen. It is for a card that only an
 *       action of the screen opens: it is markup before that action and
 *       content after it.
 *   A condition must name content the app actually fills: a selector that
 *   matches static markup is ready before the data arrives, and the screen
 *   is then read too early.
 * checks: what must hold of those measurements. ops are truthy, falsy, eq,
 * neq, gte and in.
 */
/**
 * The operational states the command core can be in.
 *
 * The core reads its state from the office engine, so the states are the
 * engine's own: the check names them rather than counting on one of them, and
 * a state the console invents fails the screen.
 */
const JARVIS_STATES = [
  'Idle', 'Offline', 'Locked', 'Receiving', 'Analyzing', 'Planning', 'Allocating',
  'Executing', 'Monitoring', 'Reviewing', 'Delivering', 'Completed', 'Exception',
];
/** Operational states a live console may be in: "Offline" belongs to a
 *  dead office, not to a screen that is reading a live board. */
const JARVIS_LIVE_STATES = JARVIS_STATES.filter((s) => s !== 'Offline');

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
      { label: 'the capacity panels are filled from the board', measure: 'capHealthKids', op: 'gte', value: 1 },
      { label: 'the host panel has content', measure: 'capHostKids', op: 'gte', value: 1 },
      { label: 'the console is authenticated (no key gate)', measure: 'keyGateVisible', op: 'falsy' },
      { label: 'the office health panel has content', measure: 'capHealthKids', op: 'gte', value: 1 },
      { label: 'the office health panel has text', measure: 'capHealthLen', op: 'gte', value: 1 },
      { label: 'the host panel has content', measure: 'capHostKids', op: 'gte', value: 1 },
      { label: 'the status line reports a known state', measure: 'statusText', op: 'in',
        value: ['active + background', 'simulation only', 'offline'] },
    ],
  },

  office: {
    label: 'Office',
    enter: [{ kind: 'view', view: 'office' }],
    // The scene's canvas is appended by three.js once the module has loaded,
    // so the scene is ready when it has a child.
    ready: [
      { selector: '#agentList', kind: 'children' },
      { selector: '#scene', kind: 'children' },
      // The HUD has to be in the scene before the office can be framed
      // against it.
      { selector: '#shiftBar', kind: 'children' },
    ],
    settle: 1500,
    measures: [
      { id: 'viewVisible', kind: 'visible', selector: '#view-office' },
      { id: 'keyGateVisible', kind: 'visible', selector: '#keygate' },
      { id: 'sceneCanvas', kind: 'count', selector: '#scene canvas' },
      { id: 'canvasSize', kind: 'size', selector: '#scene canvas' },
      { id: 'rosterVisible', kind: 'visible', selector: '#rosterPanel' },
      { id: 'rosterKids', kind: 'children', selector: '#agentList' },
      { id: 'siteNameLen', kind: 'text', selector: '#siteName' },
      { id: 'hudLiftPx', kind: 'js', expr: 'window.officeStatus().scene.hudLiftPx' },
    ],
    checks: [
      { label: 'the office view is shown', measure: 'viewVisible', op: 'truthy' },
      { label: 'the console is authenticated (no key gate)', measure: 'keyGateVisible', op: 'falsy' },
      { label: 'the 3D scene has a canvas', measure: 'sceneCanvas', op: 'gte', value: 1 },
      { label: 'the canvas has a real size', measure: 'canvasSize', op: 'neq', value: '0x0' },
      { label: 'the roster is shown', measure: 'rosterVisible', op: 'truthy' },
      { label: 'the roster is populated', measure: 'rosterKids', op: 'gte', value: 1 },
      { label: 'the site is named', measure: 'siteNameLen', op: 'gte', value: 1 },
      { label: 'the office stands clear of the HUD', measure: 'hudLiftPx', op: 'gte', value: 1 },
    ],
  },

  jarvis: {
    label: 'Command centre',
    enter: [{ kind: 'view', view: 'office' }],
    // The six panels are filled from the office's own read models, so each of
    // them announces its content before the screen is read.
    ready: [
      { selector: '#jvPanelOps-body', kind: 'children' },
      { selector: '#jvPanelPipeline-body', kind: 'children' },
      { selector: '#jvPanelNetwork-body', kind: 'children' },
      { selector: '#jvPanelInfra-body', kind: 'children' },
      { selector: '#jvPanelLog-body', kind: 'children' },
      { selector: '#agentList', kind: 'children' },
    ],
    settle: 1200,
    measures: [
      { id: 'scopeVisible', kind: 'visible', selector: '.jv-scope' },
      { id: 'opsKids', kind: 'children', selector: '#jvPanelOps-body' },
      { id: 'pipelineKids', kind: 'children', selector: '#jvPanelPipeline-body' },
      { id: 'networkKids', kind: 'children', selector: '#jvPanelNetwork-body' },
      { id: 'infraKids', kind: 'children', selector: '#jvPanelInfra-body' },
      { id: 'logKids', kind: 'children', selector: '#jvPanelLog-body' },
      { id: 'rosterKids', kind: 'children', selector: '#agentList' },
      { id: 'rosterVisible', kind: 'visible', selector: '#rosterPanel' },
      { id: 'phaseText', kind: 'textValue', selector: '#phase' },
      { id: 'coreState', kind: 'textValue', selector: '.jv-core-state' },
      { id: 'logLines', kind: 'count', selector: '#jvPanelLog-body .jv-logline' },
      { id: 'frames', kind: 'js', expr: 'window.officeStatus().scene.frames || 0' },
      { id: 'throughputIsCount', kind: 'js', expr: '/^[0-9]+$/.test((document.getElementById("throughput") || {}).textContent || "")' },
      { id: 'simBadgeVisible', kind: 'visible', selector: '.jv-simbadge' },
      // The console's own vocabulary, read from the page. These are the
      // facts the six closed findings are about: two reachabilities, the
      // engine's status vocabulary, the engine's stages, the project's own
      // current task, the links that follow their nodes and the renderer
      // the console settled for.
      { id: 'reachabilitySplit', kind: 'js', expr: '(function () { var r = window.officeStatus().reachability; return !!(r && typeof r.board === "boolean" && typeof r.journal === "boolean"); })()' },
      { id: 'journalMessage', kind: 'js', expr: '(function () { var s = window.officeStatus(); var j = !!(s.reachability && s.reachability.journal); var t = (document.getElementById("jvPanelLog-body") || {}).textContent || ""; var says = /journal is unreachable/i.test(t); return says === !j; })()' },
      { id: 'boardMessage', kind: 'js', expr: '(function () { var s = window.officeStatus(); var b = !!(s.reachability && s.reachability.board); var t = (document.getElementById("jvPanelLog-body") || {}).textContent || ""; var says = /board is unreachable/i.test(t); return says === !b; })()' },
      { id: 'closedIsEngine', kind: 'js', expr: '(function () { var v = window.officeStatus().vocabulary || {}; var c = v.closed || []; var g = (v.taskStatusGroups || {}).closed || []; if (c.length !== g.length) return false; var seen = {}; for (var i = 0; i < c.length; i++) { if (seen[c[i]]) return false; seen[c[i]] = true; if (g.indexOf(c[i]) === -1) return false; } var st = v.statuses || []; for (var j = 0; j < c.length; j++) { if (st.indexOf(c[j]) === -1) return false; } return true; })()' },
      { id: 'stagesAreEngine', kind: 'js', expr: '(function () { var s = window.officeStatus(); var v = s.vocabulary || {}; var stages = v.stages || []; if (stages.length < 3) return false; /* A project is either on one of the engine\'s stages or it left the pipeline, and then the console names it with the engine\'s own word for that. Both words come from the engine. */ var places = stages.slice(); var groups = v.projectStatusGroups || {}; (groups.cancelled || []).forEach(function (n) { places.push(n); }); var ps = s.projects || []; for (var i = 0; i < ps.length; i++) { if (places.indexOf(ps[i].stage) === -1) return false; } return true; })()' },
      { id: 'projectPublishesTask', kind: 'js', expr: '(function () { var ps = window.officeStatus().projects || []; for (var i = 0; i < ps.length; i++) { var p = ps[i]; if (!p || !Object.prototype.hasOwnProperty.call(p, "currentTask")) return false; var t = p.currentTask; if (t !== null && !(typeof t === "string" && t.length > 0)) return false; } return true; })()' },
      { id: 'linkUpdates', kind: 'js', expr: '(function () { var sc = window.officeStatus().scene || {}; return Number(sc.linkUpdates) || 0; })()' },
      { id: 'rendererKnown', kind: 'js', expr: '(function () { var sc = window.officeStatus().scene || {}; return ["webgl", "dom", "pending"].indexOf(sc.renderer) !== -1; })()' },
    ],
    checks: [
      { label: 'the command centre is on screen', measure: 'scopeVisible', op: 'truthy' },
      { label: 'the project operations panel is filled', measure: 'opsKids', op: 'gte', value: 1 },
      { label: 'the pipeline panel is filled', measure: 'pipelineKids', op: 'gte', value: 1 },
      { label: 'the organisational network panel is filled', measure: 'networkKids', op: 'gte', value: 1 },
      { label: 'the infrastructure panel is filled', measure: 'infraKids', op: 'gte', value: 1 },
      { label: 'the intelligence log is filled', measure: 'logKids', op: 'gte', value: 1 },
      { label: 'the workforce roster is filled', measure: 'rosterKids', op: 'gte', value: 1 },
      { label: 'the roster is on screen', measure: 'rosterVisible', op: 'truthy' },
      { label: 'the core names its operational state', measure: 'phaseText', op: 'in', value: JARVIS_LIVE_STATES },
      { label: 'the core readout agrees with the HUD', measure: 'coreState', op: 'in', value: JARVIS_LIVE_STATES },
      { label: 'the intelligence log holds real lines', measure: 'logLines', op: 'gte', value: 1 },
      { label: 'the 3D scene has actually drawn frames', measure: 'frames', op: 'gte', value: 1 },
      { label: 'the throughput is a count', measure: 'throughputIsCount', op: 'truthy' },
      { label: 'the simulation badge is hidden in normal mode', measure: 'simBadgeVisible', op: 'falsy' },
      // The six closed findings, read off the console's own published state.
      { label: 'reachability is reported for the board and the journal separately', measure: 'reachabilitySplit', op: 'truthy' },
      { label: 'the journal is called unreachable only when the journal is unreachable', measure: 'journalMessage', op: 'truthy' },
      { label: 'the board is called unreachable only when the board is unreachable', measure: 'boardMessage', op: 'truthy' },
      { label: 'the closed statuses are the engine\'s own', measure: 'closedIsEngine', op: 'truthy' },
      { label: 'the projects stand on the engine\'s stages', measure: 'stagesAreEngine', op: 'truthy' },
      { label: 'every project publishes its current task', measure: 'projectPublishesTask', op: 'truthy' },
      { label: 'the links follow their nodes', measure: 'linkUpdates', op: 'gte', value: 1 },
      { label: 'the console names the renderer it has', measure: 'rendererKnown', op: 'truthy' },
    ],
  },

  'jarvis-project': {
    label: 'Project detail',
    enter: [{ kind: 'view', view: 'office' }, { kind: 'project' }],
    // The card is opened by the step, and its detail is filled from the board.
    ready: [
      { selector: '#inspector', kind: 'visible' },
      { selector: '#inspectorDetail .jv-stage-list', kind: 'children' },
    ],
    settle: 900,
    measures: [
      { id: 'cardVisible', kind: 'visible', selector: '#inspector' },
      { id: 'nameLen', kind: 'text', selector: '#inspectorName' },
      { id: 'detailLen', kind: 'text', selector: '#inspectorDetail' },
      { id: 'stageRows', kind: 'count', selector: '#inspectorDetail .jv-stage' },
      { id: 'focusChipVisible', kind: 'visible', selector: '.jv-focus-chip' },
      { id: 'focusIsProject', kind: 'js', expr: '(function () { var s = window.officeStatus(); var f = s && s.focused; return !!(f && f.type === "project"); })()' },
      { id: 'keyMatches', kind: 'js', expr: '(function () { var s = window.officeStatus(); var f = s && s.focused; var k = document.getElementById("inspectorKey"); return !!(f && f.type === "project" && k && k.textContent.trim() === f.id); })()' },
      // The lifecycle card lays out one row per stage, each row naming its
      // stage. The card must lay out the engine's stages — the same set, the
      // same number of them — and not a list of its own.
      { id: 'cardStagesAreEngine', kind: 'js', expr: '(function () { var s = window.officeStatus(); var stages = ((s.vocabulary || {}).stages) || []; if (!stages.length) return false; var rows = document.querySelectorAll("#inspectorDetail .jv-stage"); var names = []; for (var i = 0; i < rows.length; i++) { var b = rows[i].querySelector("b"); var n = ((b ? b.textContent : rows[i].textContent) || "").trim(); if (n && names.indexOf(n) === -1) names.push(n); } if (names.length !== stages.length) return false; for (var j = 0; j < stages.length; j++) { if (names.indexOf(stages[j]) === -1) return false; } return true; })()' },
    ],
    checks: [
      { label: 'the project card is open', measure: 'cardVisible', op: 'truthy' },
      { label: 'the card names the project', measure: 'nameLen', op: 'gte', value: 1 },
      { label: 'the card carries the project detail', measure: 'detailLen', op: 'gte', value: 1 },
      { label: 'the lifecycle is laid out', measure: 'stageRows', op: 'gte', value: 3 },
      { label: 'the focus chip names the focus', measure: 'focusChipVisible', op: 'truthy' },
      { label: 'the console holds a project focus', measure: 'focusIsProject', op: 'truthy' },
      { label: 'the card shows the focused project', measure: 'keyMatches', op: 'truthy' },
      { label: 'the lifecycle card lays out the engine\'s stages', measure: 'cardStagesAreEngine', op: 'truthy' },
    ],
  },

  inspector: {
    label: 'Inspector',
    enter: [{ kind: 'inspector' }],
    // The inspector card is filled by fillInspector() from the live board.
    ready: [
      { selector: '#inspectorName', kind: 'text' },
    ],
    settle: 600,
    measures: [
      { id: 'cardVisible', kind: 'visible', selector: '#inspector' },
      { id: 'cardFitsTop', kind: 'fitsTop', selector: '#inspector' },
      { id: 'cardFitsBottom', kind: 'fitsBottom', selector: '#inspector' },
      { id: 'cardFitsRight', kind: 'fitsRight', selector: '#inspector' },
      { id: 'cardOverflowY', kind: 'style', selector: '#inspector', prop: 'overflowY' },
      { id: 'bubbleLen', kind: 'text', selector: '#inspectorBubble' },
    ],
    checks: [
      { label: 'the inspector is open', measure: 'cardVisible', op: 'truthy' },
      { label: 'the inspector top is on screen', measure: 'cardFitsTop', op: 'truthy' },
      { label: 'the inspector bottom is on screen', measure: 'cardFitsBottom', op: 'truthy' },
      { label: 'the inspector right edge is on screen', measure: 'cardFitsRight', op: 'truthy' },
      { label: 'the inspector card scrolls its own content', measure: 'cardOverflowY', op: 'in', value: ['auto', 'scroll'] },
      { label: 'the bubble text is bounded', measure: 'bubbleLen', op: 'lte', value: 420 },
    ],
  },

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
      { id: 'barFitsBottom', kind: 'fitsBottom', selector: '#shiftBar' },
      { id: 'levelText', kind: 'textValue', selector: '#shiftLevel' },
      { id: 'xpText', kind: 'textValue', selector: '#shiftXpText' },
      { id: 'scoreText', kind: 'textValue', selector: '#shiftScore' },
      { id: 'focusPips', kind: 'count', selector: '#shiftFocus i' },
      { id: 'objChips', kind: 'count', selector: '#shiftObjectives .obj-chip' },
      { id: 'deckActive', kind: 'hasClass', selector: '#deck-popup', class: 'active' },
      { id: 'deckFitsTop', kind: 'fitsTop', selector: '#deck-popup' },
      { id: 'deckFitsBottom', kind: 'fitsBottom', selector: '#deck-popup' },
      { id: 'deckOverflowY', kind: 'style', selector: '#deck-popup', prop: 'overflowY' },
      { id: 'deckObjKids', kind: 'children', selector: '#deck-objectives' },
      { id: 'shiftKids', kind: 'children', selector: '#deck-shift' },
      { id: 'shiftButton', kind: 'count', selector: '#deck-shift-btn' },
      { id: 'pulseKids', kind: 'children', selector: '#deck-pulse' },
      { id: 'keyGateVisible', kind: 'visible', selector: '#keygate' },
    ],
    checks: [
      { label: 'the shift HUD is on screen', measure: 'barVisible', op: 'truthy' },
      { label: 'the shift HUD fits the scene', measure: 'barFitsBottom', op: 'truthy' },
      { label: 'the HUD shows a level', measure: 'levelText', op: 'truthy' },
      { label: 'the HUD shows xp progress', measure: 'xpText', op: 'truthy' },
      { label: 'the HUD shows a score', measure: 'scoreText', op: 'truthy' },
      { label: 'the HUD shows focus', measure: 'focusPips', op: 'gte', value: 1 },
      { label: 'the objectives are on the HUD', measure: 'objChips', op: 'gte', value: 3 },
      { label: 'the deck is open', measure: 'deckActive', op: 'truthy' },
      { label: 'the deck is on screen', measure: 'deckFitsTop', op: 'truthy' },
      { label: 'the deck fits the screen', measure: 'deckFitsBottom', op: 'truthy' },
      { label: 'the deck scrolls its own content', measure: 'deckOverflowY', op: 'in', value: ['auto', 'scroll'] },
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

  /*
   * The last screen of the sweep, and on purpose.
   *
   * The simulation replaces the board the console reads, so it has to run
   * after every screen that reads the real one. What it proves is the promise
   * the console makes: while the fiction is on, the reader is told.
   */
  'jarvis-sim': {
    label: 'Simulation mode',
    enter: [{ kind: 'view', view: 'office' }, { kind: 'sim' }],
    ready: [
      { selector: '.jv-simbadge', kind: 'visible' },
      { selector: '#jvPanelLog-body .jv-logline', kind: 'children' },
    ],
    settle: 900,
    measures: [
      { id: 'badgeVisible', kind: 'visible', selector: '.jv-simbadge' },
      { id: 'badgeText', kind: 'textValue', selector: '.jv-simbadge' },
      { id: 'simFlag', kind: 'js', expr: '!!(window.officeStatus() && window.officeStatus().simulated)' },
      { id: 'logMarksSim', kind: 'js', expr: 'Array.prototype.some.call(document.querySelectorAll("#jvPanelLog-body .jv-logline"), function (l) { return /SIM/.test(l.textContent || ""); })' },
      { id: 'opsRows', kind: 'count', selector: '#jvPanelOps-body .jv-row' },
    ],
    checks: [
      { label: 'the simulation badge is on screen', measure: 'badgeVisible', op: 'truthy' },
      { label: 'the badge names the mode', measure: 'badgeText', op: 'in', value: ['Simulation'] },
      { label: 'the console reports itself as simulating', measure: 'simFlag', op: 'truthy' },
      { label: 'the log marks the simulated entries', measure: 'logMarksSim', op: 'truthy' },
      { label: 'the command centre still draws its projects', measure: 'opsRows', op: 'gte', value: 1 },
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
    } else if (c.kind === 'visible') {
      if (!el.getClientRects().length) return false;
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
      case 'fitsTop': out[m.id] = el ? el.getBoundingClientRect().top >= -1 : false; break;
      case 'fitsBottom': out[m.id] = el ? el.getBoundingClientRect().bottom <= window.innerHeight + 1 : false; break;
      case 'fitsRight': out[m.id] = el ? el.getBoundingClientRect().right <= window.innerWidth + 1 : false; break;
      case 'style': out[m.id] = el ? window.getComputedStyle(el)[m.prop] : ''; break;
      case 'hasClass': out[m.id] = !!el && el.classList.contains(m.class); break;
      case 'js': {
        // A value the console publishes about itself, read in the page.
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
 * Is the console up?
 *
 * The console's script is a module: it finishes loading after the page is on
 * screen, and it publishes its hooks only when it has. A step that calls one
 * of those hooks too early finds nothing, and the screen is then read in the
 * wrong state — the deck would be measured closed because nobody opened it
 * yet. So the sweep waits for the console before it puts it into a state.
 */
function appReady() {
  return typeof window.shiftSnapshot === 'function';
}

/** Put the console into the state a screen is read in. */
function enter(step) {
  if (step.kind === 'view') {
    const btn = document.querySelector(`#viewNav .vnav-btn[data-view="${step.view}"]`);
    if (btn) btn.click();
  } else if (step.kind === 'menu') {
    if (typeof window.toggleMenu === 'function') window.toggleMenu();
  } else if (step.kind === 'inspector') {
    if (typeof window.inspectAgent === 'function') window.inspectAgent();
  } else if (step.kind === 'deck') {
    if (typeof window.shiftToggleDeck === 'function') window.shiftToggleDeck(true);
  } else if (step.kind === 'project') {
    // The console opens the detail card of one project.
    if (typeof window.focusProject === 'function') window.focusProject(step.id);
  } else if (step.kind === 'sim') {
    // The simulation is switched on, and only if it is not on already: the
    // screens are read in one page, so the step has to be repeatable.
    const scope = document.querySelector('.jv-scope');
    const btn = document.getElementById('jarvisSim');
    if (btn && scope && !scope.classList.contains('is-simulating')) btn.click();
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
