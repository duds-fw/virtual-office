'use strict';
/**
 * xmr-acquisition-adapter-test.js — plain Node assertions for the dry-run XMR
 * acquisition connector. All output goes to scratch directories under the OS
 * temp dir; neither live state nor a network client is touched.
 */
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const { build } = require(path.join(ROOT, 'adapters', 'xmr-acquisition-adapter.js'));

const scratchRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'xmr-acquisition-adapter-'));

function spy() {
  const calls = [];
  return {
    calls,
    send(payload) { calls.push(['send', payload]); },
    submit(payload) { calls.push(['submit', payload]); },
  };
}

function testDryRunWritesIntentWithNoNetwork() {
  const dir = fs.mkdtempSync(path.join(scratchRoot, 'dry-'));
  const intentPath = path.join(dir, 'xmr-acquisition-intent.json');
  const transport = spy();
  const adapter = build({
    dryRun: true,
    intentPath,
    transport,
    config: { boundaries: { liveTrading: false }, paths: { state: dir } },
  });

  const result = adapter.planOrder({ quantity: 0.01, notional: 5 });
  assert.strictEqual(result.ok, true, 'planOrder should succeed in dry-run');
  assert.strictEqual(transport.calls.length, 0, 'zero network requests must be attempted');

  const intent = JSON.parse(fs.readFileSync(intentPath, 'utf8'));
  assert.strictEqual(intent.dryRun, true);
  assert.strictEqual(intent.submitted, false);
  assert.strictEqual(intent.status, 'NOT_SUBMITTED');
  assert.strictEqual(intent.symbol, 'XMRUSD');
  assert.strictEqual(intent.side, 'buy');
  assert.strictEqual(intent.source, 'dry-run');
  assert.strictEqual(intent.liveTrading, false);
  assert.ok(intent.generatedAt, 'generatedAt should be recorded');
  console.log('PASS dry-run intent written; zero network calls');
}

function testKillSwitchRefusesSubmission() {
  const dir = fs.mkdtempSync(path.join(scratchRoot, 'kill-'));
  const transport = spy();
  const adapter = build({
    dryRun: true,
    killSwitch: true,
    transport,
    config: { boundaries: { liveTrading: true }, paths: { state: dir } },
  });

  const result = adapter.submitOrder({ quantity: 0.01 });
  assert.strictEqual(result.ok, false, 'kill switch must refuse submission');
  assert.strictEqual(result.reason, 'KILL_SWITCH_ARMED');
  assert.strictEqual(transport.calls.length, 0, 'zero network requests must be attempted');
  assert.deepStrictEqual(fs.readdirSync(dir), [], 'no submission file may be written');
  console.log('PASS kill switch refuses; zero network calls, no submission file');
}

try {
  testDryRunWritesIntentWithNoNetwork();
  testKillSwitchRefusesSubmission();
} catch (e) {
  console.error('FAIL', e.message);
  process.exitCode = 1;
} finally {
  fs.rmSync(scratchRoot, { recursive: true, force: true });
}
