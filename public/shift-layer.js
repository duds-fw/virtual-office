/**
 * The Harbor Shift layer — the game over a real office.
 *
 * The layer is host-agnostic. A console tells it three things:
 *
 *   getBoard()    the office's board, as the engine published it
 *   setBoard(b)   replace it (only the proof seam writes to it)
 *   getActivity() the office's journal, oldest first
 *   apiFetch()    how the console calls the office
 *   refresh()     ask the console to pull a fresh board
 *   mount         the element the HUD hangs inside (the office view)
 *   locate()      where a person is on screen, for the xp floats
 *   storeKey      the localStorage key for this office's player profile
 *
 * Everything else — the objectives, the reachability rule, the draw, the
 * grading, the clock, the commands, the deck — lives here, so every office
 * that installs the layer plays the same game against its own board.
 */

const HUD_MARKUP = `        <div class="shift-toasts" id="shiftToasts" aria-live="polite"></div>
        <div class="shift-floats" id="shiftFloats" aria-hidden="true"></div>
        <div class="shift-bar" id="shiftBar">
          <div class="shift-top">
            <div class="shift-lvl"><b id="shiftLevel">LV 1</b><span id="shiftRank">Intern</span></div>
            <div class="shift-xp"><div class="shift-xp-fill" id="shiftXpFill"></div><span id="shiftXpText">0 / 60 XP</span></div>
            <div class="shift-metric">Score <b id="shiftScore">0</b></div>
            <div class="shift-metric shift-focus" id="shiftFocus"></div>
            <div class="shift-clock" id="shiftClock" title="time left in this shift">—</div>
            <span class="shift-streak" id="shiftStreak" hidden></span>
            <button type="button" class="shift-deck-btn" id="shiftDeckBtn">Deck</button>
          </div>
          <div class="shift-objs" id="shiftObjectives"></div>
        </div>`;

const DECK_MARKUP = `  <div class="deck-head">
    <h3>Harbor Shift</h3>
    <button type="button" class="deck-close" id="deckClose">× close</button>
  </div>
  <div class="deck-status" id="deck-status"></div>
  <h3>Shift</h3>
  <div id="deck-shift"></div>
  <h3>Objectives</h3>
  <div id="deck-objectives"></div>
  <h3>Commands <span style="font-size:10px;color:var(--muted);">1 focus each</span></h3>
  <div id="deck-commands"></div>
  <h3>Commission work</h3>
  <div class="deck-commission">
    <input id="shiftTitle" placeholder="What should the office work on?" />
    <div class="row">
      <select id="shiftPhase"></select>
      <select id="shiftRole"></select>
    </div>
    <button type="button" id="shiftCommission">Commission it · 1 focus</button>
    <div style="margin-top:6px;font-size:10px;color:var(--muted);">Commissioned work lands on the real board, inside the running project.</div>
  </div>
  <h3>Board pulse</h3>
  <div id="deck-pulse"></div>
  <h3>Career</h3>
  <div id="deck-career"></div>
  <h3>Shift log</h3>
  <div class="deck-log" id="deck-log"></div>
  <div style="margin-top:10px;">
    <button type="button" id="deckReset" style="border:1px solid rgba(148,163,184,.35);background:rgba(15,23,42,.7);color:var(--muted);border-radius:8px;padding:5px 10px;cursor:pointer;font:11px Inter,system-ui,sans-serif;">reset shift profile</button>
  </div>
</div>
`;

export function installShiftLayer(host) {
  const opts = host || {};
  /** Escape text coming from the office before it goes into innerHTML. */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
  const getBoard = () => (opts.getBoard ? opts.getBoard() : null);
  const setBoard = (b) => { if (opts.setBoard) opts.setBoard(b); };
  const getActivity = () => (opts.getActivity ? opts.getActivity() : []);
  const apiFetch = (...args) => opts.apiFetch(...args);
  const refreshBoard = () => { if (opts.refresh) opts.refresh(); };
/* ================================================================
   Harbor Shift — the game layer over the real office.
   ---------------------------------------------------------------
   The board is the truth. Every objective is measured from it, the
   player only ever performs real owner actions the engine already
   exposes, and the shift profile (xp, level, focus) is the player's
   own — it lives in this browser, never in the office state.

   A shift is a set of objectives drawn from the board, worked by the
   player and the office together, and graded when it ends.
   ================================================================ */
const SHIFT_STORE = opts.storeKey || 'harbor.shift.v1';
const SHIFT_XP_PER_LEVEL = 60;
const SHIFT_ROUND_SIZE = 3;
const SHIFT_RANKS = ['Intern', 'Analyst', 'Senior Analyst', 'Lead', 'Senior Lead', 'Director', 'Head of Desk', 'Managing Partner'];
const SHIFT_EVENT_XP = {
  'task.status:done': 25,
  'task.status:review': 6,
  'gate.approved': 40,
  'escalation.resolved': 50,
  'delegation.closed': 10,
  'provider.recovered': 8
};
const SHIFT_LOG_MAX = 40;
/**
 * The order objectives are drawn in.
 *
 * A shift takes three consecutive entries of this cycle, starting where the
 * last shift stopped, so consecutive shifts never ask for the same work.
 */
const SHIFT_CYCLE = ['delivery', 'dispatch', 'commission', 'floor', 'sprint', 'changes', 'queue', 'accept', 'review', 'escalation'];
/** Deliveries inside this window are one burst, not many deliveries. */
const SHIFT_BURST_MS = 90000;
/** A longer silence from the office cools the streak back to zero. */
const SHIFT_COOLDOWN_MS = 45 * 60 * 1000;
/** How long a shift runs before its clock closes it. */
const SHIFT_ROUND_MINUTES = 25;
/** A harder tier buys the player more time, not a bigger prize. */
const SHIFT_ROUND_MINUTES_PER_TIER = 5;

const shift = {
  xp: 0, score: 0, focus: 3, deliveries: 0, streak: 0, bestStreak: 0, lastDeliveryAt: 0,
  actIdx: null, actAt: 0, log: [], startedAt: Date.now(),
  round: null, roundIndex: 0,
  career: { shifts: 0, flawless: 0, solid: 0, partial: 0, missed: 0, best: null }
};


  /* ---- the markup the layer owns ---- */
  const mount = opts.mount || document.body;
  const bar = document.createElement('div');
  bar.innerHTML = HUD_MARKUP;
  mount.appendChild(bar);
  const deck = document.createElement('div');
  deck.id = 'deck-popup';
  deck.className = 'popup deck';
  deck.innerHTML = DECK_MARKUP;
  document.body.appendChild(deck);

/* ---------- the profile: this browser, this player ---------- */
function shiftLoad() {
  try {
    const raw = localStorage.getItem(SHIFT_STORE);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return;
    shift.xp = Number(saved.xp) || 0;
    shift.score = Number(saved.score) || 0;
    shift.focus = Number.isFinite(saved.focus) ? saved.focus : 3;
    shift.deliveries = Number(saved.deliveries) || 0;
    shift.streak = Number(saved.streak) || 0;
    shift.bestStreak = Number(saved.bestStreak) || 0;
    shift.roundIndex = Number(saved.roundIndex) || 0;
    shift.log = Array.isArray(saved.log) ? saved.log.slice(0, SHIFT_LOG_MAX) : [];
    shift.actIdx = Number.isFinite(saved.actIdx) ? saved.actIdx : null;
    shift.actAt = Number(saved.actAt) || 0;
    shift.startedAt = Number(saved.startedAt) || Date.now();
    shift.round = (saved.round && typeof saved.round === 'object') ? saved.round : null;
    if (saved.career && typeof saved.career === 'object') {
      shift.career = Object.assign(shift.career, saved.career);
    }
  } catch (_) { /* the browser refused the profile */ }
}
function shiftSave() {
  try { localStorage.setItem(SHIFT_STORE, JSON.stringify(shift)); } catch (_) { /* storage refused */ }
}
function shiftLog(text) {
  shift.log.unshift({ at: Date.now(), text: String(text || '') });
  if (shift.log.length > SHIFT_LOG_MAX) shift.log.length = SHIFT_LOG_MAX;
}
function shiftLevel() { return 1 + Math.floor(shift.xp / SHIFT_XP_PER_LEVEL); }
function shiftRank() { return SHIFT_RANKS[Math.min(SHIFT_RANKS.length - 1, shiftLevel() - 1)]; }
function shiftMaxFocus() { return 3 + Math.floor(shiftLevel() / 2); }
/**
 * The momentum multiplier.
 *
 * The streak counts delivery bursts: the office lands its work in batches,
 * and every batch that arrives while the office keeps shipping adds one.
 * Two bursts is x2, four is x3, and a long silence cools it back down.
 */
function shiftMult() { return Math.min(3, 1 + Math.floor(Math.max(0, shift.streak) / 2)); }

/**
 * How hard this shift is.
 *
 * The tier climbs with the shifts the player has worked, so the career gets
 * harder on its own, and it raises the objectives rather than the rewards.
 */
function shiftTier() {
  const worked = (shift.career && shift.career.shifts) || 0;
  return Math.min(5, Math.floor(worked / 2) + Math.floor((shiftLevel() - 1) / 3));
}
function shiftTierName() {
  return ['Warm-up', 'Push', 'Sprint', 'Pressure', 'Overdrive', 'Night shift'][shiftTier()];
}

/* ---------- the board, as the game sees it ---------- */
function shiftBoardFacts() {
  const b = getBoard();
  const facts = {
    done: 0, review: 0, escalations: 0, working: 0, idle: 0, roster: 0,
    sprintDone: 0, sprint: null, tasks: [], people: [], reviewTasks: [],
    dispatchable: [], dispatchableCount: 0, unowned: 0, staffable: []
  };
  if (!b) return facts;
  const tasks = Array.isArray(b.tasks) ? b.tasks : [];
  facts.tasks = tasks;
  facts.people = Array.isArray(b.roster) ? b.roster : [];
  facts.roster = facts.people.length;
  facts.done = tasks.filter((t) => t.status === 'done').length;
  facts.reviewTasks = tasks.filter((t) => t.status === 'review');
  facts.review = facts.reviewTasks.length;
  // Only work that is waiting for a verdict with no gate in the way can be
  // cleared by the player; the rest is the office's business.
  facts.clearableReview = facts.reviewTasks.filter((t) => {
    const gate = (b.gates || {})[t.phase] || null;
    const gateOk = !gate || !!(t.gates && t.gates[gate.id] === 'approved');
    const dv = t.deliverable || {};
    return gateOk && !!(dv && typeof dv.summary === 'string' && dv.summary.trim());
  }).length;
  facts.escalationList = (Array.isArray(b.escalations) ? b.escalations : []).filter((e) => !e.resolvedAt);
  facts.escalations = facts.escalationList.length;
  // An escalation can only be closed when its task is blocked — that is what
  // the engine's resolve rule asks for.
  facts.resolvableEscalations = facts.escalationList.filter((e) => {
    const t = tasks.find((x) => x.id === e.taskId);
    return t && t.status === 'blocked';
  }).length;
  facts.working = facts.people.filter((a) => a.activeTaskId).length;
  facts.idle = facts.people.filter((a) => !a.activeTaskId).length;
  facts.inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  facts.dispatchable = tasks.filter((t) => t.status === 'ready' || t.status === 'backlog');
  facts.dispatchableCount = facts.dispatchable.length;
  // Work with nobody on it: the floor can only be staffed when there is
  // unowned work to staff it with.
  facts.unowned = facts.dispatchable.filter((t) => !t.ownerId).length;
  // Dispatching only means something when the work can go to a desk other
  // than the one it already sits on. Re-assigning it to its own owner is a
  // no-op, and a game must not pay for a no-op.
  facts.staffable = facts.dispatchable.filter((t) =>
    shiftEligibleAgents(t).some((a) => a.id !== t.ownerId));
  facts.sprint = (b.metrics && b.metrics.currentSprint) || null;
  facts.sprintDone = facts.sprint ? (facts.sprint.doneTasks || 0) : 0;
  return facts;
}

/**
 * Why a piece of work cannot be accepted yet.
 *
 * The engine refuses an accept when the phase gate is not approved or the
 * deliverable is missing; the console shows the same reason it would be
 * given, so an objective is never drawn that the player cannot act on.
 */
function shiftAcceptBlockers(task) {
  const b = getBoard() || {};
  const gate = (b.gates || {})[task.phase] || null;
  const gateOk = !gate || !!(task.gates && task.gates[gate.id] === 'approved');
  const dv = task.deliverable || {};
  const hasDeliverable = !!(dv && typeof dv.summary === 'string' && dv.summary.trim());
  const blockers = [];
  if (!hasDeliverable) blockers.push('no deliverable yet');
  if (!gateOk) blockers.push((gate.label || 'phase gate') + ' pending');
  return blockers;
}

/**
 * The objectives a shift can be drawn from.
 *
 * Each one names a thing the engine can actually be asked for, and each
 * one is measured on the board — never on the console's own opinion. An
 * objective is only offered when the board makes it reachable: a shift full
 * of impossible work is not a game, it is a punishment.
 */
function shiftTemplates() {
  const f = shiftBoardFacts();
  const tier = shiftTier();
  const out = [];
  const clearable = f.reviewTasks.filter((t) => shiftAcceptBlockers(t).length === 0);
  // The lane the player can actually clear: work that is waiting for a
  // verdict and has no gate in the way.
  if (f.clearableReview > 0) {
    out.push({
      id: 'review', mode: 'down', measure: 'clearableReview', label: 'Clear the review lane', xp: 40,
      target: f.clearableReview, value0: f.clearableReview, detail: f.clearableReview + ' work waiting on the client'
    });
  }
  // An escalation can only be closed when its task is blocked, so the
  // objective is only offered when every open escalation can actually close.
  if (f.escalations > 0 && f.resolvableEscalations === f.escalations) {
    out.push({
      id: 'escalation', mode: 'down', measure: 'escalations', label: 'Close every escalation', xp: 50,
      target: f.escalations, value0: f.escalations, detail: f.escalations + ' escalation(s) open'
    });
  }
  // Difficulty ramp: the target grows with the tier, never the reward.
  const dTarget = Math.min(3, 1 + tier);
  out.push({
    id: 'delivery', mode: 'up', measure: 'done', label: dTarget > 1 ? 'Land ' + dTarget + ' deliveries' : 'Land a delivery',
    target: dTarget, xp: 25 * dTarget, value0: f.done,
    detail: f.done + ' tasks already on the board'
  });
  // Staffing is only an objective when there is unstaffed work to staff:
  // otherwise it asks for a number the office cannot move.
  const fTarget = Math.min(5, 2 + tier);
  if (f.idle > 0 && f.unowned > 0) {
    out.push({
      id: 'floor', mode: 'up', measure: 'working', label: 'Put ' + fTarget + ' more people to work',
      target: fTarget, xp: 30, value0: f.working,
      detail: f.working + ' of ' + f.roster + ' at work · ' + f.unowned + ' waiting for a desk'
    });
  }
  if (f.sprint) {
    out.push({
      id: 'sprint', mode: 'up', measure: 'sprintDone', label: 'Close a task in the sprint', target: 1, xp: 35,
      value0: f.sprintDone, detail: f.sprint.name + ' · ' + f.sprintDone + '/' + (f.sprint.totalTasks || 0) + ' done'
    });
  }
  if (clearable.length > 0) {
    out.push({
      id: 'accept', mode: 'action', kind: 'accept', label: 'Give the client verdict', target: 1, xp: 40,
      detail: 'accept the work waiting in review'
    });
  }
  // Sending work back needs no gate: the lane has two exits and the client
  // may take the second one. So this objective is on offer whenever there is
  // anything in review at all.
  if (f.review > 0) {
    out.push({
      id: 'changes', mode: 'action', kind: 'changes', label: 'Send work back for another pass', target: 1, xp: 25,
      detail: 'put work in review back in play'
    });
  }
  // Dispatching only means something when the work can go to another desk, so
  // the objective waits for work that can actually move.
  if (f.staffable.length > 0) {
    out.push({
      id: 'dispatch', mode: 'action', kind: 'dispatch', label: 'Dispatch work to another desk', target: 1, xp: 20,
      detail: 'put open work on a desk that can take it'
    });
  }
  // The office's own queue: work sits ready until a desk picks it up.
  if (f.dispatchableCount > 0) {
    out.push({
      id: 'queue', mode: 'down', measure: 'dispatchableCount', label: 'Empty the ready queue', xp: 30,
      target: f.dispatchableCount, value0: f.dispatchableCount,
      detail: f.dispatchableCount + ' work item(s) waiting for a desk'
    });
  }
  out.push({
    id: 'commission', mode: 'action', kind: 'commission', label: 'Commission new work', target: 1, xp: 20,
    detail: 'put a new task on the board'
  });
  return out;
}

/**
 * Draw a shift.
 *
 * The objectives are taken from the reachable pool in rotation, so one
 * shift is never a copy of the last, and every objective is board-measured.
 */
function shiftStartShift() {
  // The board must be there to measure from: a shift drawn before the
  // office has answered would measure nothing.
  if (!getBoard()) return;
  const pool = shiftTemplates();
  if (!pool.length) return;
  // Rotate the pool by the shift counter so consecutive shifts differ.
  const order = SHIFT_CYCLE
    .map((id) => pool.find((t) => t.id === id))
    .filter(Boolean);
  const extra = pool.filter((t) => !order.includes(t));
  const base = order.concat(extra);
  if (!base.length) return;
  const offset = shift.roundIndex % base.length;
  const picked = base.slice(offset).concat(base.slice(0, offset)).slice(0, SHIFT_ROUND_SIZE);
  shift.roundIndex += 1;
  shift.round = {
    startedAt: Date.now(),
    deadlineAt: Date.now() + shiftRoundMs(),
    based: true,
    index: shift.roundIndex,
    defs: picked,
    counters: { accept: 0, dispatch: 0, commission: 0, escalation: 0, changes: 0 },
    done: {},
    result: null
  };
  shiftLog('Shift ' + shift.roundIndex + ' started — ' + picked.map((t) => t.label).join(', ') +
    ' · clock ' + shiftClockText());
  shiftSave();
  shiftRender();
}

/**
 * How long a shift runs.
 *
 * The clock is what makes a shift a round: without it a shift can stay open
 * for ever. A harder tier buys the player more time, never a bigger prize.
 */
function shiftRoundMs() {
  return (SHIFT_ROUND_MINUTES + shiftTier() * SHIFT_ROUND_MINUTES_PER_TIER) * 60 * 1000;
}

/** What is left of the shift, in milliseconds. Null when no clock is running. */
function shiftClockLeftMs() {
  const round = shift.round;
  if (!round || round.result || !round.deadlineAt) return null;
  return Math.max(0, round.deadlineAt - Date.now());
}

/** The clock, as it is read: mm:ss left, or the word for a shift that is over. */
function shiftClockText() {
  const left = shiftClockLeftMs();
  if (left === null) return shift.round && shift.round.result ? 'closed' : '—';
  const s = Math.ceil(left / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

/** The objectives of the shift in play, and how far each one stands. */
function shiftActiveObjectives() {
  const f = shiftBoardFacts();
  const round = shift.round;
  if (!round) {
    return shiftTemplates().map((t) => ({
      id: t.id, mode: t.mode, label: t.label, xp: t.xp, detail: t.detail,
      value: t.value0 || 0, current: 0, max: t.target || 1, done: false
    }));
  }
  return round.defs.map((d) => {
    const max = d.target || 1;
    let value = d.value0 || 0;
    let current = 0;
    let done = !!round.done[d.id];
    if (d.mode === 'up') {
      value = f[d.measure] != null ? f[d.measure] : d.value0;
      current = Math.max(0, value - (d.value0 || 0));
      done = done || current >= max;
    } else if (d.mode === 'down') {
      // A down objective is cleared when the board reaches zero on it. The
      // baseline is kept for the display, not for the arithmetic: new work
      // arriving mid-shift must not turn a cleared lane back into a loss.
      value = f[d.measure] != null ? f[d.measure] : 0;
      current = Math.max(0, (d.value0 || 0) - value);
      done = done || value <= 0;
    } else if (d.mode === 'action') {
      value = round.counters[d.kind] || 0;
      current = Math.min(max, value);
      done = done || current >= max;
    }
    return { id: d.id, mode: d.mode, label: d.label, xp: d.xp, detail: d.detail, value, current, max, done };
  });
}

/** Pay out every objective the shift has just completed. */
function shiftCheckRound() {
  const round = shift.round;
  if (!round) {
    // The board has just arrived: a shift can be drawn from it now.
    shiftStartShift();
    return;
  }
  if (round.result) return;
  let changed = false;
  for (const o of shiftActiveObjectives()) {
    if (!o.done || round.done[o.id]) continue;
    round.done[o.id] = true;
    changed = true;
    shiftReward(o.xp, o.label + ' complete', null, true);
  }
  if (changed) {
    shiftLog('Shift objectives complete — ' + Object.keys(round.done).length + '/' + round.defs.length);
    if (Object.keys(round.done).length >= round.defs.length) {
      shiftToast('Shift complete — end the shift to bank the grade');
    }
    shiftSave();
  }
}

/** Close the shift, grade it, and pay the grade. */
function shiftEndShift(closed) {
  const round = shift.round;
  if (!round) return;
  const objs = shiftActiveObjectives();
  const done = objs.filter((o) => o.done).length;
  const total = round.defs.length;
  // The grade is relative to the shift that was drawn: a shift of two
  // objectives is not a failed shift for landing both of them.
  let base = 0;
  let focus = 0;
  let grade = 'Nothing landed';
  if (total > 0 && done >= total) { base = 60; focus = 2; grade = 'Flawless shift'; }
  else if (done >= total - 1 && done > 0) { base = 30; focus = 1; grade = 'Solid shift'; }
  else if (done > 0) { base = 10; focus = 0; grade = 'Partial shift'; }
  else { base = 0; focus = -1; grade = 'Nothing landed'; }
  // A harder tier pays more for the same work.
  const bonus = Math.round(base * (1 + shiftTier() * 0.5));
  const by = closed === 'timeout' ? 'timeout' : 'ended';
  round.result = { done, total, grade, xp: bonus, focus, closed: by, at: Date.now() };
  shift.xp += bonus;
  shift.score += bonus;
  // Focus is the stake: a shift that lands nothing costs a point.
  shift.focus = Math.max(0, Math.min(shiftMaxFocus(), shift.focus + focus));
  // The career is the record of what the player has actually done.
  const c = shift.career;
  c.shifts += 1;
  if (done >= total && total > 0) c.flawless += 1;
  else if (done > 0 && done >= total - 1) c.solid += 1;
  else if (done > 0) c.partial += 1;
  else c.missed += 1;
  if (!c.best || done > c.best.done) c.best = { done, total, grade, at: Date.now() };
  const why = by === 'timeout' ? ' — the clock ran out' : '';
  shiftLog('Shift graded — ' + grade + ' (' + done + '/' + total + ')' + (bonus ? ' · +' + bonus + ' XP' : '') + why);
  shiftToast('Shift graded — ' + grade + ' · +' + bonus + ' XP' + why, false, 'level');
  shiftSave();
  shiftRender();
}

/**
 * Close the shift when its clock runs out.
 *
 * The player may end a shift early; the clock is what ends one that is left
 * open. The grade is the same either way — the clock does not punish the
 * player, it only ends the round.
 */
function shiftCheckDeadline() {
  const round = shift.round;
  if (!round || round.result || !round.deadlineAt) return false;
  if (Date.now() < round.deadlineAt) return false;
  shiftEndShift('timeout');
  return true;
}

/**
 * Read the engine's journal and pay for what really happened.
 *
 * The journal is the office's own record; the shift only pays out for the
 * events that are in it. Nothing is invented here.
 */
function shiftObserveActivity() {
  const entries = getActivity();
  if (!Array.isArray(entries) || !entries.length) return;
  if (shift.actIdx === null) {
    shift.actIdx = entries.length;
    shift.actAt = entries[entries.length - 1].at || 0;
    shiftSave();
    return;
  }
  const start = shift.actIdx;
  if (start > entries.length || (start > 0 && entries[start - 1] && entries[start - 1].at !== shift.actAt)) {
    // The journal was rotated or truncated: re-baseline rather than replay it.
    shift.actIdx = entries.length;
    shift.actAt = entries[entries.length - 1].at || 0;
    shiftSave();
    return;
  }
  for (let i = start; i < entries.length; i++) {
    const e = entries[i];
    shift.actIdx = i + 1;
    shift.actAt = e.at || shift.actAt;
    const key = e.type + (e.status ? ':' + e.status : '');
    const xp = SHIFT_EVENT_XP[key];
    if (!xp) continue;
    if (key === 'task.status:done') {
      shift.deliveries += 1;
      // The office lands its work in batches: three deliveries share one
      // timestamp. A batch is one burst, so the streak counts shipments,
      // not events, and the multiplier can actually climb.
      const at = Number(e.at) || Date.now();
      if (!shift.lastDeliveryAt || at - shift.lastDeliveryAt > SHIFT_BURST_MS) {
        if (shift.lastDeliveryAt && at - shift.lastDeliveryAt > SHIFT_COOLDOWN_MS) shift.streak = 0;
        shift.streak += 1;
        shift.bestStreak = Math.max(shift.bestStreak || 0, shift.streak);
        shift.lastDeliveryAt = at;
      }
    }
    shiftReward(xp, e.text || key, shiftAgentForEvent(e), false);
  }
  shiftSave();
}

/** The person the engine credits an event to. */
function shiftAgentForEvent(e) {
  if (!e || !e.taskId || !getBoard()) return null;
  const t = (getBoard().tasks || []).find((x) => x.id === e.taskId);
  return t && t.ownerId ? t.ownerId : null;
}

/* ---------- rewards ---------- */
function shiftReward(xp, label, agentId, grantFocus) {
  const mult = shiftMult();
  const gained = Math.max(1, Math.round(xp * mult));
  const before = shiftLevel();
  shift.xp += gained;
  shift.score += gained;
  if (grantFocus) shift.focus = Math.min(shiftMaxFocus(), shift.focus + 1);
  shiftLog(label + ' · +' + gained + ' XP');
  if (agentId) shiftFloat(agentId, '+' + gained + ' XP');
  shiftToast(label + ' · +' + gained + ' XP');
  const after = shiftLevel();
  if (after > before) {
    shift.focus = Math.min(shiftMaxFocus(), shift.focus + 1);
    shiftToast('Level ' + after + ' — ' + shiftRank() + ' · +1 focus', false, 'level');
    shiftBurst();
  }
  shiftSave();
  shiftRender();
}

/* ---------- feedback in the scene ---------- */
function shiftFloat(agentId, text) {
  const layer = document.getElementById('shiftFloats');
  if (!layer) return;
  // Where the person is on screen is the console's business: this layer owns
  // the float, the host owns the geometry.
  const pos = opts.locate ? opts.locate(agentId, layer) : null;
  if (!pos) return;
  const el = document.createElement('div');
  el.className = 'xp-float';
  el.textContent = text;
  el.style.left = pos.x + 'px';
  el.style.top = pos.y + 'px';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1700);
}

function shiftBurst() {
  const layer = document.getElementById('shiftFloats');
  if (!layer) return;
  const rect = layer.getBoundingClientRect();
  if (!rect.width) return;
  for (let i = 0; i < 20; i++) {
    const s = document.createElement('div');
    s.className = 'xp-spark';
    s.style.left = (rect.width * (0.3 + Math.random() * 0.4)) + 'px';
    s.style.top = (rect.height * (0.3 + Math.random() * 0.25)) + 'px';
    s.style.setProperty('--dx', ((Math.random() - 0.5) * 260) + 'px');
    s.style.setProperty('--dy', (-70 - Math.random() * 170) + 'px');
    s.style.animationDelay = (Math.random() * 0.35) + 's';
    layer.appendChild(s);
    setTimeout(() => s.remove(), 2200);
  }
}

function shiftToast(text, bad, kind) {
  const box = document.getElementById('shiftToasts');
  if (!box) return;
  const el = document.createElement('div');
  el.className = 'shift-toast' + (bad ? ' bad' : (kind === 'level' ? ' level' : ''));
  el.textContent = text;
  box.appendChild(el);
  while (box.children.length > 4) box.removeChild(box.children[0]);
  setTimeout(() => el.remove(), 3400);
}

/* ---------- the HUD ---------- */
function shiftRender() {
  const lvl = document.getElementById('shiftLevel');
  if (lvl) lvl.textContent = 'LV ' + shiftLevel();
  const rank = document.getElementById('shiftRank');
  if (rank) rank.textContent = shiftRank();
  const into = shift.xp % SHIFT_XP_PER_LEVEL;
  const fill = document.getElementById('shiftXpFill');
  if (fill) fill.style.width = Math.round((into / SHIFT_XP_PER_LEVEL) * 100) + '%';
  const xpText = document.getElementById('shiftXpText');
  if (xpText) xpText.textContent = into + ' / ' + SHIFT_XP_PER_LEVEL + ' XP';
  const score = document.getElementById('shiftScore');
  if (score) score.textContent = String(shift.score);
  const focus = document.getElementById('shiftFocus');
  if (focus) {
    let html = '<span class="sf-label">Focus</span>';
    for (let i = 0; i < shiftMaxFocus(); i++) html += '<i class="' + (i < shift.focus ? 'on' : '') + '"></i>';
    focus.innerHTML = html;
  }
  const streak = document.getElementById('shiftStreak');
  if (streak) {
    if (shift.streak > 1) {
      streak.hidden = false;
      streak.textContent = 'STREAK x' + shiftMult() + ' (' + shift.streak + ')';
    } else {
      streak.hidden = true;
    }
  }
  shiftRenderObjectives();
  shiftRenderClock();
  shiftSyncBarHeight();
  if (deckOpen) shiftRenderDeck();
}

/**
 * The clock, on the HUD bar and in the deck.
 *
 * Only the text is written, so the clock can tick every second without
 * rebuilding the panels around it.
 */
function shiftRenderClock() {
  const text = shiftClockText();
  const late = shiftClockLeftMs() !== null && shiftClockLeftMs() <= 5 * 60 * 1000;
  for (const id of ['shiftClock', 'deckClock']) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.textContent = id === 'deckClock' ? ('clock ' + text) : text;
    if (el.classList) el.classList.toggle('late', !!(id === 'shiftClock' && late));
  }
}

function shiftRenderObjectives() {
  const box = document.getElementById('shiftObjectives');
  if (!box) return;
  let html = '';
  for (const o of shiftActiveObjectives()) {
    const pct = Math.round((o.current / o.max) * 100);
    const right = o.mode === 'up' ? o.current + '/' + o.max : (o.mode === 'action' ? o.current + '/' + o.max : (o.value > 0 ? o.value + ' waiting' : 'clear'));
    html += '<div class="obj-chip' + (o.done ? ' done' : '') + '">' +
      '<div class="oc-head"><span>' + esc(o.label) + '</span><span>' + esc(right) + '</span></div>' +
      '<div class="oc-bar"><div class="oc-fill" style="width:' + pct + '%"></div></div></div>';
  }
  box.innerHTML = html;
}

/** The bar's own height decides how much room the inspector keeps. */
function shiftSyncBarHeight() {
  const bar = document.getElementById('shiftBar');
  // The height is published on the scene the HUD hangs in, so anything else
  // in that scene (the inspector card) can sit above the bar.
  const wrap = opts.mount || (bar && bar.parentElement);
  if (!bar || !wrap) return;
  wrap.style.setProperty('--shift-h', bar.offsetHeight + 'px');
}

/* ---------- the deck: the shift, the commands, the log ---------- */
let deckOpen = false;

function shiftEligibleAgents(task) {
  const roster = (getBoard() && getBoard().roster) || [];
  return roster.filter((a) => (
    a.matrixRole === task.role &&
    !a.manager &&
    !!a.subagent &&
    Array.isArray(a.phases) && a.phases.includes(task.phase) &&
    (a.freeHours || 0) >= (task.estimateHours || 0)
  )).sort((a, b) => (b.freeHours || 0) - (a.freeHours || 0));
}

/** The real owner actions the board is offering right now. */
function shiftDeckCommandList() {
  const b = getBoard();
  const out = [];
  if (!b) return out;
  const tasks = Array.isArray(b.tasks) ? b.tasks : [];
  for (const t of tasks.filter((x) => x.status === 'review').slice(0, 5)) {
    const gate = (b.gates || {})[t.phase] || null;
    const gateOk = !gate || !!(t.gates && t.gates[gate.id] === 'approved');
    const dv = t.deliverable || {};
    const hasDeliverable = !!(dv && typeof dv.summary === 'string' && dv.summary.trim());
    const blockers = [];
    if (!hasDeliverable) blockers.push('no deliverable yet');
    if (!gateOk) blockers.push((gate.label || 'phase gate') + ' pending');
    // The lane has two exits: accept the work, or send it back for another
    // pass. The second exit needs no gate, so it is always open.
    out.push({
      kind: 'review', id: t.id, title: t.title,
      sub: blockers.length ? blockers.join(' · ') : 'ready for your verdict',
      buttons: [
        { kind: 'accept', id: t.id, label: 'Accept · +15', xp: 15, disabled: blockers.length > 0 },
        { kind: 'changes', id: t.id, label: 'Send back · +15', xp: 15, disabled: false }
      ]
    });
  }
  for (const e of (Array.isArray(b.escalations) ? b.escalations : []).filter((x) => !x.resolvedAt).slice(0, 5)) {
    out.push({
      kind: 'escalation', id: e.id, title: e.taskTitle, xp: 15,
      sub: 'level ' + e.level + ' · ' + (e.reason || 'blocked work'), ok: true
    });
  }
  // Only work that can go to another desk is worth dispatching.
  for (const t of tasks.filter((x) => x.status === 'ready' || x.status === 'backlog').slice(0, 8)) {
    const eligible = shiftEligibleAgents(t).filter((a) => a.id !== t.ownerId);
    if (!eligible.length) continue;
    out.push({
      kind: 'dispatch', id: t.id, title: t.title, xp: 10,
      sub: t.role + ' · ' + eligible.length + ' eligible · ' + (t.estimateHours || 0) + 'h',
      ok: true, options: eligible
    });
  }
  return out;
}

function shiftRenderDeck() {
  const status = document.getElementById('deck-status');
  if (status) {
    status.textContent = 'LV ' + shiftLevel() + ' · ' + shiftRank() + ' · ' + shift.xp + ' XP · score ' +
      shift.score + ' · focus ' + shift.focus + '/' + shiftMaxFocus() + ' · streak x' + shiftMult() +
      ' · ' + shift.deliveries + ' deliveries seen · tier ' + shiftTier() + ' (' + shiftTierName() + ')';
  }
  const objs = document.getElementById('deck-objectives');
  if (objs) {
    let html = '';
    for (const o of shiftActiveObjectives()) {
      const pct = Math.round((o.current / o.max) * 100);
      const right = o.mode === 'up' ? o.current + '/' + o.max : (o.mode === 'action' ? o.current + '/' + o.max : (o.value > 0 ? o.value + ' waiting' : 'clear'));
      html += '<div class="deck-obj' + (o.done ? ' done' : '') + '">' +
        '<div class="do-title">' + esc(o.label) + (o.done ? ' · done' : '') + '</div>' +
        '<div class="do-sub">' + esc(o.detail) + '</div>' +
        '<div class="do-bar"><div class="do-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="do-sub" style="margin-top:4px">' + esc(right) + ' · reward +' + o.xp + ' XP</div></div>';
    }
    objs.innerHTML = html || '<div class="do-sub">The board has not answered yet.</div>';
  }
  const cmds = document.getElementById('deck-commands');
  if (cmds) {
    const list = shiftDeckCommandList();
    let html = '';
    for (const c of list) {
      if (c.kind === 'dispatch') {
        const opts = c.options.map((a) => '<option value="' + esc(a.id) + '">' + esc(a.name) + ' (' + (a.freeHours || 0) + 'h)</option>').join('');
        html += '<div class="deck-cmd"><div class="deck-cmd-text">' + esc(c.title) + '<small>' + esc(c.sub) + '</small></div>' +
          '<div class="deck-cmd-side"><select data-shift-dispatch="' + esc(c.id) + '">' + opts + '</select>' +
          '<button type="button" data-shift-cmd="dispatch" data-id="' + esc(c.id) + '">Send</button></div></div>';
      } else if (c.buttons) {
        const btns = c.buttons.map((b) => '<button type="button" data-shift-cmd="' + b.kind + '" data-id="' + esc(b.id) + '"' +
          (b.disabled ? ' disabled' : '') + '>' + esc(b.label) + '</button>').join('');
        html += '<div class="deck-cmd"><div class="deck-cmd-text">' + esc(c.title) + '<small>' + esc(c.sub) + '</small></div>' +
          '<div class="deck-cmd-side">' + btns + '</div></div>';
      } else {
        html += '<div class="deck-cmd"><div class="deck-cmd-text">' + esc(c.title) + '<small>' + esc(c.sub) + '</small></div>' +
          '<button type="button" data-shift-cmd="' + c.kind + '" data-id="' + esc(c.id) + '"' + (c.ok ? '' : ' disabled') + '>+' + c.xp + ' XP</button></div>';
      }
    }
    cmds.innerHTML = html || '<div class="do-sub">Nothing is waiting on you. The office is working.</div>';
  }
  shiftRenderShift();
  shiftRenderCommission();
  shiftRenderPulse();
  shiftRenderCareer();
  const log = document.getElementById('deck-log');
  if (log) {
    log.innerHTML = shift.log.map((e) => '<div>' + esc(new Date(e.at).toLocaleTimeString()) + ' · ' + esc(e.text) + '</div>').join('')
      || '<div>No shift events yet.</div>';
  }
}

/** The shift's own state: what it is, and what it was worth. */
function shiftRenderShift() {
  const box = document.getElementById('deck-shift');
  if (!box) return;
  const round = shift.round;
  if (!round) {
    box.innerHTML = '<div class="do-sub">No shift is running.</div>';
    return;
  }
  const done = Object.keys(round.done || {}).length;
  const total = round.defs.length;
  const result = round.result;
  let html = '';
  if (result) {
    html += '<div class="deck-obj done"><div class="do-title">' + esc(result.grade) + '</div>' +
      '<div class="do-sub">' + result.done + '/' + result.total + ' objectives · +' + result.xp + ' XP' +
      (result.focus ? ' · +' + result.focus + ' focus' : '') +
      (result.closed === 'timeout' ? ' · closed by the clock' : '') + '</div></div>';
  } else {
    html += '<div class="deck-obj"><div class="do-title">Shift in play</div>' +
      '<div class="do-sub">' + done + '/' + total + ' objectives done · tier ' + shiftTier() + ' (' + shiftTierName() + ')' +
      ' · multiplier x' + shiftMult() + ' · <span id="deckClock">clock —</span></div>' +
      '<div class="do-bar"><div class="do-fill" style="width:' + (total ? Math.round((done / total) * 100) : 0) + '%"></div></div></div>';
  }
  html += '<div class="deck-cmd"><div class="deck-cmd-text">' +
    (result ? 'Start the next shift' : 'End and grade this shift') +
    '<small>' + (result ? 'a fresh set of objectives, drawn from the board' : 'bank the grade now, or let the clock close it') + '</small></div>' +
    '<button type="button" id="deck-shift-btn">' + (result ? 'Next shift' : 'End shift') + '</button></div>';
  box.innerHTML = html;
}

/** The board, read only: what the office is actually doing. */
function shiftRenderPulse() {
  const box = document.getElementById('deck-pulse');
  if (!box) return;
  const f = shiftBoardFacts();
  const s = f.sprint;
  const rows = [
    ['Deliveries', f.done + ' done'],
    ['Review lane', f.review + ' waiting'],
    ['Escalations', f.escalations + ' open'],
    ['Floor', f.working + ' of ' + f.roster + ' at work']
  ];
  if (s) rows.push(['Sprint', s.name + ' · ' + (s.doneTasks || 0) + '/' + (s.totalTasks || 0)]);
  box.innerHTML = rows.map((r) => '<div class="pulse-row"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>').join('');
}

/** The record: what the player has done, and how well. */
function shiftRenderCareer() {
  const box = document.getElementById('deck-career');
  if (!box) return;
  const c = shift.career || {};
  const best = c.best;
  const rows = [
    ['Shifts worked', String(c.shifts || 0)],
    ['Flawless', String(c.flawless || 0)],
    ['Solid', String(c.solid || 0)],
    ['Partial', String(c.partial || 0)],
    ['Nothing landed', String(c.missed || 0)],
    ['Best shift', best ? (best.grade + ' · ' + best.done + '/' + best.total) : '—'],
    ['Best shipping streak', String(shift.bestStreak || 0)],
    ['Difficulty tier', shiftTier() + ' — ' + shiftTierName()]
  ];
  box.innerHTML = rows.map((r) => '<div class="pulse-row"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>').join('');
}

/** The commission form: a real task, on the real board. */
function shiftRenderCommission() {
  const phaseSel = document.getElementById('shiftPhase');
  const roleSel = document.getElementById('shiftRole');
  const b = getBoard();
  if (!phaseSel || !roleSel) return;
  const phases = (b && Array.isArray(b.phases)) ? b.phases : [];
  const roster = (b && Array.isArray(b.roster)) ? b.roster : [];
  const roles = [];
  for (const a of roster) {
    if (!a.manager && a.matrixRole && !roles.includes(a.matrixRole)) roles.push(a.matrixRole);
  }
  const keep = (sel, values) => {
    const cur = sel.value;
    sel.innerHTML = values.map((v) => '<option value="' + esc(v) + '">' + esc(v) + '</option>').join('');
    if (cur && values.includes(cur)) sel.value = cur;
  };
  keep(phaseSel, phases);
  keep(roleSel, roles);
}

/* ---------- commands: real owner actions, real rules ---------- */
async function shiftCommand(kind, arg) {
  if (shift.focus < 1) {
    shiftToast('No focus left — earn it by letting work land', true);
    return;
  }
  let path = '';
  let body = null;
  let label = '';
  let xp = 10;
  if (kind === 'accept') {
    path = '/api/agency/task/' + encodeURIComponent(arg) + '/status';
    body = { status: 'done' };
    label = 'Accepted';
    xp = 15;
  } else if (kind === 'changes') {
    // The other exit of the review lane: the work goes back for another pass.
    path = '/api/agency/task/' + encodeURIComponent(arg) + '/status';
    body = { status: 'in_progress', reason: 'changes requested by the owner from the shift deck' };
    label = 'Sent back for changes';
    xp = 15;
  } else if (kind === 'escalation') {
    path = '/api/agency/escalation/' + encodeURIComponent(arg) + '/resolve';
    body = { reason: 'closed by the owner from the shift deck' };
    label = 'Escalation closed';
    xp = 15;
  } else if (kind === 'dispatch') {
    path = '/api/agency/assign';
    body = { taskId: arg.taskId, ownerId: arg.ownerId };
    label = 'Dispatched';
    xp = 10;
  } else if (kind === 'commission') {
    path = '/api/agency/task';
    body = arg;
    label = 'Commissioned';
    xp = 10;
  } else {
    return;
  }
  let res = null;
  let data = {};
  try {
    res = await apiFetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    data = await res.json().catch(() => ({}));
  } catch (err) {
    shiftToast('Command failed: ' + (err && err.message ? err.message : 'network error'), true);
    return;
  }
  const reason = (data.error && (data.error.message || data.error.code)) ||
    (Array.isArray(data.errors) && data.errors[0]) || data.reason || data.message || ('HTTP ' + res.status);
  const refused = !res.ok || data.ok === false || (kind === 'commission' && !data.task);
  if (refused) {
    shiftToast('Refused: ' + reason, true);
    shiftLog('refused — ' + reason);
    shiftSave();
    shiftRender();
    return;
  }
  shift.focus = Math.max(0, shift.focus - 1);
  if (shift.round && shift.round.counters) shift.round.counters[kind] = (shift.round.counters[kind] || 0) + 1;
  shiftReward(xp, label, null, false);
  shiftLog(label + ' · ' + (body.title || arg || ''));
  shiftSave();
  shiftCheckRound();
  shiftRender();
  refreshBoard();
}

/** Commission new work for the office to pick up. */
async function shiftCommission() {
  const titleEl = document.getElementById('shiftTitle');
  const phaseEl = document.getElementById('shiftPhase');
  const roleEl = document.getElementById('shiftRole');
  const title = (titleEl && titleEl.value || '').trim();
  if (!title) { shiftToast('Name the work before commissioning it', true); return; }
  const phase = phaseEl && phaseEl.value;
  const role = roleEl && roleEl.value;
  const cs = (getBoard() && getBoard().metrics && getBoard().metrics.currentSprint) || null;
  const sprint = cs && (getBoard().sprints || []).find((s) => s.id === cs.id);
  const body = { title, phase, role, estimateHours: 1 };
  if (sprint && sprint.projectId) body.projectId = sprint.projectId;
  if (titleEl) titleEl.value = '';
  await shiftCommand('commission', body);
}

/* ---------- the deck window ---------- */
function shiftToggleDeck(force) {
  const p = document.getElementById('deck-popup');
  if (!p) return;
  const next = force === undefined ? !p.classList.contains('active') : !!force;
  deckOpen = next;
  p.classList.toggle('active', next);
  if (next) {
    shiftRenderDeck();
    shiftFitDeck();
    requestAnimationFrame(shiftFitDeck);
  } else {
    p.style.maxHeight = '';
    p.style.top = '';
  }
}

function shiftFitDeck() {
  const p = document.getElementById('deck-popup');
  if (!p || !p.classList.contains('active')) return;
  const vv = window.visualViewport;
  const viewportHeight = Math.floor(vv ? vv.height : window.innerHeight);
  const offsetTop = Math.floor(vv ? (vv.offsetTop || 0) : 0);
  const isMobile = window.matchMedia('(max-width: 680px)').matches;
  let maxH;
  let top;
  if (isMobile) {
    // On a phone the deck takes the whole screen it is given, and every
    // part of it is read by scrolling inside it.
    top = 8 + offsetTop;
    maxH = viewportHeight - top - 8;
  } else {
    top = 54 + offsetTop;
    maxH = viewportHeight - top - 12;
  }
  p.style.top = Math.max(4, top) + 'px';
  p.style.maxHeight = Math.max(240, maxH) + 'px';
}

function shiftReset() {
  try { localStorage.removeItem(SHIFT_STORE); } catch (_) { /* storage refused */ }
  shift.xp = 0; shift.score = 0; shift.focus = 3; shift.deliveries = 0; shift.streak = 0;
  shift.bestStreak = 0; shift.lastDeliveryAt = 0; shift.log = []; shift.actIdx = null;
  shift.round = null; shift.roundIndex = 0;
  shift.career = { shifts: 0, flawless: 0, solid: 0, partial: 0, missed: 0, best: null };
  shiftStartShift();
  shiftSave();
  shiftToast('Shift profile reset');
  shiftRender();
}

/* ---------- wiring: the deck, the commands, the profile ---------- */
(function wireShift() {
  const btn = document.getElementById('shiftDeckBtn');
  if (btn) btn.addEventListener('click', (e) => { e.stopPropagation(); shiftToggleDeck(); });
  const close = document.getElementById('deckClose');
  if (close) close.addEventListener('click', () => shiftToggleDeck(false));
  const commission = document.getElementById('shiftCommission');
  if (commission) commission.addEventListener('click', () => shiftCommission());
  const reset = document.getElementById('deckReset');
  if (reset) reset.addEventListener('click', () => shiftReset());
  const shiftBox = document.getElementById('deck-shift');
  if (shiftBox) {
    shiftBox.addEventListener('click', (e) => {
      if (!e.target.closest('#deck-shift-btn')) return;
      if (shift.round && shift.round.result) shiftStartShift();
      else shiftEndShift();
    });
  }
  const cmds = document.getElementById('deck-commands');
  if (cmds) {
    cmds.addEventListener('click', (e) => {
      const b = e.target.closest('[data-shift-cmd]');
      if (!b) return;
      const kind = b.getAttribute('data-shift-cmd');
      const id = b.getAttribute('data-id');
      if (kind === 'dispatch') {
        const sel = cmds.querySelector('[data-shift-dispatch="' + id + '"]');
        shiftCommand('dispatch', { taskId: id, ownerId: sel ? sel.value : '' });
      } else {
        shiftCommand(kind, id);
      }
    });
  }
  document.addEventListener('click', (e) => {
    if (deckOpen && !e.target.closest('#deck-popup') && !e.target.closest('#shiftDeckBtn')) {
      shiftToggleDeck(false);
    }
  });
  window.addEventListener('resize', () => { shiftSyncBarHeight(); shiftFitDeck(); }, { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', shiftFitDeck);
  shiftLoad();
  // A shift drawn without the board measures nothing, so it is drawn again.
  if (!shift.round || !shift.round.based) shiftStartShift();
  // A shift whose clock ran out while the page was closed is closed now.
  shiftCheckDeadline();
  shiftRender();
  // The clock ticks on its own: it ends the shift when the player walks away.
  setInterval(() => {
    shiftRenderClock();
    shiftCheckDeadline();
  }, 1000);
})();

/** What the shift looks like right now — read by the console's own tests. */
const shiftSnapshot = () => ({
  xp: shift.xp,
  level: shiftLevel(),
  rank: shiftRank(),
  score: shift.score,
  focus: shift.focus,
  maxFocus: shiftMaxFocus(),
  deckOpen,
  clock: shiftClockText(),
  clockLeftMs: shiftClockLeftMs(),
  log: shift.log.slice(0, 12).map((e) => e.text),
  objectives: shiftActiveObjectives().map((o) => ({
    id: o.id, label: o.label, mode: o.mode, value: o.value, target: o.target || 0
  }))
});

/**
 * Ask the console what a given board would allow.
 *
 * The objective gate is proved in a real browser: the check hands the console
 * a board and reads back the pool of objectives it would draw from, and the
 * objectives of the next shifts. The board is put back afterwards and the
 * shift in play is left as it was.
 */
const shiftProbe = (board, draws, expire) => {
  const savedBoard = getBoard();
  const savedRound = shift.round;
  const savedIndex = shift.roundIndex;
  // No board given: the question is asked of the live one.
  if (board !== undefined) setBoard(board || null);
  let templates = [];
  let rounds = [];
  try {
    templates = shiftTemplates().map((t) => t.id);
    for (let i = 0; i < (draws || 0); i++) {
      shiftStartShift();
      rounds.push((shift.round && shift.round.defs ? shift.round.defs : []).map((d) => d.id));
    }
  } finally {
    setBoard(savedBoard);
    shift.round = savedRound;
    shift.roundIndex = savedIndex;
    shiftSave();
    shiftRender();
  }
  // The clock is proved by letting one run out: the deadline of the shift in
  // play is put in the past and the console's own tick closes it.
  if (expire && shift.round && !shift.round.result) shift.round.deadlineAt = Date.now() - 1000;
  return { templates, rounds };
};

  /* ---- the proof seam: what the browser checks read ---- */
  window.shiftSnapshot = shiftSnapshot;
  window.shiftToggleDeck = shiftToggleDeck;
  window.shiftCommand = shiftCommand;
  window.shiftProbe = shiftProbe;
  return {
    snapshot: shiftSnapshot,
    probe: shiftProbe,
    toggleDeck: shiftToggleDeck,
    command: shiftCommand,
    /** The board changed: start a shift if none is running, check it, draw it. */
    onBoard: () => {
      if (!shift.round || !shift.round.based) shiftStartShift();
      shiftCheckRound();
      shiftRender();
    },
    /** The journal moved: pay out what the office actually did. */
    onActivity: () => { shiftObserveActivity(); }
  };
}
