'use strict';
/**
 * Verifies the model router's selection rules.
 *
 * The office went blind twice over:
 *   1. the probe gave a model 20 seconds to answer and declared working
 *      models dead with "no response in time"
 *   2. every tick re-probed the whole ladder, so one unlucky probe cost the
 *      office a provider it had already proved
 *
 * What must hold:
 *   1. a model whose health was checked recently is used without a probe
 *   2. the free tier is tried before the paid fallback
 *   3. a candidate in cooldown is skipped
 *   4. when the ladder cannot be verified inside the budget, a candidate that
 *      has served before is still offered rather than blinding the office
 *   5. when nothing can serve, the router says so (null) instead of guessing
 *   6. a preferred model is offered before the free ladder
 *   7. a failure is classified: a quota refusal exhausts the provider, an
 *      unavailable model exhausts only itself, a local CLI failure exhausts
 *      nothing, and a transient failure parks only that candidate for the
 *      short transient window — never for the whole cooldown
 *
 * The prober is injected, so no provider is contacted.
 *
 * The ladder cases run with no preferred model, so the free-before-paid rule
 * is the thing under test; the preference rule has its own case at the end.
 */
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFileSync } = require('child_process');

// The office's committed policy (config/model-policy.json) prefers the paid
// model, and a preferred model outranks the free-first ladder: the router
// ranks a preferred candidate above every other candidate BEFORE it applies
// the free-before-paid tiebreak. A harness that inherits that preference
// therefore never exercises the ladder rules it claims to test — the free
// model is served by the preference, so "the free model is chosen" and "the
// paid model was not reached" pass whether or not the tiebreak works.
//
// So the ladder cases run with NO preference at all. The router reads its
// policy file from AGENCY_ROOT at load time, so this harness points
// AGENCY_ROOT at a scratch policy that prefers nothing, and holds no
// OFFICE_MODEL_PREFERENCE. Pinning the preference to the free tier would not
// do: a preferred free model is served by the preference, not by the ladder.
// The preference rule gets its own case at the end of this file, which sets
// the variable for the duration of that case only.
const SCRATCH_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'agency-model-router-'));
fs.mkdirSync(path.join(SCRATCH_ROOT, 'config'), { recursive: true });
fs.writeFileSync(
  path.join(SCRATCH_ROOT, 'config', 'model-policy.json'),
  JSON.stringify({ prefer: [] }, null, 2),
);
process.env.AGENCY_ROOT = SCRATCH_ROOT;
delete process.env.OFFICE_MODEL_PREFERENCE;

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
const MULTI_FREE_KEY = FREE.find((k) => FREE.filter((x) => x.split('/')[0] === k.split('/')[0]).length > 1) || FREE[0];

/** A prober that answers from a table, and counts what it was asked. */
function prober(table) {
  const calls = [];
  const fn = async (c) => {
    calls.push(c.key);
    const r = (table[c.key] || {});
    if (r.healthy) {
      router.simulateOutcome(c.key, { healthy: true, lastChecked: Date.now(), lastError: null });
      return router.simulateOutcome(c.key, {}) ? { ...c, healthy: true } : c;
    }
    router.simulateOutcome(c.key, { healthy: false, lastChecked: Date.now(), lastError: r.error || 'probe failed' });
    return { ...c, healthy: false };
  };
  fn.calls = calls;
  return fn;
}

(async () => {
  console.log('--- a healthy model is used without probing it again ---');
  {
    router.resetState();
    router.simulateOutcome(FREE_KEY, { healthy: true, lastChecked: Date.now() - 5000, served: 2 });
    const p = prober({});
    const m = await router.selectModel({ probeFn: p });
    check('a recently checked healthy model is returned', !!m && m.key === FREE_KEY, JSON.stringify(m));
    check('it was not probed', p.calls.length === 0, `probed ${p.calls.length}`);
    check('it is marked as trusted', m && m.trusted === true);
  }

  console.log('--- health goes stale and is probed again ---');
  {
    router.resetState();
    router.simulateOutcome(FREE_KEY, { healthy: true, lastChecked: Date.now() - (router.HEALTH_TTL_MS + 1000), served: 2 });
    const p = prober({ [FREE_KEY]: { healthy: true } });
    const m = await router.selectModel({ probeFn: p });
    check('a stale health is probed', p.calls.length === 1, `probed ${p.calls.length}`);
    check('the probed model is returned', !!m && m.key === FREE_KEY, JSON.stringify(m));
    check('a freshly probed model is not marked trusted', m && m.trusted !== true);
  }

  console.log('--- the free tier is tried before the paid fallback ---');
  {
    router.resetState();
    const p = prober({ [FREE_KEY]: { healthy: true } });
    const m = await router.selectModel({ probeFn: p });
    check('the free model is chosen', !!m && m.key === FREE_KEY, JSON.stringify(m));
    check('the free model is the first one probed', p.calls[0] === FREE_KEY, p.calls.join(','));
    check('the paid model was not reached', !p.calls.includes(PAID_KEY), p.calls.join(','));
    check('the free model is not degraded', m && m.degraded === false);
  }

  console.log('--- the paid fallback is used when the free tier cannot serve ---');
  {
    router.resetState();
    const p = prober({ [FREE_KEY]: { healthy: false, error: 'no response in time' }, [PAID_KEY]: { healthy: true } });
    const m = await router.selectModel({ probeFn: p });
    check('the paid model is chosen', !!m && m.key === PAID_KEY, JSON.stringify(m));
    check('the paid model is marked degraded', m && m.degraded === true);
  }

  console.log('--- a candidate in cooldown is skipped ---');
  {
    router.resetState();
    router.simulateOutcome(FREE_KEY, { healthy: false, exhaustedUntil: Date.now() + 5 * 60 * 1000, lastChecked: Date.now() });
    const p = prober({ [PAID_KEY]: { healthy: true } });
    const m = await router.selectModel({ probeFn: p });
    check('the cooling model is not probed', !p.calls.includes(FREE_KEY), p.calls.join(','));
    check('the next tier is used', !!m && m.key === PAID_KEY, JSON.stringify(m));
  }

  console.log('--- the office is not blinded when the ladder cannot be verified ---');
  {
    router.resetState();
    // Nothing probes healthy, but one candidate has served before.
    router.simulateOutcome(PAID_KEY, { healthy: false, served: 4, lastChecked: Date.now() - 60 * 1000, lastError: 'probe failed' });
    const p = prober({});
    const m = await router.selectModel({ probeFn: p });
    check('a model that served before is still offered', !!m, JSON.stringify(m));
    check('it is offered as unverified', m && m.unverified === true, JSON.stringify(m));
    check('the office is not left with no model', m !== null);
  }

  console.log('--- nothing can serve and nothing has served before ---');
  {
    router.resetState();
    const p = prober({});
    const m = await router.selectModel({ probeFn: p });
    check('the router reports that nothing can serve', m === null, JSON.stringify(m));
  }

  console.log('--- the probe budget is bounded ---');
  {
    check('the total probe budget is finite', router.PROBE_TOTAL_BUDGET_MS > 0 && router.PROBE_TOTAL_BUDGET_MS <= 5 * 60 * 1000,
      String(router.PROBE_TOTAL_BUDGET_MS));
    check('the trust window covers a burst of calls', router.HEALTH_TTL_MS >= 60 * 1000, String(router.HEALTH_TTL_MS));
    check('the trust window outlives one probe of the whole ladder', router.HEALTH_TTL_MS > router.PROBE_TOTAL_BUDGET_MS,
      `${router.HEALTH_TTL_MS} vs ${router.PROBE_TOTAL_BUDGET_MS}`);
  }

  console.log('--- a quota refusal exhausts the provider, not just the model ---');
  {
    router.resetState();
    const provider = MULTI_FREE_KEY.split('/')[0];
    const refused = router.noteRefusal(MULTI_FREE_KEY, 'Free usage limit reached. Connect a provider to keep going.');
    check('a quota refusal is recognised', refused === true);
    const st = router.status();
    const sameProvider = st.candidates.filter((c) => c.key.split('/')[0] === provider);
    check('every model on that provider is exhausted', sameProvider.length > 1 && sameProvider.every((c) => c.exhausted),
      JSON.stringify(sameProvider.map((c) => c.key + ':' + c.exhausted)));
    const other = st.candidates.filter((c) => c.key.split('/')[0] !== provider);
    check('the other provider is not exhausted', other.every((c) => !c.exhausted),
      JSON.stringify(other.map((c) => c.key + ':' + c.exhausted)));
    const p = prober({ [PAID_KEY]: { healthy: true } });
    const m = await router.selectModel({ probeFn: p });
    check('the dead provider is not probed', !p.calls.some((k) => k.split('/')[0] === provider), p.calls.join(','));
    check('the office falls through to the route that can serve', !!m && m.key === PAID_KEY, JSON.stringify(m));
  }

  console.log('--- a provider that refuses mid-ladder is not probed again ---');
  {
    router.resetState();
    const provider = MULTI_FREE_KEY.split('/')[0];
    const calls = [];
    const p = async (c) => {
      calls.push(c.key);
      if (c.key === MULTI_FREE_KEY) {
        // The real prober reports a quota refusal this way.
        router.noteRefusal(c.key, 'Free usage limit reached. Connect a provider to keep going.');
        router.simulateOutcome(c.key, { healthy: false, lastChecked: Date.now(), lastError: 'usage limit reached' });
        return { ...c, healthy: false };
      }
      if (c.key === PAID_KEY) {
        router.simulateOutcome(c.key, { healthy: true, lastChecked: Date.now(), lastError: null });
        return { ...c, healthy: true };
      }
      router.simulateOutcome(c.key, { healthy: false, lastChecked: Date.now(), lastError: 'probe failed' });
      return { ...c, healthy: false };
    };
    const m = await router.selectModel({ probeFn: p });
    check('the paid route is chosen', !!m && m.key === PAID_KEY, JSON.stringify(m));
    check('the dead provider is not probed again',
      !calls.some((k) => k !== MULTI_FREE_KEY && k.split('/')[0] === provider), calls.join(','));
    check('the paid route was probed', calls.includes(PAID_KEY), calls.join(','));
  }

  console.log('--- a refusal that is not about quota does not exhaust the provider ---');
  {
    router.resetState();
    const provider = MULTI_FREE_KEY.split('/')[0];
    const refused = router.noteRefusal(MULTI_FREE_KEY, 'no response in time');
    check('a non-quota refusal is not a quota refusal', refused === false);
    const st = router.status();
    const sameProvider = st.candidates.filter((c) => c.key.split('/')[0] === provider);
    check('the provider is not exhausted by it', sameProvider.every((c) => !c.exhausted),
      JSON.stringify(sameProvider.map((c) => c.key + ':' + c.exhausted)));
  }

  console.log('--- a transient failure parks only its own candidate, briefly ---');
  {
    router.resetState();
    const kind = router.classifyFailure('no response in time');
    check('a timeout is classified as transient', kind === 'transient', kind);
    check('the transient window is far shorter than the cooldown',
      router.TRANSIENT_BACKOFF_MS < router.COOLDOWN_MS,
      `${router.TRANSIENT_BACKOFF_MS} vs ${router.COOLDOWN_MS}`);

    router.recordOutcome(FREE_KEY, false, 'no response in time');
    const st = router.status();
    const free = st.candidates.find((c) => c.key === FREE_KEY);
    check('the failed free candidate is out of the ladder', free.exhausted === true);
    check('it is out for the short window, not the cooldown',
      free.exhaustedForMs > 0 && free.exhaustedForMs <= router.TRANSIENT_BACKOFF_MS,
      String(free.exhaustedForMs));
    const others = st.candidates.filter((c) => c.key !== FREE_KEY);
    check('no other candidate is exhausted by it', others.every((c) => !c.exhausted),
      JSON.stringify(others.filter((c) => c.exhausted).map((c) => c.key)));

    // While the window is open the free route must not be tried, so the
    // office falls to the paid fallback for those ticks.
    const p1 = prober({ [FREE_KEY]: { healthy: true }, [PAID_KEY]: { healthy: true } });
    const m1 = await router.selectModel({ probeFn: p1 });
    check('the cooling free route is not selected', !!m1 && m1.key !== FREE_KEY, JSON.stringify(m1));
    check('the cooling free route is not even probed', !p1.calls.includes(FREE_KEY), p1.calls.join(','));
    check('the paid fallback serves the tick', !!m1 && m1.key === PAID_KEY, JSON.stringify(m1));

    // Once the window has passed the free route is tried again, ahead of the
    // paid fallback — a transient failure must not cost the office its free
    // route for the whole cooldown.
    router.simulateOutcome(FREE_KEY, { exhaustedUntil: Date.now() - 1 });
    const p2 = prober({ [FREE_KEY]: { healthy: true }, [PAID_KEY]: { healthy: true } });
    const m2 = await router.selectModel({ probeFn: p2 });
    check('once the window has passed the free route is served again',
      !!m2 && m2.key === FREE_KEY, JSON.stringify(m2));
    check('the free route is served ahead of the paid fallback',
      !p2.calls.includes(PAID_KEY), p2.calls.join(','));
    check('the free route is not degraded', !!m2 && m2.degraded === false);
  }

  console.log('--- an unavailable model exhausts only that model ---');
  {
    router.resetState();
    // Use a real key from the active policy (the hardcoded name went stale
    // when the policy was retargeted to the opencode-go contributor fleet).
    const UNAVAILABLE_KEY = FREE[1] || FREE_KEY;
    const kind = router.classifyFailure(`Model unavailable: ${UNAVAILABLE_KEY}`);
    check('an unavailable model is classified as unavailable', kind === 'unavailable', kind);

    router.recordOutcome(UNAVAILABLE_KEY, false, `Model unavailable: ${UNAVAILABLE_KEY}`);
    const st = router.status();
    const target = st.candidates.find((c) => c.key === UNAVAILABLE_KEY);
    check('that model is exhausted', target && target.exhausted === true);
    const others = st.candidates.filter((c) => c.key !== UNAVAILABLE_KEY);
    check('no other model is exhausted — not even on the same provider',
      others.every((c) => !c.exhausted),
      JSON.stringify(others.filter((c) => c.exhausted).map((c) => c.key)));
  }

  console.log('--- a local CLI failure exhausts no candidate at all ---');
  {
    router.resetState();
    const kind = router.classifyFailure('Could not reach server at http://127.0.0.1:4099');
    check('an unreachable CLI is classified as local', kind === 'local', kind);

    router.simulateOutcome(FREE_KEY, { healthy: true, lastChecked: Date.now() - 5000, served: 3 });
    router.recordOutcome(FREE_KEY, false, 'Could not reach server at http://127.0.0.1:4099');
    const st = router.status();
    check('no candidate is exhausted by a local failure',
      st.candidates.every((c) => !c.exhausted),
      JSON.stringify(st.candidates.filter((c) => c.exhausted).map((c) => c.key)));
    const free = st.candidates.find((c) => c.key === FREE_KEY);
    check('the candidate is not marked unhealthy by a local failure',
      free.healthy === true, String(free.healthy));
    check('the failure is still recorded for the operator',
      typeof free.lastError === 'string' && free.lastError.includes('Could not reach server'),
      String(free.lastError));
  }

  console.log('--- a quota refusal exhausts the provider through the same path ---');
  {
    router.resetState();
    const provider = MULTI_FREE_KEY.split('/')[0];
    router.recordOutcome(MULTI_FREE_KEY, false, 'usage limit reached');
    const st = router.status();
    const sameProvider = st.candidates.filter((c) => c.key.split('/')[0] === provider);
    check('every model on that provider is exhausted', sameProvider.length > 1 && sameProvider.every((c) => c.exhausted),
      JSON.stringify(sameProvider.map((c) => c.key + ':' + c.exhausted)));
    const other = st.candidates.filter((c) => c.key.split('/')[0] !== provider);
    check('the other provider is not exhausted', other.every((c) => !c.exhausted),
      JSON.stringify(other.map((c) => c.key + ':' + c.exhausted)));
  }

  console.log('--- an exhausted candidate is never the last resort ---');
  {
    router.resetState();
    // A candidate that has served before, but whose provider quota has just
    // been exhausted. The last resort must not pick it: the office would
    // hammer the dead account the quota rule exists to park.
    router.simulateOutcome(PAID_KEY, {
      healthy: false,
      served: 4,
      lastChecked: Date.now() - 60 * 1000,
      exhaustedUntil: Date.now() + 5 * 60 * 1000,
      lastError: 'usage limit reached',
    });
    const p = prober({});
    const m = await router.selectModel({ probeFn: p });
    check('the exhausted candidate is not returned as the last resort',
      !m || m.key !== PAID_KEY, JSON.stringify(m));
    check('the router reports that nothing can serve', m === null, JSON.stringify(m));
  }

  console.log('--- a reset or hung-up socket is transient, not a local CLI failure ---');
  {
    router.resetState();
    check('ECONNRESET is classified as transient',
      router.classifyFailure('ECONNRESET') === 'transient', router.classifyFailure('ECONNRESET'));
    check('a hung-up socket is classified as transient',
      router.classifyFailure('socket hang up') === 'transient', router.classifyFailure('socket hang up'));
    check('the office CLI being unreachable is still local',
      router.classifyFailure('Could not reach server at http://127.0.0.1:4099') === 'local',
      router.classifyFailure('Could not reach server at http://127.0.0.1:4099'));

    router.recordOutcome(FREE_KEY, false, 'socket hang up');
    const st = router.status();
    const free = st.candidates.find((c) => c.key === FREE_KEY);
    check('the candidate is out of the ladder', free.exhausted === true);
    check('it is out for the transient window, not the cooldown',
      free.exhaustedForMs > 0 && free.exhaustedForMs <= router.TRANSIENT_BACKOFF_MS,
      String(free.exhaustedForMs));
    check('the candidate is marked unhealthy', free.healthy === false, String(free.healthy));
    const others = st.candidates.filter((c) => c.key !== FREE_KEY);
    check('no other candidate is exhausted by it', others.every((c) => !c.exhausted),
      JSON.stringify(others.filter((c) => c.exhausted).map((c) => c.key)));
  }

  console.log('--- noteRefusal asks the classifier about the quota rule ---');
  {
    router.resetState();
    const provider = MULTI_FREE_KEY.split('/')[0];
    check('a quota refusal is still a quota refusal',
      router.noteRefusal(MULTI_FREE_KEY, 'Free usage limit reached. Connect a provider to keep going.') === true);
    const st = router.status();
    const sameProvider = st.candidates.filter((c) => c.key.split('/')[0] === provider);
    check('every model on that provider is still exhausted',
      sameProvider.length > 1 && sameProvider.every((c) => c.exhausted),
      JSON.stringify(sameProvider.map((c) => c.key + ':' + c.exhausted)));

    router.resetState();
    check('a transient failure is not a quota refusal',
      router.noteRefusal(FREE_KEY, 'no response in time') === false);
    check('a transient failure exhausts no candidate',
      router.status().candidates.every((c) => !c.exhausted),
      JSON.stringify(router.status().candidates.filter((c) => c.exhausted).map((c) => c.key)));
  }

  console.log('--- the policy is the hierarchy the office documents ---');
  {
    check('there is a free tier', FREE.length > 0);
    check('there is a paid fallback', PAID.length > 0);
    check('the free tier is tried first in the policy order', FREE[0] !== PAID[0]);
  }

  console.log('--- a preferred model is offered before the free ladder ---');
  {
    router.resetState();
    // The owner's preference is a real rule of the router, not noise: it
    // outranks the free-first ladder. It is set here only for this case, so
    // the ladder cases above test the ladder.
    process.env.OFFICE_MODEL_PREFERENCE = PAID_KEY;
    const p = prober({ [PAID_KEY]: { healthy: true } });
    const m = await router.selectModel({ probeFn: p });
    check('the preferred model is the one offered', !!m && m.key === PAID_KEY, JSON.stringify(m));
    check('the preferred model is offered before the free ladder', p.calls[0] === PAID_KEY, p.calls.join(','));
    check('the free ladder was not reached first', !p.calls.includes(FREE_KEY), p.calls.join(','));
    delete process.env.OFFICE_MODEL_PREFERENCE;
  }

  console.log('--- the ladder rules hold when no model is preferred ---');
  {
    // The pair above and here is the proof that the ladder cases run without
    // a preference: the same router serves the free model when no model is
    // preferred and the paid model when one is. If the harness left a
    // preference behind, this case would fail.
    router.resetState();
    const p = prober({ [FREE_KEY]: { healthy: true } });
    const m = await router.selectModel({ probeFn: p });
    check('no model is preferred', !process.env.OFFICE_MODEL_PREFERENCE, String(process.env.OFFICE_MODEL_PREFERENCE));
    check('the free model is chosen by the ladder', !!m && m.key === FREE_KEY, JSON.stringify(m));
    check('the paid model was not reached', !p.calls.includes(PAID_KEY), p.calls.join(','));
    check('the free model is the first one probed', p.calls[0] === FREE_KEY, p.calls.join(','));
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

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail === 0 ? 0 : 1);
})();
