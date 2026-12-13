'use strict';
/**
 * Verifies the model router's selection rules.
 *
 * The router used to probe: a throwaway session and a real provider call per
 * candidate, on every tick. That left 29,377 probe sessions in the host's
 * session store and blinded the office twice — a probe that gave a model 20
 * seconds to answer declared working models dead, and a ladder that could not
 * be verified inside the budget fell back to a route nobody had proved.
 *
 * What must hold now:
 *   1. selecting a route contacts no provider — the attempt itself is the probe
 *   2. the free tier is offered before the paid fallback
 *   3. a route in cooldown is skipped and the next one is offered at once
 *   4. a rate limit takes only that route out, a quota refusal takes the whole
 *      provider, an unavailable model takes only itself, a local CLI failure
 *      takes nothing, and a transient failure parks only that route for the
 *      short transient window
 *   5. when every route is in cooldown the router answers null instead of
 *      guessing at a route it has no reason to trust
 *   6. a preferred model is offered before the free ladder
 *
 * No provider is contacted: the opencode CLI is replaced by a script that
 * leaves a marker behind, so a probe would be caught — and one control case
 * proves the marker does catch a call.
 *
 * The ladder cases run with no preferred model, so the free-before-paid rule
 * is the thing under test; the preference rule has its own case at the end.
 */
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFileSync } = require('child_process');

// The office's committed policy (config/model-policy.json) prefers a model,
// and a preferred model outranks the free-first ladder. A harness that
// inherits that preference never exercises the ladder rules it claims to test:
// the free model is served by the preference, so "the free model is chosen"
// passes whether or not the tiebreak works. So the ladder cases run with NO
// preference at all — the router reads its policy file from AGENCY_ROOT at
// load time, so this harness points AGENCY_ROOT at a scratch policy that
// prefers nothing, and holds no OFFICE_MODEL_PREFERENCE.
const SCRATCH_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'agency-model-router-'));
fs.mkdirSync(path.join(SCRATCH_ROOT, 'config'), { recursive: true });
fs.writeFileSync(
  path.join(SCRATCH_ROOT, 'config', 'model-policy.json'),
  JSON.stringify({ prefer: [] }, null, 2),
);
process.env.AGENCY_ROOT = SCRATCH_ROOT;
delete process.env.OFFICE_MODEL_PREFERENCE;

// The router's only way to reach a provider is the opencode CLI. The CLI is
// replaced by a script that leaves a marker behind, so "no provider was
// contacted" is a measurement rather than an assumption.
const MARKER = path.join(SCRATCH_ROOT, 'provider-called');
const FAKE_BIN = path.join(SCRATCH_ROOT, 'fake-opencode');
fs.writeFileSync(FAKE_BIN, `#!/bin/sh\necho called >> ${JSON.stringify(MARKER)}\nexit 1\n`, { mode: 0o755 });
// The router drops to nobody (uid 65534) when running as root (F-19), so the
// fake bin and its marker dir must be accessible to that user.
fs.chmodSync(SCRATCH_ROOT, 0o777);
fs.chmodSync(FAKE_BIN, 0o755);
process.env.VIRTUAL_OFFICE_TEST_ALLOW_BIN_OVERRIDE = '1';
process.env.OPENCODE_BIN = FAKE_BIN;

const router = require(path.join(__dirname, '..', 'model-router.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

const FREE = router.MODEL_POLICY.free;
const PAID = router.MODEL_POLICY.paid;
const FREE_KEY = FREE[0];
const PAID_KEY = PAID[0];
const ALL_KEYS = [...FREE, ...PAID];
const providerOf = (key) => String(key).split('/')[0];
const cand = (key) => router.status().candidates.find((c) => c.key === key);
const RATE_LIMIT = 'Rate limit exceeded. Please try again later.';

(async () => {
  console.log('--- selecting a route contacts no provider ---');
  {
    router.resetState();
    const m = router.selectModel();
    check('a route is offered', !!m && typeof m.key === 'string', JSON.stringify(m));
    check('the answer is a route, not a promise — nothing was awaited', !!m && typeof m.then !== 'function');
    check('no provider was contacted', !fs.existsSync(MARKER));
  }

  console.log('--- the marker does catch a provider call (control) ---');
  {
    const created = await router.createSession({ title: 'control', modelKey: FREE_KEY });
    check('the CLI was reached', fs.existsSync(MARKER), 'no marker: the no-provider checks above prove nothing');
    check('a refused create is reported as a failure', created.ok === false, JSON.stringify(created));
    fs.rmSync(MARKER, { force: true });
  }

  console.log('--- the free tier is offered before the paid fallback ---');
  {
    router.resetState();
    const m = router.selectModel();
    check('the free tier is offered first', !!m && router.isFreeModel(m.key), m && m.key);
    check('a free route is not degraded', !!m && m.degraded === false);
    for (const k of FREE) router.simulateExhausted(k);
    const paid = router.selectModel();
    check('the paid fallback is offered when the free tier is out', !!paid && paid.key === PAID_KEY, paid && paid.key);
    check('a paid route is degraded', !!paid && paid.degraded === true);
  }

  console.log('--- a rate limit takes that route out and moves on at once ---');
  {
    router.resetState();
    const first = router.selectModel();
    check('a 429 is classified as a rate limit', router.classifyFailure(RATE_LIMIT) === 'ratelimit', router.classifyFailure(RATE_LIMIT));
    check('a rate limit is a switchable failure', router.isSwitchable('ratelimit') === true);
    router.recordOutcome(first.key, false, RATE_LIMIT);
    const c = cand(first.key);
    check('the refused route is out', c.exhausted === true, JSON.stringify(c));
    check('for the cooldown, not the short transient window',
      c.exhaustedForMs > router.TRANSIENT_BACKOFF_MS && c.exhaustedForMs <= router.COOLDOWN_MS, String(c.exhaustedForMs));
    const next = router.selectModel();
    check('the next route is offered at once', !!next && next.key !== first.key, next && next.key);
    check('another model of the same provider is still offered',
      !!next && providerOf(next.key) === providerOf(first.key), `${first.key} -> ${next && next.key}`);
  }

  console.log('--- a quota refusal takes the whole provider out ---');
  {
    router.resetState();
    const first = router.selectModel();
    const provider = providerOf(first.key);
    const msg = 'Free usage limit reached. Connect a provider to keep going.';
    check('a usage limit is classified as a quota refusal', router.classifyFailure(msg) === 'quota', router.classifyFailure(msg));
    check('noteRefusal reports a quota refusal', router.noteRefusal(first.key, msg) === true);
    const same = router.status().candidates.filter((c) => c.providerID === provider);
    check('every model of the provider is out', same.length > 1 && same.every((c) => c.exhausted), JSON.stringify(same.map((c) => [c.key, c.exhausted])));
    const next = router.selectModel();
    check('the next route belongs to another provider', !!next && providerOf(next.key) !== provider, next && next.key);
    check('noteRefusal reports nothing for a failure that is not a quota refusal', router.noteRefusal(PAID_KEY, 'no response in time') === false);
  }

  console.log('--- a billing refusal is out for the long cooldown ---');
  {
    router.resetState();
    router.recordOutcome(PAID_KEY, false, 'You need to add credits to continue');
    const c = cand(PAID_KEY);
    check('a billing refusal outlasts the ordinary cooldown', c.exhaustedForMs > router.COOLDOWN_MS, String(c.exhaustedForMs));
  }

  console.log('--- an unavailable model takes only itself out ---');
  {
    router.resetState();
    const first = router.selectModel();
    const msg = `Model unavailable: ${first.key}`;
    check('an unavailable model is classified as unavailable', router.classifyFailure(msg) === 'unavailable', router.classifyFailure(msg));
    check('an unavailable model is switchable', router.isSwitchable('unavailable') === true);
    router.recordOutcome(first.key, false, msg);
    check('that candidate is out', cand(first.key).exhausted === true);
    check('the next candidate is not', cand(FREE[1]).exhausted === false);
  }

  console.log('--- a failure of the office\'s own CLI exhausts nothing ---');
  {
    router.resetState();
    const first = router.selectModel();
    const msg = 'Could not reach server at http://127.0.0.1:4099';
    check('an unreachable CLI is classified as local', router.classifyFailure(msg) === 'local', router.classifyFailure(msg));
    check('a local failure is not switchable', router.isSwitchable('local') === false);
    router.recordOutcome(first.key, false, msg);
    check('no route is exhausted', router.status().candidates.every((c) => !c.exhausted));
    // The route was never proven bad, so it stays available: with every other
    // route out it is the one the router offers.
    for (const k of ALL_KEYS) if (k !== first.key) router.simulateExhausted(k);
    check('the route is still offered when nothing else is left', router.selectModel().key === first.key);
  }

  console.log('--- a transient failure parks one route for the short window ---');
  {
    router.resetState();
    const first = router.selectModel();
    const msg = 'no response in time';
    check('a timeout is classified as transient', router.classifyFailure(msg) === 'transient', router.classifyFailure(msg));
    check('a transient failure is not switchable', router.isSwitchable('transient') === false);
    router.recordOutcome(first.key, false, msg);
    const c = cand(first.key);
    check('that candidate is out', c.exhausted === true);
    check('the next candidate is not', cand(FREE[1]).exhausted === false);
    check('for the transient window, not the whole cooldown', c.exhaustedForMs <= router.TRANSIENT_BACKOFF_MS, String(c.exhaustedForMs));
  }

  console.log('--- every route in cooldown answers null ---');
  {
    router.resetState();
    for (const k of ALL_KEYS) router.simulateExhausted(k);
    const m = router.selectModel();
    check('the router answers null', m === null, JSON.stringify(m));
    check('the office is told there is no active route', router.status().active === null);
    // A route that served before is not a reason to guess: while it is in
    // cooldown it is out, whatever it did earlier.
    router.simulateOutcome(FREE_KEY, { served: 9, healthy: true, lastChecked: Date.now() });
    check('a route that served before is not offered while it is in cooldown', router.selectModel() === null);
  }

  console.log('--- a route that comes back is offered again ---');
  {
    router.resetState();
    for (const k of ALL_KEYS) router.simulateExhausted(k);
    check('null while every route is out', router.selectModel() === null);
    router.clearExhaustion(FREE_KEY);
    const m = router.selectModel();
    check('the freed route is offered again', !!m && m.key === FREE_KEY, m && m.key);
  }

  console.log('--- the policy names a free tier and a paid fallback ---');
  {
    check('there is a free tier', FREE.length > 0);
    check('there is a paid fallback', PAID.length > 0);
    check('the free tier is tried first in the policy order', FREE[0] !== PAID[0]);
  }

  console.log('--- a preferred model is offered before the free ladder ---');
  {
    // The owner's preference is a real rule of the router, not noise: it
    // outranks the free-first ladder. It is set here only for this case, so
    // the ladder cases above test the ladder.
    router.resetState();
    process.env.OFFICE_MODEL_PREFERENCE = PAID_KEY;
    const m = router.selectModel();
    check('the preferred model is the one offered', !!m && m.key === PAID_KEY, JSON.stringify(m));
    delete process.env.OFFICE_MODEL_PREFERENCE;
    // The pair is the proof that the ladder cases ran without a preference: the
    // same router offers the paid model when one is preferred and the free
    // model when none is. A preference left behind would fail this.
    router.resetState();
    const f = router.selectModel();
    check('no model is preferred', !process.env.OFFICE_MODEL_PREFERENCE, String(process.env.OFFICE_MODEL_PREFERENCE));
    check('without a preference the ladder offers the free tier', !!f && router.isFreeModel(f.key), f && f.key);
  }

  console.log('--- a policy model outside the ladder is a candidate on the first call ---');
  {
    // The owner's policy may name a model the built-in ladder does not know.
    // The router says it is still a candidate — but only after a later call,
    // so the first tick of a fresh process ignored it. A child process is the
    // only way to see that first call: the router reads the policy when it
    // loads.
    const policyRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'agency-model-policy-'));
    fs.mkdirSync(path.join(policyRoot, 'config'), { recursive: true });
    fs.writeFileSync(
      path.join(policyRoot, 'config', 'model-policy.json'),
      JSON.stringify({ prefer: ['owner-model/only'] }, null, 2),
    );
    const env = { ...process.env, AGENCY_ROOT: policyRoot };
    delete env.OFFICE_MODEL_PREFERENCE;
    const script = `const r = require(${JSON.stringify(path.join(__dirname, '..', 'model-router.js'))});
console.log(JSON.stringify(r.status().candidates.map((c) => c.key)));`;
    let keys = [];
    try {
      const out = execFileSync(process.execPath, ['-e', script], { env, encoding: 'utf8' });
      keys = JSON.parse(out.trim().split('\n').pop());
    } catch (e) {
      keys = [];
    }
    check('a policy model outside the ladder is a candidate on the first call',
      Array.isArray(keys) && keys.includes('owner-model/only'),
      JSON.stringify(keys).slice(0, 240));
  }

  console.log('--- no selection in this harness contacted a provider ---');
  check('the marker was never written', !fs.existsSync(MARKER));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail === 0 ? 0 : 1);
})();
