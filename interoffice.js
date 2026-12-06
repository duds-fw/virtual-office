'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const EXCHANGE_DIR =
  process.env.INTEROFFICE_EXCHANGE_DIR || '/home/shared/interoffice-exchange';

const PROTOCOL = 'io/1';

const OFFICES = new Set(['harbor', 'foundry']);
const MESSAGE_KINDS = new Set([
  'project_proposal',
  'proposal_ack',
  'status_update',
  'build_question',
  'uatt_result',
  'rework_request',
  'delivery_ready',
  'accepted',
  'rejected',
  // Employee conversation traffic (ecosystem.js owns these; the inboxes skip them).
  'employee_message',
  'meeting_turn',
  'task_delegation',
  'task_delegation_result',
]);

function dir(...parts) {
  const p = path.join(EXCHANGE_DIR, ...parts);
  fs.mkdirSync(p, { recursive: true });
  return p;
}

function secret() {
  const value = process.env.INTEROFFICE_BRIDGE_SECRET;
  if (!value) return null;
  return value;
}

function canonical(envelope) {
  const { signature, ...rest } = envelope;
  return JSON.stringify(rest);
}

function sign(envelope) {
  const hmac = crypto.createHmac('sha256', secret());
  hmac.update(canonical(envelope));
  return hmac.digest('hex');
}

function verify(envelope) {
  if (!secret()) return false;
  if (typeof envelope.signature !== 'string' || envelope.signature.length !== 64) {
    return false;
  }
  try {
    const expected = sign(envelope);
    return crypto.timingSafeEqual(
      Buffer.from(expected, 'hex'),
      Buffer.from(envelope.signature, 'hex'),
    );
  } catch (_) {
    return false;
  }
}

function now() {
  return new Date().toISOString();
}

function makeId() {
  return `io_${crypto.randomUUID()}`;
}

function safeEnvelope(base) {
  if (!base || typeof base !== 'object') {
    throw new Error('message must be an object');
  }
  if (!OFFICES.has(base.from)) throw new Error(`invalid sender: ${base.from}`);
  if (!OFFICES.has(base.to)) throw new Error(`invalid receiver: ${base.to}`);
  if (!MESSAGE_KINDS.has(base.kind)) throw new Error(`invalid message kind: ${base.kind}`);
  if (base.from === base.to) throw new Error('sender and receiver cannot be the same office');
  if (typeof base.payload !== 'object' || base.payload === null) throw new Error('payload must be an object');
}

function writeAtomic(file, value) {
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, file);
}

function requireSecret() {
  if (!secret()) throw new Error('INTEROFFICE_BRIDGE_SECRET is not set.');
  return secret();
}

function send({ from, to, kind, payload, contact = 'unknown', priority = 'normal', replyTo = null }) {
  safeEnvelope({ from, to, kind, payload });
  requireSecret();

  const envelope = {
    protocol: PROTOCOL,
    id: makeId(),
    from,
    fromContact: contact,
    to,
    kind,
    priority,
    replyTo,
    createdAt: now(),
    payload,
  };
  envelope.signature = sign(envelope);

  const ledger = dir(`${from}_to_${to}`);
  const file = path.join(ledger, `${envelope.id}.json`);
  writeAtomic(file, envelope);
  return envelope;
}

function readAll({ from, to, limit = 100 }) {
  requireSecret();
  if (!OFFICES.has(from) || !OFFICES.has(to) || from === to) {
    throw new Error('from and to must be different office names');
  }
  const ledger = path.join(EXCHANGE_DIR, `${from}_to_${to}`);
  if (!fs.existsSync(ledger)) return [];

  const files = fs.readdirSync(ledger).filter((name) => name.endsWith('.json')).sort();
  const out = [];
  for (const name of files.slice(-limit)) {
    try {
      const env = JSON.parse(fs.readFileSync(path.join(ledger, name), 'utf8'));
      if (verify(env)) out.push(env);
    } catch (_) {
      // Keep broken files.
    }
  }
  return out;
}

function markProcessed({ envelope }) {
  if (!envelope || !envelope.id || !envelope.from || !envelope.to) {
    throw new Error('envelope id/from/to are required');
  }
  const ledger = path.join(EXCHANGE_DIR, `${envelope.from}_to_${envelope.to}`);
  const file = path.join(ledger, `${envelope.id}.json`);
  const processed = dir('processed', `${envelope.from}_to_${envelope.to}`);
  if (!fs.existsSync(file)) return false;
  fs.renameSync(file, path.join(processed, `${envelope.id}.json`));
  return true;
}

module.exports = {
  OFFICES,
  MESSAGE_KINDS,
  EXCHANGE_DIR,
  sign,
  verify,
  send,
  readAll,
  markProcessed,
};
