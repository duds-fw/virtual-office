'use strict';
/**
 * collab-notify.js — fire-and-forget side effects for task transitions:
 * post to Slack and move the linked Trello card.
 *
 * Reads credentials from opencode.jsonc. Never throws; failures are logged.
 * All calls are best-effort and never block the office's request path.
 */

const fs = require('fs');
const { IS_THE_OFFICE } = require('./office-paths');

const CONFIG = process.env.OPENCODE_CONFIG || '/home/opencode/.config/opencode/opencode.jsonc';

function loadConfig() {
  try { return JSON.parse(fs.readFileSync(CONFIG, 'utf8')); } catch (e) { return null; }
}

function creds() {
  const d = loadConfig();
  if (!d || !d.mcp || !d.mcp.servers) return {};
  const slack = (d.mcp.servers.slack && d.mcp.servers.slack.environment) || {};
  const trello = (d.mcp.servers.trello && d.mcp.servers.trello.environment) || {};
  return {
    slackToken: slack.SLACK_MCP_XOXB_TOKEN || slack.SLACK_MCP_XOXP_TOKEN || null,
    trelloKey: trello.TRELLO_API_KEY || null,
    trelloToken: trello.TRELLO_API_TOKEN || null,
  };
}

function isHarbor(task) {
  const s = `${task.title || ''} ${task.description || ''} ${task.projectId || ''}`.toLowerCase();
  return s.includes('harbor');
}

const STATUS_LIST = {
  ready: 'To Do', backlog: 'To Do',
  in_progress: 'In Progress',
  done: 'Done', cancelled: 'Done',
  blocked: 'To Do',
};

const ROLE_IDENTITY = {
  orchestrator_lead: { name: 'Orchestrator Lead', emoji: ':robot_face:' },
  product_owner: { name: 'Product Owner', emoji: ':clipboard:' },
  product_owner_product_manager: { name: 'Product Owner', emoji: ':clipboard:' },
  business_enablement: { name: 'Business Enablement', emoji: ':briefcase:' },
  software_engineer: { name: 'Software Engineer', emoji: ':computer:' },
  devops_sre: { name: 'DevOps SRE', emoji: ':gear:' },
  quality_assurance: { name: 'QA', emoji: ':mag:' },
  ui_ux: { name: 'UI/UX', emoji: ':art:' },
  ui_ux_designer: { name: 'UI/UX', emoji: ':art:' },
  database_engineer: { name: 'Database Engineer', emoji: ':floppy_disk:' },
  security: { name: 'Security', emoji: ':shield:' },
  network_and_security: { name: 'Security', emoji: ':shield:' },
  data_analyst: { name: 'Data Analyst', emoji: ':bar_chart:' },
  ai_engineer: { name: 'AI Engineer', emoji: ':brain:' },
};

async function slackPost(channel, text, role) {
  const { slackToken } = creds();
  if (!slackToken) return;
  const payload = { channel, text };
  const ident = role ? ROLE_IDENTITY[role] : null;
  if (ident) { payload.username = ident.name; payload.icon_emoji = ident.emoji; }
  try {
    await fetch('https://slack.com/api/chat.postMessage', {
      method: 'POST',
      headers: { Authorization: `Bearer ${slackToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (e) { console.error('[collab-notify] slack post failed:', e.message); }
}

async function resolveChannel(name) {
  const { slackToken } = creds();
  if (!slackToken) return null;
  try {
    const r = await fetch(`https://slack.com/api/conversations.list?types=public_channel,private_channel&limit=200`, {
      headers: { Authorization: `Bearer ${slackToken}` },
    });
    const body = await r.json();
    const ch = (body.channels || []).find((c) => c.name === name);
    return ch ? ch.id : null;
  } catch (e) { console.error('[collab-notify] resolve channel failed:', e.message); return null; }
}

async function trelloMove(cardId, boardId, listName) {
  const { trelloKey, trelloToken } = creds();
  if (!trelloKey || !trelloToken || !boardId) return;
  try {
    // find list id by name
    const lr = await fetch(`https://api.trello.com/1/boards/${boardId}/lists?key=${trelloKey}&token=${trelloToken}`);
    const lists = await lr.json();
    const list = (lists || []).find((l) => l.name === listName);
    if (!list) return;
    await fetch(`https://api.trello.com/1/cards/${cardId}?idList=${list.id}&key=${trelloKey}&token=${trelloToken}`, { method: 'PUT' });
    await fetch(`https://api.trello.com/1/cards/${cardId}/actions/comments?text=${encodeURIComponent('status -> ' + listName)}&key=${trelloKey}&token=${trelloToken}`, { method: 'POST' });
  } catch (e) { console.error('[collab-notify] trello move failed:', e.message); }
}

async function notifyTaskStatus(task, status, who) {
  if (!task) return;
  // Speaking on the office's shared surfaces (Slack, Trello) is the office's
  // alone. A scratch copy or a test harness reads the same global credentials
  // file, so without this guard every ephemeral office would post to the real
  // channels and move the real cards (the "Harbor shift journal" spam).
  if (!IS_THE_OFFICE) return;
  const channelName = status === 'blocked' ? 'alerts' : (task.slackChannel || (isHarbor(task) ? 'harbor' : 'foundry'));
  const cid = await resolveChannel(channelName);
  if (cid) {
    const msg = `"${task.title}" -> ${status}${who ? ' (by ' + who + ')' : ''}`;
    await slackPost(cid, msg, task.role);
  }
  if (task.trelloCardId && task.trelloBoardId) {
    const listName = STATUS_LIST[status] || 'To Do';
    await trelloMove(task.trelloCardId, task.trelloBoardId, listName);
  }
}

module.exports = { notifyTaskStatus };