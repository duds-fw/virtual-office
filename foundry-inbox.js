#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const io = require('./interoffice.js');

const DAEMON = process.argv.includes('--daemon');
const INTERVAL = Number(process.env.INTEROFFICE_DAEMON_MS) ||
  (DAEMON ? 10 * 60 * 1000 : 0);

const STATE_DIR = process.env.AGENCY_STATE_DIR
  ? path.resolve(process.env.AGENCY_STATE_DIR)
  : '/home/opencode/state';
const LOG = path.join(STATE_DIR, 'interoffice-foundry-log.jsonl');

if (!process.env.INTEROFFICE_BRIDGE_SECRET) {
  console.error('INTEROFFICE_BRIDGE_SECRET is required');
  process.exit(2);
}

function log(entry) {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.appendFileSync(LOG, `${JSON.stringify(entry)}\n`);
}

async function once() {
  const messages = io.readAll({ from: 'harbor', to: 'foundry' });
  let acknowledged = 0;
  const seen = new Set();
  for (const m of messages) {
    if (seen.has(m.id)) continue;
    seen.add(m.id);
    let foundryProjectId = `fpr_${crypto.randomUUID()}`;
    const payload = {
      protocol: 'io/1',
      messageId: m.id,
      state: m.kind === 'project_proposal' ? 'triaged' : 'received',
      foundryProjectId: m.kind === 'project_proposal' ? foundryProjectId : null,
      foundryOwner: 'kael',
      receivedAt: new Date().toISOString(),
      summary:
        `Foundry acknowledged: ${m.kind} "${m.payload && (m.payload.title || m.kind)}"`,
    };
    const reply = io.send({
      from: 'foundry',
      to: 'harbor',
      kind: m.kind === 'project_proposal' ? 'proposal_ack' : 'status_update',
      contact: 'kael',
      replyTo: m.id,
      priority: m.priority || 'normal',
      payload,
    });
    io.markProcessed({ envelope: m, byOffice: 'foundry' });
    log({
      at: new Date().toISOString(),
      direction: 'foundry-received',
      messageId: m.id,
      kind: m.kind,
      replyId: reply.id,
      state: payload.state,
      foundryProjectId,
    });
    acknowledged += 1;
  }
  console.log(`[foundry-inbox] scanned ${messages.length}, acknowledged ${acknowledged}`);
}

module.exports = { once, STATE_DIR, LOG };

if (require.main === module) {
  Promise.resolve(once()).then(() => {
    if (DAEMON) {
      setInterval(() => once().catch((e) => console.error(e.message)), INTERVAL);
      console.log(`[foundry-inbox] daemon every ${INTERVAL / 1000}s`);
    }
  }).catch((e) => { console.error(e.message); process.exitCode = 1; });
}
