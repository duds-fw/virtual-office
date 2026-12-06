'use strict';
/**
 * model-router.js — picks which model the office should use, and what to do
 * when a provider refuses.
 *
 * Policy (owner-set):
 *   1. Prefer the free OpenCode models (big-pickle, beam-free, ...).
 *   2. Fall back to MiniMax when the free provider is exhausted.
 *   3. If every candidate is exhausted, queue the work and resume when a
 *      provider comes back — never silently drop it, never spin.
 *
 * The router probes by creating a throwaway session on a candidate and asking
 * it for a fixed token. A candidate that answers is known-good.
 */

const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');

const OPENCODE_BIN = process.env.OPENCODE_BIN || '/root/.opencode/bin/opencode';

// The office root is owned by office-paths.js: it is the only module allowed
// to turn AGENCY_ROOT into a path. The router used to derive the root a
// second time, by its own rule — so a change to the owner's rule (the
// registry already has one: it follows the office tree, not the instance's)
// could leave the router reading the owner's model policy from a different
// tree than the office.
const { OFFICE_ROOT } = require('./office-paths');
const MODEL_POLICY_FILE = path.join(OFFICE_ROOT, 'config', 'model-policy.json');

/** Free first, paid last. */
const MODEL_POLICY = {
  free: [
    'ollama-cloud/beam',
    'ollama-cloud/gemma4:31b',
    'ollama-cloud/gpt-oss:20b',
    'ollama-cloud/gpt-oss:120b',
    'ollama-cloud/nemotron-3-super',
    'ollama-cloud/nemotron-3-ultra',
    'opencode/big-pickle',
    'opencode/beam-free',
    'opencode/glm-5.3-flash-free',
    'opencode/deepseek-v4.1-flash-free',
    'opencode/flint-40b-free',
    'opencode/mimo-v2.6-flash-free',
    'opencode/nemotron-3.5-lightning-free',
  ],
  // opencode-go models are covered by the owner's OpenCode Go subscription
  // (no per-call cost beyond the subscription), so they are the office's
  // primary, reliable workhorses. Listed under "paid" because they are not
  // zero-cost free-tier models; isFreeModel() returns false for them.
  paid: [
    'kiro/claude-haiku-4.5',
    'kiro/claude-sonnet-4.5',
    'opencode-go/minimax-m3.1-flash',
    'opencode-go/mimo-v2.6-flash',
    'opencode-go/glm-5.3-flash',
    'opencode-go/qwen3.8-max',
    'opencode-go/kimi-k3.1-pro',
    'opencode-go/gemini-4-argon',
    'opencode-go/gpt-5.6-luna',
    'opencode-go/qwen3.7-plus',
    'minimax-coding-plan/MiniMax-M3.1-Flash',
  ],
};

/** How long a failed candidate stays marked exhausted. */
const COOLDOWN_MS = 10 * 60 * 1000;

/**
 * How long a candidate stays out of the ladder after a TRANSIENT failure
 * (a timeout, "no response in time", anything that is neither a refusal nor
 * an explicit unavailability).
 *
 * One unlucky timeout used to park the office's only working free route for
 * COOLDOWN_MS — ten minutes of paying for a provider the office did not
 * need. A transient failure is not evidence that a route is dead, so it only
 * buys a short backoff: the route is retried long before the cooldown ends.
 */
const TRANSIENT_BACKOFF_MS = 60 * 1000;

/** Long cooldown for billing/subscription failures ("add credits", "subscribe").
 *  These need human action, so retrying every 10 min just wastes probes. */
const HARD_COOLDOWN_MS = 6 * 60 * 60 * 1000;

/** How long a candidate's health is trusted before it is probed again.
 *  Free models use this; paid/subscription use 30 min (see selectModel). */
const HEALTH_TTL_MS = 10 * 60 * 1000;

const state = {
  candidates: [],
  active: null,
  lastProbe: 0,
  lastError: null,
  consecutiveFailures: 0,
};

function now() { return Date.now(); }

function allCandidates() {
  return [...MODEL_POLICY.free, ...MODEL_POLICY.paid];
}

/**
 * The owner's model preference, read from config/model-policy.json (tracked in
 * the office repo) or from OFFICE_MODEL_PREFERENCE. A preferred model is tried
 * before the free-first ladder; the ladder still answers when it is down.
 * An unreadable or broken policy file must never blind the office, so it
 * falls back to the built-in free-first order.
 */
function loadPreference() {
  const env = process.env.OFFICE_MODEL_PREFERENCE;
  if (env && env.trim()) return env.split(',').map((s) => s.trim()).filter(Boolean);
  try {
    if (fs.existsSync(MODEL_POLICY_FILE)) {
      const raw = JSON.parse(fs.readFileSync(MODEL_POLICY_FILE, 'utf8'));
      const list = raw && Array.isArray(raw.prefer) ? raw.prefer : [];
      return list.map((s) => String(s).trim()).filter(Boolean);
    }
  } catch (e) {
    console.log(`[model-router] model policy file unreadable (${e.message}); using the built-in order`);
  }
  return [];
}

function ensureState() {
  if (!state.candidates.length) state.candidates = allCandidates().map(newCandidate);
  // A model named by the policy but missing from the built-in ladder is
  // still a candidate: the owner asked for it. This holds on the first call
  // too — a policy model that is not in the ladder used to join only after a
  // later call, so the first tick of a fresh process ignored it.
  for (const key of loadPreference()) {
    if (!state.candidates.some((c) => c.key === key)) state.candidates.push(newCandidate(key));
  }
}

function newCandidate(key) {
  const [providerID, modelID] = key.split('/');
  return {
    key, providerID, modelID,
    healthy: null,          // null = unknown
    lastChecked: 0,
    exhaustedUntil: 0,
    lastError: null,
    served: 0,
    failures: 0,
  };
}

function candidate(key) {
  ensureState();
  return state.candidates.find((c) => c.key === key);
}

function runApi(args, timeoutMs = 90000) {
  return new Promise((resolve) => {
    execFile(OPENCODE_BIN, args, { timeout: timeoutMs, maxBuffer: 8 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) return resolve({ ok: false, error: (stderr || err.message || '').slice(0, 240) });
      try { resolve({ ok: true, json: JSON.parse(stdout) }); }
      catch (e) { resolve({ ok: false, error: 'unparseable: ' + String(stdout).slice(0, 140) }); }
    });
  });
}

/** Does a failure look like a provider refusing to serve? */
function isQuotaError(message) {
  return /usage limit|quota|credits?|subscribe|insufficient|free usage/i.test(String(message || ''));
}

/** The model or provider says it is not available to serve. */
function isUnavailableError(message) {
  return /\bunavailable\b|not available|no such model|model not found|does not exist/i.test(String(message || ''));
}

/**
 * The office's own opencode CLI could not be reached, or the office's own
 * probe budget ran out. This is a fault of this host, not of the provider:
 * the model was never proven bad.
 *
 * Only the CLI being unreachable counts. A reset or a hung-up socket is a
 * broken route to a provider, not proof that this host is down: it is a
 * transient failure of that candidate, not a local one.
 */
function isLocalError(message) {
  return /could not reach server|econnrefused|connection refused/i
    .test(String(message || ''));
}

/**
 * Classify a failure into the four kinds the router acts on.
 *
 *   quota      — the provider account refused; every model of that provider
 *                is spent for COOLDOWN_MS.
 *   unavailable— the model or provider is explicitly unavailable; only that
 *                candidate is out for COOLDOWN_MS.
 *   local      — the office's own CLI was unreachable; nothing is exhausted
 *                and the candidate's health is left alone.
 *   transient  — everything else, including a timeout; only that candidate is
 *                out, for TRANSIENT_BACKOFF_MS.
 */
function classifyFailure(message) {
  const m = String(message || '');
  if (isQuotaError(m)) return 'quota';
  if (isUnavailableError(m)) return 'unavailable';
  if (isLocalError(m)) return 'local';
  return 'transient';
}

/**
 * Apply a classified failure to the ladder and report which kind it was.
 *
 * The effect of a kind is the only thing that decides how long a route is out
 * of the ladder:
 *   quota      → every model of the provider, for COOLDOWN_MS
 *   unavailable→ that one candidate, for COOLDOWN_MS
 *   local      → nothing at all (the office's own CLI failed)
 *   transient  → that one candidate, for TRANSIENT_BACKOFF_MS
 */
function noteFailure(key, message) {
  const kind = classifyFailure(message);
  const c = candidate(key);
  if (!c) return kind;
  if (kind === 'quota') {
    const billing = /credits|subscribe|plans|billing/i.test(String(message || ''));
    const cooldown = billing ? HARD_COOLDOWN_MS : COOLDOWN_MS;
    const until = now() + cooldown;
    for (const x of state.candidates) {
      if (x.providerID === c.providerID && x.exhaustedUntil < until) x.exhaustedUntil = until;
    }
  } else if (kind === 'unavailable') {
    const until = now() + COOLDOWN_MS;
    if (c.exhaustedUntil < until) c.exhaustedUntil = until;
  } else if (kind === 'transient') {
    const until = now() + TRANSIENT_BACKOFF_MS;
    if (c.exhaustedUntil < until) c.exhaustedUntil = until;
  }
  // kind === 'local': the office's own CLI failed; no candidate is exhausted.
  return kind;
}

/**
 * Bookkeeping for a failed probe.
 *
 * Every kind of failure keeps the existing bookkeeping (lastChecked,
 * lastError, failures++) — and marks the candidate unhealthy — except a
 * local one. A local failure is the office's own CLI being unreachable: it
 * says nothing about the model, so the candidate's health flag is left alone
 * and no candidate is exhausted.
 */
function recordProbeFailure(c, message) {
  const msg = String(message || '').slice(0, 200);
  const kind = noteFailure(c.key, msg);
  if (kind !== 'local') c.healthy = false;
  c.lastChecked = now();
  c.lastError = msg;
  c.failures++;
  return kind;
}

/** Probe one candidate end to end: create a session, ask, read the answer.
 *
 * The reply window used to be 20 seconds (8 polls of 2.5s). That is shorter
 * than a busy model takes to answer, so working models were declared dead
 * with "no response in time" and the office fell back to a paid provider it
 * did not need. The window is now a minute, and the whole ladder is probed
 * inside a total budget so one slow candidate cannot hold the tick.
 */
const PROBE_REPLY_WINDOW_MS = 60000;
const PROBE_POLL_MS = 2500;
const PROBE_TOTAL_BUDGET_MS = 120000;

async function probeCandidate(c, { deadline = 0 } = {}) {
  const created = await runApi(['api', 'session.create', '--data', JSON.stringify({
    title: 'router-probe', model: { providerID: c.providerID, id: c.modelID },
  })], 30000);
  if (!created.ok || !created.json || !created.json.data) {
    recordProbeFailure(c, created.error || 'session create failed');
    return c;
  }
  const sessionID = created.json.data.id;
  await runApi(['api', 'session.prompt', '--param', `sessionID=${sessionID}`, '--data',
    JSON.stringify({ text: 'reply with exactly: ROUTER_OK' })], 60000);

  const polls = Math.max(1, Math.floor(PROBE_REPLY_WINDOW_MS / PROBE_POLL_MS));
  for (let i = 0; i < polls; i++) {
    if (deadline && Date.now() > deadline) {
      // The office's own budget ran out. It is a timeout, so it is treated
      // like any other transient failure: one short backoff, not a long
      // exclusion of a route that may be perfectly good.
      recordProbeFailure(c, 'probe budget exhausted');
      return c;
    }
    await new Promise((r) => setTimeout(r, PROBE_POLL_MS));
    const msgs = await runApi(['api', 'session.message.list', '--param', `sessionID=${sessionID}`, '--param', 'limit=6'], 20000);
    const list = (msgs.json && (msgs.json.data || msgs.json.messages)) || [];
    const assistant = list.filter((m) => m.type === 'assistant').pop();
    if (!assistant) continue;
    if (assistant.error) {
      recordProbeFailure(c, assistant.error.message || '');
      return c;
    }
    const text = (assistant.content || []).filter((x) => x.type === 'text').map((x) => x.text).join(' ');
    if (text.includes('ROUTER_OK')) {
      c.healthy = true;
      c.lastChecked = now();
      c.lastError = null;
      c.served++;
      return c;
    }
  }
  recordProbeFailure(c, 'no response in time');
  return c;
}

/**
 * Record a provider-level refusal.
 *
 * The quota belongs to the account, not to the model: one model answering
 * "usage limit reached" means every model on that provider is spent.
 * Tracking it per model left the office probing seven dead free models, one
 * per tick, while a working paid route sat unused behind them.
 *
 * Returns true when the refusal was a quota refusal.
 */
function noteRefusal(key, message) {
  const c = candidate(key);
  if (!c || classifyFailure(message) !== 'quota') return false;
  noteFailure(key, message);
  return true;
}

/**
 * Find a model that can serve right now.
 * Returns { model, key, providerID, modelID, degraded } or null when every
 * candidate is exhausted.
 */
async function selectModel({ probe = true, probeFn = null } = {}) {
  ensureState();
  const nowTs = now();

  // Candidates not in cooldown, preferred first, then free, then paid.
  const pref = loadPreference();
  const prefRank = (key) => {
    const i = pref.indexOf(key);
    return i === -1 ? pref.length : i;
  };
  const ordered = state.candidates
    .filter((c) => c.exhaustedUntil <= nowTs)
    .sort((a, b) => {
      const prefA = prefRank(a.key);
      const prefB = prefRank(b.key);
      if (prefA !== prefB) return prefA - prefB;
      const freeA = MODEL_POLICY.free.includes(a.key) ? 0 : 1;
      const freeB = MODEL_POLICY.free.includes(b.key) ? 0 : 1;
      if (freeA !== freeB) return freeA - freeB;
      return a.failures - b.failures;
    });

  // One budget for the whole ladder. A tick must reach the paid fallback in
  // time to do anything, so probing cannot run away.
  const deadline = nowTs + PROBE_TOTAL_BUDGET_MS;

  for (const c of ordered) {
    // A provider that refused mid-ladder takes its other models with it:
    // the quota belongs to the account. Probing them again is the same call
    // to the same dead account, and it spends the budget the paid fallback
    // needs.
    if (c.exhaustedUntil > now()) continue;
    if (!probe && c.healthy === true) {
      state.active = c.key;
      return { ...c, degraded: !MODEL_POLICY.free.includes(c.key) };
    }
    // Health is trusted for a short window. Re-probing the whole ladder on
    // every tick is what turned one unlucky probe into a blind office.
    // Subscription/paid models are cached longer than free ones: they are
    // reliable, so re-probing them every 5 minutes only spends quota.
    const healthTtl = (MODEL_POLICY.free.includes(c.key)) ? HEALTH_TTL_MS : (30 * 60 * 1000);
    if (c.healthy === true && nowTs - c.lastChecked < healthTtl) {
      state.active = c.key;
      return { ...c, degraded: !MODEL_POLICY.free.includes(c.key), trusted: true };
    }
    // The paid fallback gets its own budget. The free models may spend the
    // whole probe window; if they do, the one route that can still serve must
    // still be tried, or the office sits blind next to a working route.
    const paid = !MODEL_POLICY.free.includes(c.key);
    // The free models share one budget. Once it is spent the remaining free
    // candidates are skipped — they are not probed and not marked failed,
    // because the office ran out of time, not the provider.
    if (!paid && Date.now() > deadline) continue;
    const probeDeadline = paid ? now() + PROBE_TOTAL_BUDGET_MS : deadline;
    const r = await (probeFn || probeCandidate)(c, { deadline: probeDeadline });
    if (r.healthy) {
      state.active = r.key;
      return { ...r, degraded: !MODEL_POLICY.free.includes(r.key) };
    }
    if (Date.now() > deadline && !paid) break;
  }

  // Last resort: the ladder could not be verified inside the budget. Rather
  // than blinding the office, try a candidate that has served before. If the
  // provider really is down the tick fails and is queued, so nothing is lost.
  const recent = state.candidates
    .filter((c) => c.served > 0 && c.exhaustedUntil <= nowTs && nowTs - c.lastChecked < 60 * 60 * 1000)
    .sort((a, b) => {
      const prefA = prefRank(a.key);
      const prefB = prefRank(b.key);
      if (prefA !== prefB) return prefA - prefB;
      const freeA = MODEL_POLICY.free.includes(a.key) ? 0 : 1;
      const freeB = MODEL_POLICY.free.includes(b.key) ? 0 : 1;
      if (freeA !== freeB) return freeA - freeB;
      return a.failures - b.failures;
    })[0];
  if (recent) {
    state.active = recent.key;
    return { ...recent, degraded: !MODEL_POLICY.free.includes(recent.key), unverified: true };
  }

  state.active = null;
  return null;
}

/** The model the office should use right now, without probing. */
function currentModel() {
  ensureState();
  const c = state.active ? candidate(state.active) : null;
  if (c && c.healthy) return { ...c, degraded: !MODEL_POLICY.free.includes(c.key) };
  return null;
}

/** Snapshot for the office UI / API. */
function status() {
  ensureState();
  const nowTs = now();
  return {
    policy: { free: MODEL_POLICY.free, paid: MODEL_POLICY.paid },
    preferred: loadPreference(),
    active: state.active,
    candidates: state.candidates.map((c) => ({
      key: c.key,
      providerID: c.providerID,
      modelID: c.modelID,
      free: MODEL_POLICY.free.includes(c.key),
      healthy: c.healthy,
      exhausted: c.exhaustedUntil > nowTs,
      exhaustedForMs: Math.max(0, c.exhaustedUntil - nowTs),
      lastChecked: c.lastChecked,
      lastError: c.lastError,
      served: c.served,
      failures: c.failures,
    })),
    lastError: state.lastError,
  };
}

/** Record that a model served (or failed) during real use. */
function recordOutcome(key, ok, error) {
  const c = candidate(key);
  if (!c) return;
  c.lastChecked = now();
  if (ok) {
    c.healthy = true;
    c.failures = 0;
    c.served++;
    return;
  }
  const msg = String(error || '').slice(0, 200);
  const kind = noteFailure(c.key, error);
  // A local failure is the office's own CLI failing: it says nothing about
  // the model, so the candidate keeps its health flag.
  if (kind !== 'local') c.healthy = false;
  c.failures++;
  c.lastError = msg;
}

/**
 * Create a session pinned to a model. The model must be passed at creation —
 * per-prompt model overrides are ignored by the server.
 */
async function createSession({ title, modelKey, cwd = '/home/opencode' }) {
  const c = candidate(modelKey);
  const model = c ? { providerID: c.providerID, id: c.modelID } : { providerID: 'opencode', id: 'big-pickle' };
  const r = await runApi(['api', 'session.create', '--data', JSON.stringify({ title, model })]);
  if (!r.ok || !r.json || !r.json.data) {
    return { ok: false, error: r.error || 'session create failed' };
  }
  return { ok: true, sessionID: r.json.data.id, model: r.json.data.model };
}

/** Force a candidate into an exhausted state — used to verify the queue path. */
function simulateExhausted(key, ms = COOLDOWN_MS) {
  const c = candidate(key);
  if (!c) return false;
  c.healthy = false;
  c.exhaustedUntil = now() + ms;
  c.lastChecked = now();
  c.lastError = 'simulated exhaustion (test)';
  state.active = null;
  return true;
}

/**
 * Record a candidate's state without talking to a provider.
 * Used to verify the selection rules — the trust window, the cooldown, the
 * fallback — without waiting on a live model.
 */
function simulateOutcome(key, patch = {}) {
  const c = candidate(key);
  if (!c) return false;
  Object.assign(c, patch);
  return true;
}

/** Forget what the router has learned. Used between test cases. */
function resetState() {
  state.candidates = [];
  state.active = null;
  state.lastError = null;
  ensureState();
}

/** Clear a simulated exhaustion so the recovery path can be verified. */
function clearExhaustion(key) {  const c = candidate(key);
  if (!c) return false;
  c.exhaustedUntil = 0;
  c.healthy = null;       // unknown again — the next probe decides
  c.lastError = null;
  return true;
}

function isFreeModel(key) { return Array.isArray(MODEL_POLICY.free) && MODEL_POLICY.free.includes(key); }

module.exports = {
  MODEL_POLICY,
  COOLDOWN_MS,
  TRANSIENT_BACKOFF_MS,
  HEALTH_TTL_MS,
  noteRefusal,
  noteFailure,
  classifyFailure,
  isFreeModel,
  PROBE_TOTAL_BUDGET_MS,
  selectModel,
  currentModel,
  status,
  recordOutcome,
  createSession,
  probeCandidate,
  isQuotaError,
  simulateExhausted,
  clearExhaustion,
  simulateOutcome,
  resetState,
};
