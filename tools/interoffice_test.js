'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const exchange = fs.mkdtempSync(path.join(os.tmpdir(), 'interoffice-'));
process.env.INTEROFFICE_BRIDGE_SECRET = 'test-bridge-secret';
process.env.INTEROFFICE_EXCHANGE_DIR = exchange;

const io = require('../interoffice.js');

function clean() {
  fs.rmSync(exchange, { recursive: true, force: true });
  process.env.INTEROFFICE_EXCHANGE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'interoffice-'));
}

let ex = process.env.INTEROFFICE_EXCHANGE_DIR;
const message = io.send({
  from: 'harbor',
  to: 'foundry',
  kind: 'project_proposal',
  contact: 'ella',
  priority: 'normal',
  payload: { title: 'Bridge test', acceptanceCriteria: ['one'] },
});

const read = io.readAll({ from: 'harbor', to: 'foundry' });
assert.strictEqual(read.length, 1);
assert.strictEqual(read[0].payload.title, 'Bridge test');
assert.strictEqual(io.verify(read[0]), true);

const tampered = JSON.parse(JSON.stringify(read[0]));
tampered.signature = read[0].signature;
tampered.payload.title = 'tampered';
assert.strictEqual(io.verify(tampered), false);

const marked = io.markProcessed({ envelope: read[0] });
assert.strictEqual(marked, true);
const after = io.readAll({ from: 'harbor', to: 'foundry' });
assert.strictEqual(after.length, 0);

fs.rmSync(ex, { recursive: true, force: true });
console.log('interoffice tests pass');
