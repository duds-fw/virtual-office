#!/usr/bin/env node
'use strict';
/**
 * foundry-inbox.js — what Foundry receives from Harbor.
 *
 * The inbox turns a Harbor proposal into work this office can staff, and it
 * closes the loop when Harbor answers the delivery:
 *
 *   project_proposal  a request becomes a Foundry project with `client:
 *                     'harbor'`, carrying the client's own acceptance
 *                     checklist, and a Planning task the office can staff.
 *                     A request that is already on the board is adopted
 *                     rather than duplicated — a client that sends the same
 *                     request twice is asking for the same work.
 *   uatt_result       the client has checked the delivery.
 *   accepted          the client accepted: the project may close, if the
 *                     done gate still holds.
 *   rework_request    the client sent it back: the project returns to
 *                     planning.
 *   rejected          the client refused the delivery.
 *
 * The delivery notice itself is sent by the outbox, so that every message
 * Foundry sends goes through one file.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const io = require('./interoffice.js');

// Employee conversation traffic is read and marked by ecosystem.js, not here.
const ECOSYSTEM_KINDS = new Set(['employee_message', 'meeting_turn', 'task_delegation', 'task_delegation_result']);
// This office's own credential: the path belongs to office-paths.js, the
// office's single owner of its paths. The inbox used to keep a rule of its
// own — a hardcoded /root path — so a deployment that does not run as
// root would read no secret at all and drop every inbound message.
const { OWNER_SECRET_FILE } = require('./office-paths');

const DAEMON = process.argv.includes('--daemon');
const INTERVAL = Number(process.env.INTEROFFICE_DAEMON_MS) ||
  (DAEMON ? 10 * 60 * 1000 : 0);

function ownerSecret() {
  try {
    return fs.readFileSync(OWNER_SECRET_FILE, 'utf8').trim();
  } catch (_) {
    return null;
  }
}

function agencyBase() {
  const port = process.env.PORT || 9012;
  return `http://${process.env.HOST || '127.0.0.1'}:${port}`;
}

/** A call to this office's own board API, as the owner. */
async function agencyCall(method, route, body) {
  const secretValue = ownerSecret();
  if (!secretValue) {
    console.error('[foundry-inbox] no owner secret for Foundry agency');
    return null;
  }
  const res = await fetch(`${agencyBase()}${route}`, {
    method,
    headers: {
      'X-Agency-Token': `owner.${secretValue}`,
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  try { json = await res.json(); } catch (_) { json = null; }
  if (!res.ok || (json && json.ok === false)) {
    const reason = (json && json.error && json.error.code) || res.status;
    const message = (json && json.error && json.error.message) || 'agency call failed';
    throw new Error(`agency ${method} ${route} failed: ${reason} ${message}`);
  }
  return json;
}

async function createFoundryProject(message) {
  const secretValue = ownerSecret();
  if (!secretValue) {
    console.error('[foundry-inbox] no owner secret for Foundry agency; using local fallback id');
    return null;
  }
  const payload = message.payload || {};
  const body = {
    name: payload.title || message.kind,
    goal:
      (payload.goal || payload.description) ||
      payload.title ||
      message.kind,
    client: 'harbor',
    budgetHours:
      typeof payload.estimatedHours === 'number'
        ? payload.estimatedHours
        : 8,
    // The request came from Harbor: the handoff record says which Harbor
    // project asked, so the delivery notice can be addressed back.
    handoff: { to: 'harbor', partnerProjectId: payload.harborProjectId || null },
  };
  const res = await fetch(`${agencyBase()}/api/agency/project`, {
    method: 'POST',
    headers: {
      'X-Agency-Token': `owner.${secretValue}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`agency create failed: ${res.status}`);
  const json = await res.json();
  if (!json || !json.ok) throw new Error(`agency create rejected: ${JSON.stringify(json).slice(0, 200)}`);
  return (json.project && (json.project.id || json.project.projectId)) || null;
}

/**
 * The Foundry project that already carries this request, if there is one.
 *
 * A client that sends the same request again is asking for the same work, so
 * the second proposal joins the project that is already open instead of
 * starting a second one.
 */
async function findExistingProject(message) {
  const payload = message.payload || {};
  const title = (payload.title || '').trim().toLowerCase();
  if (!title) return null;
  const list = await agencyCall('GET', '/api/agency/projects');
  const projects = (list && list.projects) || [];
  const hit = projects.find((p) => p.client === 'harbor' && String(p.name || '').trim().toLowerCase() === title);
  return hit ? hit.id : null;
}

/**
 * Turn an incoming Harbor request into staffable Foundry work.
 *
 * Foundry's tick only staffs tasks, so a proposal must become a task before
 * the office self-executes.
 */
async function createFoundryTask(projectId, message) {
  var sv = ownerSecret();
  if (!sv || !projectId) return null;
  var payload = (message && message.payload) || {};
  var body = {
    title: ("Deliver " + String(payload.title || payload.kind || "Harbor request")).slice(0, 120),
    projectId: projectId,
    phase: "Planning",
    role: "product_owner_product_manager",
    estimateHours: typeof payload.estimatedHours === "number" ? payload.estimatedHours : 8,
    description: typeof payload.description === "string" ? payload.description.slice(0, 4000) : "Harbor build request (interoffice proposal)",
  };
  try {
    var res = await fetch(agencyBase() + "/api/agency/task", {
      method: "POST",
      headers: { "X-Agency-Token": "owner." + sv, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    var json = await res.json();
    if (!res.ok || !json || json.ok === false) return null;
    var t = json && (json.task || json);
    return t && t.id ? t.id : null;
  } catch (e) {
    return null;
  }
}

/**
 * Put the client's checklist on the Foundry project.
 *
 * A new project takes the checklist as given. An existing project keeps what
 * it has already verified: the merge adds criteria the client has since
 * added and never clears a verdict that was reached against evidence.
 */
async function applyCriteria(projectId, message, merge) {
  const payload = message.payload || {};
  const criteria = Array.isArray(payload.acceptanceCriteria) ? payload.acceptanceCriteria : [];
  if (!criteria.length) return null;
  const body = merge
    ? { merge: true, acceptanceCriteria: criteria }
    : { acceptanceCriteria: criteria };
  const res = await agencyCall('POST', `/api/agency/project/${projectId}/acceptance-criteria`, body);
  return res && res.criteria ? res.criteria : null;
}

/** The Foundry project a verdict message is about. */
async function findProjectForVerdict(payload) {
  if (payload && payload.foundryProjectId) return payload.foundryProjectId;
  const harborProjectId = payload && payload.harborProjectId;
  if (!harborProjectId) return null;
  const list = await agencyCall('GET', '/api/agency/projects');
  const projects = (list && list.projects) || [];
  const hit = projects.find((p) => p.handoff && p.handoff.partnerProjectId === harborProjectId);
  return hit ? hit.id : null;
}

/** Record a step of the handoff on the Foundry project. */
async function recordHandoff(projectId, patch) {
  if (!projectId) return null;
  try {
    return await agencyCall('POST', `/api/agency/project/${projectId}/handoff`, patch);
  } catch (e) {
    console.error('[foundry-inbox] handoff record failed:', e.message);
    return null;
  }
}

/** The handoff state a Foundry project is in right now. */
async function handoffState(projectId) {
  try {
    const list = await agencyCall('GET', '/api/agency/projects');
    const projects = (list && list.projects) || [];
    const hit = projects.find((p) => p.id === projectId);
    return hit && hit.handoff ? hit.handoff.state : null;
  } catch (e) {
    return null;
  }
}

/**
 * Record the client's verdict on the handoff.
 *
 * The client answers a delivery, so the record has been through `delivered`
 * whether or not the UAT result was seen first. A verdict that arrives on its
 * own therefore walks `delivered` on the way: the answer to a delivery must
 * not be refused because the office has not marked the delivery as delivered.
 */
async function recordVerdict(projectId, state, patch) {
  const current = await handoffState(projectId);
  if (current === 'proposed') {
    await recordHandoff(projectId, { state: 'delivered' });
  }
  return recordHandoff(projectId, { state, ...patch });
}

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
    // Employee conversation kinds belong to ecosystem.js, which reads and
    // marks them itself; this inbox replies to everything it reads.
    if (ECOSYSTEM_KINDS.has(m.kind)) continue;
    let foundryProjectId = null;
    let foundryTaskId = null;
    let state = m.kind === 'project_proposal' ? 'triaged' : 'received';

    if (m.kind === 'project_proposal') {
      let adopted = false;
      try {
        foundryProjectId = await findExistingProject(m);
        adopted = Boolean(foundryProjectId);
      } catch (e) {
        console.error('[foundry-inbox] project lookup failed:', e.message);
      }
      if (!foundryProjectId) {
        try {
          foundryProjectId = await createFoundryProject(m);
        } catch (e) {
          console.error('[foundry-inbox] project creation failed:', e.message);
          foundryProjectId = `fpr_${crypto.randomUUID()}`;
        }
      }
      if (foundryProjectId && !String(foundryProjectId).startsWith('fpr_')) {
        if (adopted) {
          // The request joins the project that is already open: link it, put
          // the checklist on it, and do not open a second task for the same
          // request.
          await recordHandoff(foundryProjectId, {
            to: 'harbor',
            partnerProjectId: (m.payload && m.payload.harborProjectId) || null,
          });
          await applyCriteria(foundryProjectId, m, true);
        } else {
          await applyCriteria(foundryProjectId, m, false);
          foundryTaskId = await createFoundryTask(foundryProjectId, m);
        }
      }
    } else if (m.kind === 'accepted' || m.kind === 'rework_request' || m.kind === 'rejected' || m.kind === 'uatt_result') {
      const projectId = await findProjectForVerdict(m.payload || {});
      if (projectId) {
        if (m.kind === 'accepted') {
          try {
            await agencyCall('POST', `/api/agency/project/${projectId}/accept`, { accept: true });
          } catch (e) {
            console.error('[foundry-inbox] closing on acceptance failed:', e.message);
          }
          await recordVerdict(projectId, 'accepted', {
            decision: 'accept',
            decidedAt: Date.now(),
            note: (m.payload && m.payload.note) || null,
          });
        } else if (m.kind === 'rework_request') {
          try {
            await agencyCall('POST', `/api/agency/project/${projectId}/accept`, { accept: false });
          } catch (e) {
            console.error('[foundry-inbox] returning for rework failed:', e.message);
          }
          await recordVerdict(projectId, 'rework_requested', {
            decision: 'rework',
            decidedAt: Date.now(),
            note: (m.payload && m.payload.note) || null,
          });
        } else if (m.kind === 'rejected') {
          try {
            await agencyCall('POST', `/api/agency/project/${projectId}/cancel`, {});
          } catch (e) {
            console.error('[foundry-inbox] cancelling on rejection failed:', e.message);
          }
          await recordVerdict(projectId, 'rejected', {
            decision: 'reject',
            decidedAt: Date.now(),
            note: (m.payload && m.payload.note) || null,
          });
        } else {
          await recordHandoff(projectId, {
            state: 'delivered',
            note: (m.payload && m.payload.note) || null,
          });
        }
        foundryProjectId = projectId;
        state = m.kind;
      }
    }

    const payload = {
      protocol: 'io/1',
      messageId: m.id,
      state,
      // The reply answers one request, so it names it: the client can only
      // find the project it asked for by the id the request carried.
      harborProjectId: (m.payload && m.payload.harborProjectId) || null,
      foundryProjectId,
      foundryTaskId,
      foundryOwner: 'kael',
      receivedAt: new Date().toISOString(),
      summary:
        `Foundry acknowledged: ${m.kind} "${m.payload && (m.payload.title || m.kind)}"` +
        (foundryProjectId ? ` → Foundry project ${foundryProjectId}'` : ''),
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
  return { scanned: messages.length, acknowledged };
}

module.exports = { once, STATE_DIR, LOG, ownerSecretFile: OWNER_SECRET_FILE };

if (require.main === module) {
  Promise.resolve(once()).then(() => {
    if (DAEMON) {
      setInterval(() => once().catch((e) => console.error(e.message)), INTERVAL);
      console.log(`[foundry-inbox] daemon every ${INTERVAL / 1000}s`);
    }
  }).catch((e) => { console.error(e.message); process.exitCode = 1; });
}
