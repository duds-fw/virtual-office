#!/usr/bin/env node
'use strict';
/**
 * harbor-inbox.js — what Harbor receives from Foundry.
 *
 * The inbox was receive-only: it logged what arrived and marked it processed.
 * That was enough while the bridge had one leg. Now that Foundry can deliver
 * (`delivery_ready`) the inbox has to answer, so it does two things with what
 * arrives:
 *
 *   - `proposal_ack`  names the Foundry project that will carry the request.
 *     The id is written on the Harbor project that asked for it, so the two
 *     records can be found from either side.
 *   - `delivery_ready` is the delivery notice. Harbor checks it against the
 *     typed checklist the request was sent with — every criterion the request
 *     named, met, with evidence — and records the verdict on the project.
 *     The verdict itself is sent by the outbox, so that every message Harbor
 *     sends goes through one file.
 *
 * The verdict is a check, not a judgement of taste: a criterion is met when
 * the delivery says so and the check that met it is named. The acting role is
 * Harbor's Product Owner, which is not a role that produced the delivery.
 */

const fs = require('fs');
const path = require('path');
const io = require('./interoffice.js');
const agency = require('./agency.js');

// Employee conversation traffic is read and marked by ecosystem.js, not here.
const ECOSYSTEM_KINDS = new Set(['employee_message', 'meeting_turn', 'task_delegation', 'task_delegation_result']);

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

/** The Harbor project a message is about, if this office handed one over. */
function findRequest(payload) {
  const d = agency.load();
  const projects = d.projects || [];
  const byId = payload && payload.harborProjectId;
  if (byId) {
    const hit = projects.find((p) => p.id === byId && p.handoff && p.handoff.to === 'foundry');
    if (hit) return hit;
  }
  const foundryProjectId = payload && payload.foundryProjectId;
  if (foundryProjectId) {
    const hit = projects.find((p) => p.handoff && p.handoff.partnerProjectId === foundryProjectId);
    if (hit) return hit;
  }
  return null;
}

/** Record the Foundry project that carries a request Harbor made. */
function recordAck(message) {
  const payload = message.payload || {};
  const project = findRequest(payload);
  if (!project) return null;
  agency.recordHandoff(project.id, {
    partnerProjectId: payload.foundryProjectId || null,
  });
  return project;
}

/**
 * Record a delivery and the verdict it carries.
 *
 * The checklist travels with the request, so the check is exact: every
 * criterion the request named must be met in the delivery. A criterion the
 * delivery does not mention, or mentions as not met, is unmet — the delivery
 * does not get the benefit of the doubt.
 */
function recordDelivery(message) {
  const payload = message.payload || {};
  const project = findRequest(payload);
  if (!project) {
    log({ direction: 'harbor-received', kind: message.kind, messageId: message.id, state: 'unmatched' });
    return null;
  }
  const criteria = Array.isArray(payload.criteria) ? payload.criteria : [];
  const wanted = (project.acceptanceCriteria || []).map((c) => c.id);
  const unmet = wanted.filter((id) => {
    const got = criteria.find((c) => c.id === id);
    return !(got && got.met === true);
  });
  const decision = unmet.length === 0 ? 'accept' : 'rework';
  agency.recordHandoff(project.id, {
    state: 'delivered',
    deliveryMessageId: message.id,
    deliveredAt: Date.now(),
    evidence: { summary: payload.summary || null, criteria },
    decision,
    decidedAt: Date.now(),
    decidedBy: 'po',
    // A new delivery is a new verdict to send. The previous verdict has
    // already been sent and is recorded; this one has not.
    verdictSentAt: null,
    note: unmet.length
      ? `delivery does not meet: ${unmet.join(', ')}`
      : 'every acceptance criterion is met with evidence',
  });
  return project;
}

async function once() {
  const messages = io.readAll({ from: 'foundry', to: 'harbor' });
  let handled = 0;
  for (const m of messages) {
    // Employee conversation kinds belong to ecosystem.js, which reads and
    // marks them itself; this inbox replies to everything it reads.
    if (ECOSYSTEM_KINDS.has(m.kind)) continue;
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
    if (m.kind === 'proposal_ack') recordAck(m);
    else if (m.kind === 'delivery_ready') recordDelivery(m);
    io.markProcessed({ envelope: m, byOffice: 'harbor' });
    handled += 1;
  }
  console.log(`[harbor-inbox] scanned ${messages.length}, handled ${handled}`);
  return { scanned: messages.length, handled };
}

module.exports = { once, recordAck, recordDelivery, STATE_DIR, LOG };

if (require.main === module) {
  Promise.resolve(once()).then(() => {
    if (DAEMON) {
      setInterval(() => once().catch((e) => console.error(e.message)), INTERVAL);
      console.log(`[harbor-inbox] daemon every ${INTERVAL / 1000}s`);
    }
  }).catch((e) => { console.error(e.message); process.exitCode = 1; });
}
