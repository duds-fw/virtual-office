'use strict';
/**
 * client_channel_test.js — the owner channel must never take the office down.
 *
 * Telegram is reached over the public internet and that path fails
 * intermittently from this host: the connection to api.telegram.org times out
 * (ETIMEDOUT) while the next attempt succeeds. The transport used to throw
 * that failure straight at the caller, and the caller was the tick — the
 * office lost a tick to a notification that never arrived (2026-11-27 00:06).
 *
 * The invariant these checks prove: an outbound message answers with a
 * verdict and never with an exception, a transient failure is tried once
 * more, a permanent failure is not retried, and every call carries a deadline
 * so a silent channel cannot hold the office.
 *
 * The second invariant is the transport window itself: Node's Happy Eyeballs
 * default gives the first address only 250 ms, and the handshake to
 * api.telegram.org from this host takes ~269 ms — so the attempt was aborted
 * before it could answer and the channel died with ETIMEDOUT. The window must
 * be wide enough for the handshake, and the IPv6 fallback must survive it.
 *
 * The transport is replaced by a stub, so these checks need no network. A
 * check that cannot run is a FAIL, never a skip: a missing channel
 * credential is a broken office, not a passing one.
 */
const client = require('../client');

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/** A transport that fails the way the host's network really fails. */
function transientFailure(code) {
  const err = new TypeError('fetch failed');
  err.cause = { code };
  return err;
}

async function main() {
  const cfg = client.status();
  check('the channel credential is readable', !!cfg.configured, JSON.stringify(cfg));

  // 0. The transport window is wide enough for the handshake to this host's
  //    Telegram endpoint, and the IPv6 fallback is still in place.
  const tuning = client.transportTuning();
  check('the attempt window is wider than Node\'s 250 ms default',
    typeof tuning.attemptTimeoutMs === 'number' && tuning.attemptTimeoutMs >= 1000, JSON.stringify(tuning));
  check('the IPv6 fallback survives the widening',
    tuning.autoSelectFamily === true, JSON.stringify(tuning));

  // 1. A transient failure is tried once more, and the message goes out.
  let calls = 0;
  client.setTransport(async (url, init) => {
    calls += 1;
    if (calls === 1) throw transientFailure('ETIMEDOUT');
    return { ok: true, status: 200, json: async () => ({ result: { message_id: 42 } }) };
  });
  let res = await client.send('probe: transient failure is retried');
  check('a transient failure is retried', calls === 2, `calls=${calls}`);
  check('the message goes out after the retry', res && res.ok === true, JSON.stringify(res));

  // 2. The call carries a deadline: a silent channel cannot hold the office.
  let seenInit = null;
  client.setTransport(async (url, init) => {
    seenInit = init;
    return { ok: true, status: 200, json: async () => ({ result: { message_id: 43 } }) };
  });
  await client.send('probe: the call carries a deadline');
  check('the outbound call carries an abort signal', !!(seenInit && seenInit.signal), String(seenInit && seenInit.signal));
  check('the abort signal is a real AbortSignal',
    !!(seenInit && seenInit.signal && seenInit.signal instanceof AbortSignal));

  // 3. A channel that stays down answers with a verdict instead of throwing.
  calls = 0;
  client.setTransport(async () => { calls += 1; throw transientFailure('ETIMEDOUT'); });
  res = await client.send('probe: the channel stays down');
  check('a dead channel answers instead of throwing', res && res.ok === false, JSON.stringify(res));
  check('the verdict names the failure', res && String(res.error || '').includes('channel_unreachable'), JSON.stringify(res));
  check('the verdict carries the cause', res && String(res.error || '').includes('ETIMEDOUT'), JSON.stringify(res));
  check('a dead channel is tried twice, not for ever', calls === 2, `calls=${calls}`);

  // 4. A permanent failure is not retried: Telegram refusing the token is not
  //    a network that will recover.
  calls = 0;
  client.setTransport(async () => { calls += 1; throw transientFailure('ENOTFOUND'); });
  res = await client.send('probe: a permanent failure');
  check('a permanent failure is not retried', calls === 1, `calls=${calls}`);
  check('a permanent failure still answers', res && res.ok === false, JSON.stringify(res));

  // 5. An HTTP refusal from Telegram is reported, not thrown.
  client.setTransport(async () => ({
    ok: false, status: 401, json: async () => ({ description: 'Unauthorized' }),
  }));
  res = await client.send('probe: telegram refuses');
  check('an HTTP refusal is reported as a verdict', res && res.ok === false, JSON.stringify(res));
  check('the refusal keeps Telegram own reason', res && String(res.error || '').includes('Unauthorized'), JSON.stringify(res));

  client.setTransport();
}

main()
  .catch((e) => {
    console.error('harness error:', e && e.stack ? e.stack : e);
    fail += 1;
  })
  .then(() => {
    console.log(`\n${pass} passed, ${fail} failed`);
    process.exit(fail === 0 ? 0 : 1);
  });
