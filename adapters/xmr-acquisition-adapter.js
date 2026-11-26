'use strict';
/**
 * xmr-acquisition-adapter.js — dry-run XMR acquisition connector.
 *
 * INVARIANT: this module holds no key, seed phrase or withdrawal credential,
 * never signs a transaction and never routes a payment to a customer or any
 * wallet. It can only record an *intended* spot buy of XMR funded from money
 * already at the brokerage/exchange account. `wallet.canSign` is false in
 * business-config.js and nothing here changes that.
 *
 * By construction there is no network client in this module: no https, no
 * fetch, no broker-adapter.js, no crypto/signing module, no withdrawal module
 * and no reads of secret environment variables. A `transport` may be injected
 * by tests and is intentionally never invoked.
 *
 * Submission is refused unless boundaries.liveTrading === true (strict
 * boolean identity: 'paper' and other truthy values are refused) and the kill
 * switch is clear. The kill switch is an explicit option (default false)
 * rather than a read of the live snapshot's risk.killSwitch, so this planner
 * stays free of state I/O; callers pass the snapshot value in.
 */

const fs = require('fs');
const path = require('path');

const config = require('../business-config');

const INTENT_FILE = 'xmr-acquisition-intent.json';
const SYMBOL = 'XMRUSD';

const REASONS = {
  LIVE_TRADING_NOT_AUTHORISED: 'LIVE_TRADING_NOT_AUTHORISED',
  KILL_SWITCH_ARMED: 'KILL_SWITCH_ARMED',
  DRY_RUN_ONLY: 'DRY_RUN_ONLY',
};

function refusal(reason, message) {
  return { ok: false, submitted: false, reason, message };
}

/**
 * Build a connector. `dryRun` defaults to boolean true; only a real boolean
 * is accepted, so any other value falls back to the safe dry-run setting.
 * `config` and the path options are seams for the isolated test harness; the
 * defaults are the authoritative business config and its state directory.
 */
function build(options) {
  const opts = options || {};
  const dryRun = typeof opts.dryRun === 'boolean' ? opts.dryRun : true;
  const killSwitch = opts.killSwitch === true;
  const cfg = opts.config || config;
  const stateDir = path.resolve(
    (cfg.paths && cfg.paths.state) || path.join(__dirname, '..', 'state')
  );
  const intentPath = path.resolve(opts.intentPath || path.join(stateDir, INTENT_FILE));
  // Injected for tests only: never called, on any path, including dry-run.
  const transport = opts.transport || null;

  function killSwitchBlock() {
    if (!killSwitch) return null;
    return refusal(
      REASONS.KILL_SWITCH_ARMED,
      'Risk kill switch is armed: no XMR acquisition order may be planned or submitted'
    );
  }

  /**
   * Write the intended order as a self-describing JSON record. This is a
   * record for review, not a trade: no transport is called and no submission
   * file is written, whatever the liveTrading flag says.
   */
  function planOrder(request) {
    const blocked = killSwitchBlock();
    if (blocked) return blocked;
    const order = request || {};
    const intent = {
      symbol: SYMBOL,
      side: 'buy',
      quantity: order.quantity === undefined ? null : order.quantity,
      notional: order.notional === undefined ? null : order.notional,
      source: 'dry-run',
      dryRun: true,
      liveTrading: cfg.boundaries ? cfg.boundaries.liveTrading : false,
      generatedAt: new Date().toISOString(),
      status: 'NOT_SUBMITTED',
      submitted: false,
      note: 'Intended order only: no network request was made and nothing was submitted.',
    };
    fs.writeFileSync(intentPath, JSON.stringify(intent, null, 2) + '\n');
    return { ok: true, dryRun: true, submitted: false, intentPath, order: intent };
  }

  /**
   * Hard refusal gate. There is deliberately no execution path: this connector
   * is dry-run only, holds no credentials and never touches a transport. The
   * liveTrading check is a strict boolean gate so 'paper' and truthy values
   * cannot be mistaken for authorization.
   */
  function submitOrder(request) {
    const blocked = killSwitchBlock();
    if (blocked) return blocked;
    if (!cfg.boundaries || cfg.boundaries.liveTrading !== true) {
      return refusal(
        REASONS.LIVE_TRADING_NOT_AUTHORISED,
        'Submission requires boundaries.liveTrading === true; it is not authorized'
      );
    }
    return refusal(
      REASONS.DRY_RUN_ONLY,
      'This connector is dry-run only: no order is submitted and no network request is made'
    );
  }

  return { planOrder, submitOrder, intentPath, dryRun };
}

module.exports = { build, REASONS, INTENT_FILE };
