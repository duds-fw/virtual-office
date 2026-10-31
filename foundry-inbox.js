#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const io = require('./interoffice.js');

const DAEMON = process.argv.includes('--daemon');
const INTERVAL = Number(process.env.INTEROFFICE_DAEMON_MS) ||
  (DAEMON ? 10 * 60 * 1000 : 0);

function ownerSecret() {
  const env = process.env.AGENCY_OWNER_SECRET_FILE;
  const files = [env, '/root/.config/virtual-office/owner.secret']
    .filter(Boolean);
  for (const file of files) {
    try {
      return require('fs').readFileSync(file, 'utf8').trim();
    } catch (_) {}
  }
  return null;
}

function agencyBase() {
  const port = process.env.PORT || 9012;
  return `http://${process.env.HOST || '127.0.0.1'}:${port}`;
}

async function createFoundryProject(message) {
  const secretValue = ownerSecret();
  if (!secretValue) {
    console.error('[foundry-inbox] no owner secret for Foundry agency; using local fallback id');
    return null;
  }
  const body = {
    name: (message.payload && message.payload.title) || message.kind,
    goal:
      (message.payload && (message.payload.goal || message.payload.description)) ||
      (message.payload && message.payload.title) ||
      message.kind,
    client: 'harbor',
    budgetHours:
      typeof (message.payload && message.payload.estimatedHours) === 'number'
        ? message.payload.estimatedHours
        : 8,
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
 * Turn an incoming Harbor request into staffable Foundry work.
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
    let foundryProjectId = null;
    let state = m.kind === 'project_proposal' ? 'triaged' : 'received';

    let foundryTaskId = null;
    if (m.kind === 'project_proposal') {
      try {
        foundryProjectId = await createFoundryProject(m);
        if (!foundryProjectId) {
          foundryProjectId = `fpr_${crypto.randomUUID()}`;
        }
      } catch (e) {
        console.error('[foundry-inbox] project creation failed:', e.message);
        foundryProjectId = `fpr_${crypto.randomUUID()}`;
      }
      if (foundryProjectId && !String(foundryProjectId).startsWith('fpr_')) {
        foundryTaskId = await createFoundryTask(foundryProjectId, m);
      }
    }

    const payload = {
      protocol: 'io/1',
      messageId: m.id,
      state,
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
