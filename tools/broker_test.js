'use strict';
/**
 * tools/broker_test.js — the broker adapter's gates.
 *
 * The broker credential is a real-money credential. This harness therefore
 * never reads the office's real credential file and never calls the broker:
 * it proves the gate that keeps the credential out of reach, and it proves
 * the credential parser against a scratch file. The file the office holds
 * is not opened here, and must not be.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

// Test utilities
let passed = 0;
let failed = 0;

function check(name, condition, details = '') {
  if (condition) {
    console.log(`  ✓ ${name}`);
    passed++;
  } else {
    console.error(`  ✗ ${name}${details ? ' — ' + details : ''}`);
    failed++;
  }
}

function section(title) {
  console.log(`\n${title}`);
}

// Import broker adapter
const broker = require('../adapters/broker-adapter');

section('=== Broker Adapter Tests ===\n');

// ---------------------------------------------------------------------
section('1. The credential is out of reach without an authorized mode');

/**
 * The gate must fire before the file is looked at. The error code proves
 * it: a gate failure is BROKER_NOT_AUTHORIZED, not the missing-file or
 * unreadable-file failure that a read would have produced.
 */
const unauthorizedModes = [undefined, null, false, 'simulation', 'true'];
for (const mode of unauthorizedModes) {
  let code = null;
  try {
    broker.loadCredentials(mode);
  } catch (e) {
    code = e.code;
  }
  check(
    `the credential is refused without an authorized mode (${JSON.stringify(mode)})`,
    code === 'BROKER_NOT_AUTHORIZED',
    String(code)
  );
}

{
  // 'true' as a string is not the boolean true: the gate is strict, so a
  // truthy string cannot pass for an authorization.
  let code = null;
  try {
    broker.loadCredentials('true');
  } catch (e) {
    code = e.code;
  }
  check('the string "true" is not an authorization', code === 'BROKER_NOT_AUTHORIZED', String(code));
}

// ---------------------------------------------------------------------
section('2. The credential parser, proved on a scratch file');

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'broker-test-'));
const scratchFile = path.join(scratch, 'alpaca.secret');

fs.writeFileSync(scratchFile, 'CliendId=key-123\nClientSecret=secret-456\n', 'utf8');
{
  const creds = broker.loadCredentials('paper', scratchFile);
  check('the key id is parsed', creds && creds.clientId === 'key-123', JSON.stringify(creds));
  check('the secret is parsed', creds && creds.clientSecret === 'secret-456', JSON.stringify(creds));
}

{
  // The file the office actually holds is never opened by this harness.
  // The pattern is built in two parts so this check does not match itself.
  const body = fs.readFileSync(__filename, 'utf8');
  check('this harness does not name the office credential path',
    !new RegExp('live' + '-secret').test(body));
}

{
  let code = null;
  try {
    broker.loadCredentials('paper', path.join(scratch, 'absent.secret'));
  } catch (e) {
    code = e.code;
  }
  check('a missing credential file fails closed with a named reason',
    code === 'BROKER_CREDENTIAL_MISSING', String(code));
}

{
  const empty = path.join(scratch, 'empty.secret');
  fs.writeFileSync(empty, 'nothing parseable here', 'utf8');
  let code = null;
  try {
    broker.loadCredentials('paper', empty);
  } catch (e) {
    code = e.code;
  }
  check('a malformed credential file fails closed with a named reason',
    code === 'BROKER_CREDENTIAL_MALFORMED', String(code));
}

{
  const partial = path.join(scratch, 'partial.secret');
  fs.writeFileSync(partial, 'CliendId=key-123', 'utf8');
  let code = null;
  try {
    broker.loadCredentials('paper', partial);
  } catch (e) {
    code = e.code;
  }
  check('an incomplete credential file fails closed with a named reason',
    code === 'BROKER_CREDENTIAL_INCOMPLETE', String(code));
}

fs.rmSync(scratch, { recursive: true, force: true });

// ---------------------------------------------------------------------
section('3. Mode detection');

const testBoundaries = [
  { liveTrading: false },
  { liveTrading: 'paper' },
  { liveTrading: true },
];

for (const boundaries of testBoundaries) {
  const mode = boundaries.liveTrading;
  const isPaper = broker.isPaper(boundaries);
  const isLive = broker.isLive(boundaries);

  const expected =
    mode === 'paper'
      ? { paper: true, live: false }
      : mode === true
        ? { paper: false, live: true }
        : { paper: false, live: false };

  check(
    `mode ${JSON.stringify(mode)}: isPaper=${isPaper}, isLive=${isLive}`,
    isPaper === expected.paper && isLive === expected.live
  );
}

// ---------------------------------------------------------------------
section('4. Simulation mode reaches no broker');

(async () => {
  const health = await broker.healthCheck(false);
  check('health check returns an object', Boolean(health));
  check('health check ok=true for sim', health.ok === true);
  check('health check mode=null for sim', health.mode === null);
  check('health check says simulation mode', health.message === 'simulation mode', health.message);

  // placeOrder refuses a mode it does not have, before anything is sent.
  for (const mode of [null, false, 'simulation', 'live!']) {
    const res = await broker.placeOrder({ symbol: 'AAPL', side: 'buy', qty: 1 }, mode);
    check(`placeOrder refuses mode ${JSON.stringify(mode)}`,
      res.ok === false && res.reason === 'invalid_mode', JSON.stringify(res));
  }

  section('5. Module Exports');
  const expectedExports = [
    'healthCheck',
    'isPaper',
    'isLive',
    'placeOrder',
    'getOrder',
    'cancelOrder',
    'loadCredentials',
  ];
  for (const exp of expectedExports) {
    check(`exports ${exp}`, typeof broker[exp] === 'function');
  }

  section('=== Summary ===');
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total:  ${passed + failed}`);
  process.exit(failed > 0 ? 1 : 0);
})();
