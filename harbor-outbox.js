#!/usr/bin/env node
'use strict';
/**
 * harbor-outbox.js — everything Harbor sends to Foundry.
 *
 * Until this file existed the bridge was a half-wired protocol: the message
 * kinds were defined, the secret was set, both inboxes ran, and no
 * production code path ever called `io.send` with `from: 'harbor'`. A Harbor
 * request had to be written by hand. This module is the other half.
 *
 * It owns two sends, and both of them are answers to something on Harbor's
 * own board — nothing here invents work:
 *
 *   1. a **proposal**. A project on Harbor's board that is handed to Foundry
 *      (`project.handoff.to === 'foundry'`) and has not been sent yet goes
 *      over the bridge as a signed `project_proposal`, carrying the client's
 *      typed acceptance checklist and the budget estimate. The checklist
 *      travels with the request because the client owns acceptance: Foundry
 *      builds against the checklist Harbor wrote.
 *
 *   2. a **verdict**. When Foundry answers with `delivery_ready`, Harbor's
 *      inbox records the delivery and the verdict it implies (every criterion
 *      met, or the ones that are not). This module sends that verdict back as
 *      `uatt_result` followed by `accepted`, `rework_request` or `rejected`.
 *
 * The module runs inside the office process (server.js loads it), so the
 * board it reads is the server's own state and the record it writes is the
 * server's own record. Run by hand it reads the state file and its writes
 * may be overwritten by the running office — it is a tool, not a second
 * office.
 */

const fs = require('fs');
const path = require('path');
const io = require('./interoffice.js');
const agency = require('./agency.js');

const STATE_DIR = process.env.AGENCY_STATE_DIR
  ? path.resolve(process.env.AGENCY_STATE_DIR)
  : '/home/stocks/state';
const LOG = path.join(STATE_DIR, 'interoffice-harbor-log.jsonl');

/** The contact this office sends under. Ella is the tech liaison. */
const CONTACT = 'ella';

function log(entry) {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.appendFileSync(LOG, `${JSON.stringify({ at: new Date().toISOString(), ...entry })}\n`);
}

/**
 * The proposal payload for a request.
 *
 * The checklist is the client's own: `{id, text}` pairs, the same shape the
 * project pipeline stores. The verdict fields (`met`, `metBy`) are not sent —
 * a checklist is a plan of what will be checked, and the verdict is reached
 * later, against evidence.
 */
function proposalPayload(project) {
  const criteria = (project.acceptanceCriteria || []).map((c) => ({ id: c.id, text: c.text }));
  return {
    title: project.name,
    goal: project.goal,
    description: project.goal,
    estimatedHours: Number(project.budgetHours) || 8,
    harborProjectId: project.id,
    acceptanceCriteria: criteria,
  };
}

/** Send one proposal and record that it was sent. */
function sendProposal(project) {
  const envelope = io.send({
    from: 'harbor',
    to: 'foundry',
    kind: 'project_proposal',
    contact: CONTACT,
    priority: 'normal',
    payload: proposalPayload(project),
  });
  agency.recordHandoff(project.id, {
    state: 'proposed',
    proposalMessageId: envelope.id,
    sentAt: Date.now(),
  });
  log({
    direction: 'harbor-sent',
    kind: envelope.kind,
    messageId: envelope.id,
    harborProjectId: project.id,
    title: project.name,
  });
  return envelope;
}

/**
 * Send the verdict on a delivery.
 *
 * The UAT result comes first and the decision second: the result says what
 * the delivery was checked against, the decision says what Harbor does about
 * it. Both answer the delivery notice they reply to.
 */
function sendVerdict(project) {
  const h = project.handoff;
  const evidence = h.evidence || {};
  const criteria = Array.isArray(evidence.criteria) ? evidence.criteria : [];
  const wanted = (project.acceptanceCriteria || []).map((c) => c.id);
  const unmet = wanted.filter((id) => {
    const got = criteria.find((c) => c.id === id);
    return !(got && got.met === true);
  });
  const decision = h.decision === 'accept' ? 'accepted' : h.decision === 'reject' ? 'rejected' : 'rework_request';
  const state = decision === 'accepted' ? 'accepted' : decision === 'rejected' ? 'rejected' : 'rework_requested';

  const uatt = io.send({
    from: 'harbor',
    to: 'foundry',
    kind: 'uatt_result',
    contact: CONTACT,
    replyTo: h.deliveryMessageId || null,
    payload: {
      harborProjectId: project.id,
      foundryProjectId: h.partnerProjectId || null,
      result: decision === 'accepted' ? 'pass' : 'fail',
      criteria: wanted.map((id) => {
        const got = criteria.find((c) => c.id === id);
        return { id, met: Boolean(got && got.met === true) };
      }),
      unmet,
      note: h.note || null,
      decidedAt: new Date().toISOString(),
    },
  });

  const reply = io.send({
    from: 'harbor',
    to: 'foundry',
    kind: decision,
    contact: CONTACT,
    replyTo: h.deliveryMessageId || null,
    payload: {
      harborProjectId: project.id,
      foundryProjectId: h.partnerProjectId || null,
      decision: decision === 'accepted' ? 'accept' : decision === 'rejected' ? 'reject' : 'rework',
      note: h.note || null,
      decidedBy: h.decidedBy || 'po',
      decidedAt: new Date().toISOString(),
    },
  });

  agency.recordHandoff(project.id, { state, verdictSentAt: Date.now() });
  log({
    direction: 'harbor-sent',
    kind: decision,
    messageId: reply.id,
    uattMessageId: uatt.id,
    harborProjectId: project.id,
    unmet,
  });
  return reply;
}

/**
 * One pass of the outbox.
 *
 * Every send is idempotent: a project is only proposed once, and a verdict is
 * only sent once, because both are keyed on the handoff state the office
 * records on the project.
 */
function once() {
  const d = agency.load();
  let proposals = 0;
  let verdicts = 0;

  for (const project of d.projects || []) {
    const h = project.handoff;
    if (!h || h.to !== 'foundry') continue;

    if (h.state === 'requested') {
      const criteria = project.acceptanceCriteria || [];
      if (!criteria.length) {
        // A request without a checklist cannot be accepted later, so it is
        // not sent. The client owns acceptance; the checklist is the client's.
        log({
          direction: 'harbor-declined',
          harborProjectId: project.id,
          reason: 'no_acceptance_criteria',
        });
        continue;
      }
      sendProposal(project);
      proposals += 1;
      continue;
    }

    if (h.state === 'delivered' && h.decision && !h.verdictSentAt) {
      sendVerdict(project);
      verdicts += 1;
    }
  }

  console.log(`[harbor-outbox] ${proposals} proposal(s) sent, ${verdicts} verdict(s) sent`);
  return { proposals, verdicts };
}

module.exports = { once, sendProposal, sendVerdict, proposalPayload, STATE_DIR, LOG };

if (require.main === module) {
  try {
    once();
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
