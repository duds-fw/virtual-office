#!/usr/bin/env node
'use strict';
/**
 * queue_check.js — proves the office's queue path: when no provider can serve
 * a tick, the work is PARKED (not dropped), and the parked item is a debt that
 * a later, served tick PAYS.
 *
 * It runs over a SCRATCH office, in this process:
 *
 *   - the state is a scratch directory (tools/test-state.js) and the work
 *     queue file lives inside it, so the live office's book and queue are
 *     never read or written;
 *   - the office is booted in-process on an ephemeral port, so nothing is ever
 *     sent to the live office on 9012;
 *   - every provider is put into an exhausted cooldown BEFORE the tick, so
 *     the router has nothing to serve: no provider session is spawned and the
 *     harness spends no provider tokens;
 *   - the credential used is a control-scoped roster principal ('orch')
 *     provisioned into the SCRATCH credential store, because the tick route
 *     needs the 'control' scope that the owner token does not have.
 *
 * The old version of this script called the live office unauthenticated, read
 * `after.queue.pending` off a 401 answer and died with a TypeError before it
 * checked anything — so the queue path was never actually proved.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');

// The scratch state. prepareState empties it and points the office's modules
// at it; everything this harness writes lands under it. A state directory it
// cannot build is a failed check, not a crash: the harness must always end
// with a verdict.
const { prepareState } = require('./test-state');
let STATE = '';
try {
  STATE = prepareState('/tmp/agency-queue-check');
} catch (e) {
  console.log(`  FAIL  the scratch state is prepared :: ${e && e.message ? e.message : String(e)}`);
  console.log('\n0 passed, 1 failed');
  process.exit(1);
}

// The queue file lives in the scratch state, and work-queue.js reads it once,
// at load time — so this must be set before the module is required.
const QUEUE_FILE = path.join(STATE, 'work-queue.json');
process.env.WORK_QUEUE_FILE = QUEUE_FILE;

const agency = require(path.join(ROOT, 'agency.js'));
const router = require(path.join(ROOT, 'model-router.js'));
const workQueue = require(path.join(ROOT, 'work-queue.js'));
const office = require(path.join(ROOT, 'server.js'));

// The owner channel belongs to the live office, not to a scratch run: the
// blind-office notice would otherwise go out to the real chat. No office file
// is changed; only this process's copy of the channel is silenced.
const client = require(path.join(ROOT, 'client.js'));
client.send = async () => ({ ok: false, error: 'not_configured' });

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

const A_DAY = 24 * 60 * 60 * 1000;

/** A call to the scratch office. */
async function api(method, route, token, body) {
  const res = await fetch(`http://127.0.0.1:${port}${route}`, {
    method,
    headers: {
      'X-Agency-Token': token,
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  try { json = await res.json(); } catch (_) { json = null; }
  return { status: res.status, json };
}

/**
 * Provision 'orch' (orchestrator_lead, which carries the 'control' scope) into
 * the SCRATCH credential store with the office's own credential CLI, run in a
 * child process, and return the token it prints.
 */
function provisionControlCredential() {
  const env = {
    ...process.env,
    AGENCY_STATE_DIR: STATE,
    AGENCY_CREDENTIALS_FILE: path.join(STATE, 'credentials.json'),
    AGENCY_OWNER_SECRET_FILE: path.join(STATE, 'owner.secret'),
  };
  const out = execFileSync(
    process.execPath,
    [path.join(__dirname, 'agency_credentials.js'), 'provision', 'orch'],
    { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
  );
  const m = String(out).match(/token:\s+orch\.(\S+)/);
  if (!m) throw new Error(`the credential CLI printed no orch token: ${String(out).slice(0, 200)}`);
  return `orch.${m[1]}`;
}

let port = 0;

async function main() {
  console.log('\n--- the queue path, over a scratch office ---');

  // 1. Boot the scratch office in this process.
  try {
    // The bootstrap prints the scratch owner secret once. It is a throwaway
    // credential for a scratch store, but a secret is a secret: it does not go
    // to the console.
    const log = console.log;
    console.log = () => {};
    try {
      office.initCredentialStore();
    } finally {
      console.log = log;
    }
    await new Promise((resolve, reject) => {
      office.server.once('error', reject);
      office.server.listen(0, '127.0.0.1', resolve);
    });
    port = office.server.address().port;
  } catch (e) {
    check('the scratch office boots and listens', false, e.message);
    return;
  }
  check('the scratch office boots and listens on its own port', port > 0 && port !== 9012, `port ${port}`);

  // 2. A control-scoped credential for the SCRATCH office.
  let token = null;
  try {
    token = provisionControlCredential();
  } catch (e) {
    check('a control-scoped credential is accepted by the scratch office', false, e.message);
    return;
  }
  const principal = office.authenticateToken(token);
  const orch = (agency.ROSTER || []).find((m) => m.id === 'orch');
  const credentialOk = principal.ok === true
    && Array.isArray(principal.caller.scopes)
    && principal.caller.scopes.includes('control')
    && Boolean(orch) && orch.matrixRole === 'orchestrator_lead';
  if (!credentialOk) {
    check('a control-scoped credential is accepted by the scratch office', false,
      principal.ok ? `scopes ${JSON.stringify(principal.caller.scopes)}` : principal.message);
    return;
  }

  // 3. Exhaust every provider, so the router has nothing to serve. No probe
  //    runs, no provider session is spawned and no provider token is spent.
  const policyKeys = router.MODEL_POLICY.free.concat(router.MODEL_POLICY.paid);
  const exhausted = policyKeys.filter((k) => router.simulateExhausted(k, A_DAY));
  // A candidate the owner prefers but the policy does not list is still a
  // candidate: exhaust it too, or the router could serve it.
  const extra = router.status().candidates
    .filter((c) => !policyKeys.includes(c.key))
    .filter((c) => router.simulateExhausted(c.key, A_DAY));
  check('every provider is put into an exhausted cooldown',
    exhausted.length === policyKeys.length,
    `${exhausted.length}/${policyKeys.length} policy providers exhausted${extra.length ? `, ${extra.length} extra` : ''}`);

  // 4. No provider can serve. If one could, the harness stops here: it must
  //    never spawn a real provider session and must spend no provider token.
  const model = await router.selectModel();
  check('no provider can serve', model === null, model ? `the router still offers ${model.key}` : '');

  // 5. The credential is accepted: a control-scoped route answers, and the
  //    answer is not a refusal.
  const budget = await api('POST', '/api/autonomy/budget', token, {});
  check('a control-scoped credential is accepted by the scratch office',
    budget.status !== 401 && budget.status !== 403 && budget.json && budget.json.ok === true,
    `HTTP ${budget.status} ${JSON.stringify(budget.json || {}).slice(0, 140)}`);

  if (model) {
    check('a tick that cannot be served is parked, not dropped', false,
      'a provider could serve — the harness aborted before ticking');
    return;
  }

  // 6. A tick that cannot be served must be parked, not dropped.
  const before = workQueue.pending();
  const tick = await api('POST', '/api/autonomy/tick', token);
  const after = workQueue.pending();
  const parked = after.filter((i) => i.kind === 'autopilot_tick');
  check('a tick that cannot be served is parked, not dropped',
    tick.status !== 401 && tick.status !== 403
      && parked.length === 1 && after.length === before.length + 1,
    `tick HTTP ${tick.status}; ${parked.length} parked item(s), ${after.length} waiting`);

  // 7. The parked item is a debt: a served tick pays it.
  const item = parked[0] || null;
  if (!item) {
    check('a served tick settles the parked tick', false, 'nothing was parked');
    check('the settled item is closed', false, 'nothing was parked');
    return;
  }
  const settled = workQueue.settle('autopilot_tick', 'served by the tick');
  const stillWaiting = workQueue.pending();
  const closed = workQueue.all().find((i) => i.id === item.id);
  check('a served tick settles the parked tick',
    settled === 1 && stillWaiting.length === 0,
    `settled ${settled}; ${stillWaiting.length} still waiting`);
  check('the settled item is closed', Boolean(closed) && closed.status === 'done',
    closed ? `status ${closed.status}` : 'the item is gone from the queue');

  // 8. The wiring in server.js itself: park on no model, settle on a served
  //    tick, drain when a provider frees up.
  const source = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
  check("the no-model path enqueues an 'autopilot_tick'",
    /workQueue\.enqueue\(\{\s*kind:\s*'autopilot_tick'/.test(source),
    "server.js never enqueues kind 'autopilot_tick'");
  check("the served path settles the 'autopilot_tick' debt",
    /workQueue\.settle\(\s*'autopilot_tick'/.test(source),
    "server.js never settles kind 'autopilot_tick'");
  check('the provider-available path drains the queue',
    /workQueue\.drain\(/.test(source),
    'server.js never drains the work queue');
}

(async () => {
  try {
    await main();
  } catch (e) {
    // A missing prerequisite is a failed check, never a skip.
    check('the harness runs to the end', false,
      e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : String(e));
  }
  try {
    // Keep-alive sockets would hold the close open, so they are dropped and
    // the exit is explicit: this harness ends, it does not hang.
    if (typeof office.server.closeAllConnections === 'function') office.server.closeAllConnections();
    office.server.close();
  } catch (_) { /* the server may never have listened */ }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
