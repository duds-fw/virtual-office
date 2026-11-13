'use strict';
/**
 * tools/broker_test.js — Test Alpaca broker adapter
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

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

// Test 1: Credentials file exists
section('1. Credential Loading');
const secretPath = '/home/stocks/live-secret/alpaca.secret';
check('credential file exists', fs.existsSync(secretPath), secretPath);

// Test 2: Parse credentials
let creds = null;
try {
  creds = broker.loadCredentials();
  check('credentials loaded', creds && creds.clientId && creds.clientSecret);
  check('clientId is not empty', creds.clientId && creds.clientId.length > 0);
  check('clientSecret is not empty', creds.clientSecret && creds.clientSecret.length > 0);
} catch (e) {
  check('credentials loaded', false, e.message);
}

// Test 3: Mode detection
section('2. Mode Detection');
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

// Test 4: Health check (simulation mode)
section('3. Health Check - Simulation Mode');
broker.healthCheck(false).then((result) => {
  check('health check returns object', Boolean(result));
  check('health check ok=true for sim', result.ok === true);
  check('health check mode=null for sim', result.mode === null);
  console.log(`    Result: ${result.message}`);
});

// Test 5: Health check (paper mode - requires valid credentials)
section('4. Health Check - Paper Mode (requires credentials)');
broker
  .healthCheck('paper')
  .then((result) => {
    check('health check returns result', Boolean(result));
    if (result.ok) {
      console.log(`    ✓ Connected to paper trading: ${result.message}`);
    } else {
      console.log(
        `    ⚠ Paper trading not available: ${result.message.slice(0, 80)}`
      );
    }
  })
  .catch((e) => {
    console.error(`    ✗ Health check error: ${e.message.slice(0, 100)}`);
  });

// Test 6: Module exports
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

// Summary after async tests settle
setTimeout(() => {
  section('=== Summary ===');
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total:  ${passed + failed}`);
  process.exit(failed > 0 ? 1 : 0);
}, 2000);
