#!/usr/bin/env node
'use strict';
/**
 * foundry-outbox.js — the delivery notice Foundry sends to Harbor.
 *
 * A project that came from Harbor is not Foundry's to close: Harbor owns the
 * business need and the acceptance, and the office may not accept its own
 * delivery (P7). So the office delivers *to* the client and waits for the
 * verdict.
 *
 * The notice goes out when the project's own done gate would hold — every
 * criterion met with evidence, every task that produced the evidence done —
 * and the project has entered `acceptance`. It carries the evidence: the
 * criterion verdicts, the deliverables (each with its commit ref), and the
 * hours the work took against the budget it was given.
 *
 * The module runs inside the office process (server.js loads it), so the
 * board it reads is the server's own state.
 */

const fs = require('fs');
const path = require('path');
const io = require('./interoffice.js');
const agency = require('./agency.js');

const STATE_DIR = process.env.AGENCY_STATE_DIR
  ? path.resolve(process.env.AGENCY_STATE_DIR)
  : '/home/opencode/state';
const LOG = path.join(STATE_DIR, 'interoffice-foundry-log.jsonl');

/** The contact this office sends under. Kael is the delivery lead. */
const CONTACT = 'kael';

function log(entry) {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.appendFileSync(LOG, `${JSON.stringify({ at: new Date().toISOString(), ...entry })}\n`);
}

/**
 * Is this project ready to be handed to its client?
 *
 * Readiness is the office's own done gate, not a judgement: the project must
 * be in `acceptance`, every criterion must be met with evidence, and every
 * task that produced the evidence must be done.
 */
function isReady(project, tasksById) {
  if (!project.handoff || project.handoff.to !== 'harbor') return false;
  if (project.status !== 'acceptance') return false;
  const gate = agency.pipeline.checkDoneGates(project, tasksById);
  return gate.ok === true;
}

/** The evidence the client needs to accept: criteria, deliverables, cost. */
function deliveryPayload(project, tasksById) {
  const criteria = (project.acceptanceCriteria || []).map((c) => ({
    id: c.id,
    text: c.text,
    met: c.met === true,
    metBy: Array.isArray(c.metBy) ? c.metBy : [],
    evidence: c.evidence || null,
  }));
  const own = Object.values(tasksById || {}).filter((t) => t.projectId === project.id);
  const done = own.filter((t) => t.status === 'done');
  const deliverables = done
    .filter((t) => t.deliverable)
    .map((t) => ({
      taskId: t.id,
      title: t.title,
      role: t.role,
      kind: t.deliverable.kind,
      summary: t.deliverable.summary,
      ref: t.deliverable.ref,
    }));
  const hoursSpent = done.reduce((n, t) => n + (Number(t.estimateHours) || 0), 0);
  return {
    harborProjectId: project.handoff.partnerProjectId,
    foundryProjectId: project.id,
    summary: (project.delivery && project.delivery.summary) || `Delivery of "${project.name}" is ready for acceptance.`,
    criteria,
    deliverables,
    budgetHours: project.budgetHours || null,
    hoursSpent,
    deliveredAt: new Date().toISOString(),
  };
}

/** Send the delivery notice and record that it was sent. */
function sendDeliveryReady(project, tasksById) {
  const payload = deliveryPayload(project, tasksById);
  const envelope = io.send({
    from: 'foundry',
    to: 'harbor',
    kind: 'delivery_ready',
    contact: CONTACT,
    priority: 'normal',
    payload,
  });
  agency.recordHandoff(project.id, {
    state: 'proposed',
    proposalMessageId: envelope.id,
    sentAt: Date.now(),
  });
  log({
    direction: 'foundry-sent',
    kind: envelope.kind,
    messageId: envelope.id,
    foundryProjectId: project.id,
    harborProjectId: payload.harborProjectId,
    criteria: payload.criteria.map((c) => ({ id: c.id, met: c.met })),
  });
  return envelope;
}

/**
 * One pass of the outbox.
 *
 * Every send is idempotent: the notice is keyed on the handoff state, so a
 * project that has already been announced is not announced again.
 */
function once() {
  const d = agency.load();
  const tasksById = agency.tasksById(d);
  let notices = 0;

  for (const project of d.projects || []) {
    const h = project.handoff;
    if (!h || h.to !== 'harbor') continue;
    if (h.state !== 'requested' && h.state !== 'rework_requested') continue;
    if (!isReady(project, tasksById)) continue;
    sendDeliveryReady(project, tasksById);
    notices += 1;
  }

  console.log(`[foundry-outbox] ${notices} delivery notice(s) sent`);
  return { notices };
}

module.exports = { once, sendDeliveryReady, deliveryPayload, isReady, STATE_DIR, LOG };

if (require.main === module) {
  try {
    once();
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
