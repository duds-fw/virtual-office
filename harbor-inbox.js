#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const io = require('./interoffice.js');

const DAEMON = process.argv.includes('--daemon');
const INTERVAL = Number(process.env.INTEROFFICE_DAEMON_MS) ||
  (DAEMON ? 10 * 60 * 1000 : 0);

const STATE_DIR = process.env.AGENCY_STATE_DIR
  ? path.resolve(process.env.AGENCY_STATE_DIR)
  : '/home/stocks/state';
const LOG = path.join(STATE_DIR, 'interoffice-harbor-log.jsonl');

if (!process.env.INTEROFFICE_BRIDGE_SECRET) {
  console.error('INTEROFFICE_BRIDGE_SECRET is required');
  process.exit(2);
}

function log(entry) {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.appendFileSync(LOG, `${JSON.stringify(entry)}\n`);
}

async function once() {
  const messages = io.readAll({ from: 'foundry', to: 'harbor' });
  let handled = 0;
  for (const m of messages) {
    log({
      at: new Date().toISOString(),
      direction: 'harbor-received',
      messageId: m.id,
      kind: m.kind,
      replyTo: m.replyTo,
      state: m.payload && m.payload.state,
      foundryProjectId: m.payload && m.payload.foundryProjectId,
      summary: m.payload && m.payload.summary,
    });
    console.log(
      `[harbor-inbox] ${m.kind} from Foundry: ` +
      `${m.payload && m.payload.foundryProjectId || m.payload && m.payload.state}`,
    );
    io.markProcessed({ envelope: m, byOffice: 'harbor' });
    handled += 1;
  }
  console.log(`[harbor-inbox] scanned ${messages.length}, handled ${handled}`);
}

module.exports = { once, STATE_DIR, LOG };

if (require.main === module) {
  Promise.resolve(once()).then(() => {
    if (DAEMON) {
      setInterval(() => once().catch((e) => console.error(e.message)), INTERVAL);
      console.log(`[harbor-inbox] daemon every ${INTERVAL / 1000}s`);
    }
  }).catch((e) => { console.error(e.message); process.exitCode = 1; });
}
