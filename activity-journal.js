'use strict';
/**
 * activity-journal.js — the office's append-only activity journal.
 *
 * The engine records what it did at the moment it did it (D9.3). Nothing is
 * reconstructed later from a chat transcript, and nothing is ever rewritten:
 * the file grows by exactly one line per event, and it survives a restart.
 *
 * The journal is deliberately separate from state/agency.json, which the
 * server owns and rewrites in memory. The journal is the office's record;
 * agency.json is the office's working state.
 *
 * Subscribers (pub/sub) may listen to appends; append() returns immediately
 * and notifies on the next tick so producers are never blocked by consumers.
 */
const fs = require('fs');
const path = require('path');
// The journal lives in the office's state directory, which office-paths.js
// owns: the engine, the server and the harness read the same directory.
const { STATE_DIR } = require('./office-paths');

const FILE = path.join(STATE_DIR, 'activity.jsonl');

/**
 * How many entries the journal keeps parsed in memory.
 *
 * The journal is append-only and permanent, and the console polls it every
 * seven seconds. Serving it meant reading the whole file, parsing every line
 * and sending every entry — 10,255 entries and 2.34 MB at the measurement,
 * growing by one line per event, forever. The tail is what the office can
 * serve without reading the file again; the file stays the record.
 */
const WINDOW = 5000;

/** The parsed tail of the journal, loaded once per process. */
let tail = null;
/** The index of tail[0] within the journal. */
let tailStart = 0;
/** How many entries the journal holds. */
let total = 0;
/** The size of the journal file as this process last saw it. */
let fileBytes = -1;

/** The events the office writes. */
const EVENT = {
  BOARD: 'board.change',
  TASK_STATUS: 'task.status',
  GATE_APPROVED: 'gate.approved',
  ESCALATION_RAISED: 'escalation.raised',
  ESCALATION_RESOLVED: 'escalation.resolved',
  DELEGATION_OPENED: 'delegation.opened',
  DELEGATION_CLOSED: 'delegation.closed',
  SUBAGENT_SPAWNED: 'subagent.spawned',
  SUBAGENT_REAPED: 'subagent.reaped',
  SESSION_INTERRUPTED: 'session.interrupted',
  PROVIDER_UNHEALTHY: 'provider.unhealthy',
  PROVIDER_RECOVERED: 'provider.recovered',
  BUDGET_EXHAUSTED: 'budget.exhausted',
};

const subscribers = new Set();

function subscribe(listener) {
  if (typeof listener !== 'function') {
    throw new TypeError('activity subscriber must be a function');
  }
  subscribers.add(listener);
  let active = true;
  return function unsubscribe() {
    if (!active) return;
    active = false;
    subscribers.delete(listener);
  };
}

function append(type, payload = {}) {
  const entry = { at: Date.now(), type, ...payload };
  // The tail has to know the journal as it was before this entry is written.
  ensureTail();
  try {
    fs.mkdirSync(STATE_DIR, { recursive: true });
    fs.appendFileSync(FILE, JSON.stringify(entry) + '\n');
  } catch (e) {
    // The journal must never take the office down with it.
  }
  total += 1;
  tail.push(entry);
  if (tail.length > WINDOW) {
    tail.shift();
    tailStart += 1;
  }
  fileBytes = fileSize();
  process.nextTick(() => {
    for (const listener of Array.from(subscribers)) {
      try { listener(entry); } catch (e) { /* a subscriber must not break others */ }
    }
  });
  return entry;
}

function read() {
  let raw = '';
  try { raw = fs.readFileSync(FILE, 'utf8'); } catch (e) { return []; }
  const out = [];
  for (const line of raw.split('\n')) {
    if (!line.trim()) continue;
    try { out.push(JSON.parse(line)); } catch (e) { /* a torn line is skipped */ }
  }
  return out;
}

/**
 * The parsed tail of the journal, loaded once per process.
 *
 * The file is the record and stays the record; this is the office's memory of
 * the end of it, so that a client asking for what is new is answered without
 * the file being read again.
 */
function ensureTail() {
  if (tail) { syncIfChanged(); return; }
  const all = read();
  total = all.length;
  tail = all.slice(Math.max(0, total - WINDOW));
  tailStart = total - tail.length;
  fileBytes = fileSize();
}

/** The size of the journal file, or 0 when there is none. */
function fileSize() {
  try { return fs.statSync(FILE).size; } catch (e) { return 0; }
}

/**
 * Re-read the journal when the file changed behind this process's back.
 *
 * The office writes its journal from one process, so the tail stays right on
 * its own. Another writer — a harness that shares the state directory, a
 * second office — makes the file longer than this process knows, and then the
 * tail is stale: the entries it holds are not the entries the file has. The
 * size is the cheap tell that the file moved.
 */
function syncIfChanged() {
  const size = fileSize();
  if (size === fileBytes) return;
  const all = read();
  total = all.length;
  tail = all.slice(Math.max(0, total - WINDOW));
  tailStart = total - tail.length;
  fileBytes = size;
}

/** How many entries the journal holds. */
function count() {
  ensureTail();
  return total;
}

/**
 * The entries a client has not seen yet.
 *
 * `cursor` is how many entries the client already holds. The journal only
 * grows, so the answer is the entries after that point and nothing else —
 * the console asks every seven seconds, and it should not be handed the whole
 * record every time.
 *
 * `reset` is true when the journal is shorter than the cursor: it was
 * rotated, and the client holds entries this journal does not have, so it
 * must take what it gets as the whole journal.
 */
function since(cursor) {
  ensureTail();
  const want = Number(cursor);
  if (!Number.isFinite(want) || want < 0) return { entries: read(), count: total, reset: false };
  if (want > total) return { entries: read(), count: total, reset: true };
  if (want >= tailStart) return { entries: tail.slice(want - tailStart), count: total, reset: false };
  // The client is older than the tail: the file is read for it.
  const all = read();
  return { entries: all.slice(want), count: all.length, reset: false };
}

/** The last n entries, newest first. */
function recent(n = 50) {
  const all = read();
  return all.slice(Math.max(0, all.length - n)).reverse();
}

module.exports = { FILE, EVENT, append, read, tail: recent, since, count, subscribe };