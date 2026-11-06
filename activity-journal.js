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
  try {
    fs.mkdirSync(STATE_DIR, { recursive: true });
    fs.appendFileSync(FILE, JSON.stringify(entry) + '\n');
  } catch (e) {
    // The journal must never take the office down with it.
  }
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

function tail(n = 50) {
  const all = read();
  return all.slice(Math.max(0, all.length - n)).reverse();
}

module.exports = { FILE, EVENT, append, read, tail, subscribe };