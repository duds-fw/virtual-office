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

function stripJsonComments(text) {
  let out = '';
  let i = 0;
  let inString = false;
  while (i < text.length) {
    const ch = text[i];
    if (inString) {
      out += ch;
      if (ch === '\\') { out += text[i + 1] || ''; i += 2; continue; }
      if (ch === '"') inString = false;
      i++;
      continue;
    }
    if (ch === '"') { inString = true; out += ch; i++; continue; }
    if (ch === '/' && text[i + 1] === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && text[i + 1] === '*') {
      i += 2;
      while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

function loadConfig() {
  try { return JSON.parse(stripJsonComments(fs.readFileSync(CONFIG, 'utf8'))); } catch (e) { return null; }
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
  ready: 'Ready', backlog: 'Backlog',
  in_progress: 'In Progress',
  review: 'Review',
  done: 'Done', cancelled: 'Done',
  blocked: 'Blocked',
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
  // agent ids (Foundry roster)
  po: { name: 'Product Owner', emoji: ':clipboard:' },
  pm: { name: 'Product Owner', emoji: ':clipboard:' },
  bdr: { name: 'Business Enablement', emoji: ':briefcase:' },
  be: { name: 'Business Enablement', emoji: ':briefcase:' },
  se: { name: 'Software Engineer', emoji: ':computer:' },
  dso: { name: 'DevOps SRE', emoji: ':gear:' },
  qa: { name: 'QA', emoji: ':mag:' },
  ux: { name: 'UI/UX', emoji: ':art:' },
  dba: { name: 'Database Engineer', emoji: ':floppy_disk:' },
  nse: { name: 'Security', emoji: ':shield:' },
  da: { name: 'Data Analyst', emoji: ':bar_chart:' },
  ai: { name: 'AI Engineer', emoji: ':brain:' },
  l6: { name: 'Orchestrator Lead', emoji: ':robot_face:' },
};

async function slackPost(channel, text, identity, threadTs) {
  const { slackToken } = creds();
  if (!slackToken) return { ok: false, error: 'no_slack_token' };
  const payload = { channel, text };
  const ident = identity && typeof identity === 'object' ? identity : (identity ? ROLE_IDENTITY[identity] : null);
  if (ident) { payload.username = ident.name; payload.icon_emoji = ident.emoji; }
  if (threadTs) payload.thread_ts = threadTs;
  try {
    const r = await fetch('https://slack.com/api/chat.postMessage', {
      method: 'POST',
      headers: { Authorization: `Bearer ${slackToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await r.json().catch(() => ({}));
    if (!body.ok) {
      console.error('[collab-notify] slack post failed:', body.error || 'unknown');
      return { ok: false, error: body.error || 'unknown' };
    }
    return { ok: true, ts: body.ts };
  } catch (e) { console.error('[collab-notify] slack post failed:', e.message); return { ok: false, error: e.message }; }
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
    const listName = STATUS_LIST[status] || 'Ready';
    await trelloMove(task.trelloCardId, task.trelloBoardId, listName);
  }
}

function shortList(items, max) {
  const shown = items.slice(0, max).map((s) => String(s).replace(/\s+/g, ' ').trim().slice(0, 80));
  if (items.length > max) shown.push(`+${items.length - max} more`);
  return shown.join('; ');
}

/**
 * Post the day's standup summary to the office's own channel.
 *
 * Every role reports: done since midnight, in progress, blockers, and load
 * against capacity. Idle roles say so, so an empty line means "reported
 * nothing", never "did not report".
 */
function activeStandupAgents(standup) {
  return (standup.agents || []).filter((a) => (a.done && a.done.length) || (a.inProgress && a.inProgress.length) || (a.blockers && a.blockers.length));
}

function standupRoleText(a) {
  const parts = [];
  if (a.done.length) parts.push(`done: ${shortList(a.done, 3)}`);
  if (a.inProgress.length) parts.push(`doing: ${shortList(a.inProgress, 3)}`);
  if (a.blockers.length) parts.push(`blocked: ${shortList(a.blockers.map((b) => b.title), 3)}`);
  parts.push(`${a.loadHours || 0}/${a.capacityHours || 0}h`);
  return parts.join(' | ');
}

function standupOpenerText(standup, activeCount, idleCount) {
  return [
    `:clipboard: *Daily standup ${standup.date}* (led by Orchestrator)`,
    `done: ${standup.totals.done} · in progress: ${standup.totals.inProgress} · blockers: ${standup.totals.blockers}`,
    `Reporting: ${activeCount} role(s) with updates. Idle (no report): ${idleCount}.`,
    `Please post your update in this thread.`,
  ].join('\n');
}

async function findStandupThread(channel, date, slackToken) {
  // Look back through recent channel history for today's opener so a restart
  // does not duplicate the thread. The opener is the bot-authored root message
  // carrying the standup marker for this date.
  const marker = `Daily standup ${date}`;
  let cursor = null;
  for (let page = 0; page < 5; page += 1) {
    const url = new URL('https://slack.com/api/conversations.history');
    url.searchParams.set('channel', channel);
    url.searchParams.set('limit', '200');
    if (cursor) url.searchParams.set('cursor', cursor);
    const r = await fetch(url, { headers: { Authorization: `Bearer ${slackToken}` } });
    const body = await r.json().catch(() => ({}));
    if (!body.ok) return { ok: false, error: body.error || 'history_failed' };
    const hit = (body.messages || []).find((m) => !m.thread_ts && typeof m.text === 'string' && m.text.includes(marker));
    if (hit) return { ok: true, ts: hit.ts };
    if (!body.has_more || !body.response_metadata?.next_cursor) break;
    cursor = body.response_metadata.next_cursor;
  }
  return { ok: true, ts: null };
}

async function threadReplyUsers(channel, threadTs, slackToken) {
  const users = new Set();
  let cursor = null;
  for (let page = 0; page < 10; page += 1) {
    const url = new URL('https://slack.com/api/conversations.replies');
    url.searchParams.set('channel', channel);
    url.searchParams.set('ts', threadTs);
    url.searchParams.set('limit', '200');
    if (cursor) url.searchParams.set('cursor', cursor);
    const r = await fetch(url, { headers: { Authorization: `Bearer ${slackToken}` } });
    const body = await r.json().catch(() => ({}));
    if (!body.ok) return { ok: false, error: body.error || 'replies_failed', users };
    for (const m of (body.messages || [])) {
      if (m.ts === threadTs) continue; // opener
      if (m.username) users.add(String(m.username));
    }
    if (!body.has_more || !body.response_metadata?.next_cursor) break;
    cursor = body.response_metadata.next_cursor;
  }
  return { ok: true, users };
}

/**
 * Post the day's standup as a thread led by the office lead.
 *
 * One opener per day per office (lead identity) with totals + idle count, then
 * one reply per role that has entries, each posted as that role's identity.
 * Idempotent: re-running for the same date (including after restart) adds
 * nothing. A reply failure is logged but never blocks the opener/other replies.
 */
async function notifyStandup(standup, officeId) {
  if (!standup || !IS_THE_OFFICE) return { ok: false, reason: 'not_office_or_no_standup' };
  const { slackToken } = creds();
  if (!slackToken) return { ok: false, reason: 'no_slack_token' };
  const channelName = officeId === 'harbor' ? 'harbor' : 'foundry';
  const cid = await resolveChannel(channelName);
  if (!cid) return { ok: false, reason: 'channel_not_found' };

  const active = activeStandupAgents(standup);
  const idleCount = (standup.agents || []).length - active.length;
  const lead = ROLE_IDENTITY.orchestrator_lead;

  let threadTs = null;
  const existing = await findStandupThread(cid, standup.date, slackToken);
  if (!existing.ok) {
    console.error('[collab-notify] standup thread lookup failed:', existing.error);
  } else {
    threadTs = existing.ts;
  }

  let openerPosted = false;
  if (!threadTs) {
    const opener = await slackPost(cid, standupOpenerText(standup, active.length, idleCount), lead);
    if (!opener.ok) return { ok: false, reason: 'opener_failed', error: opener.error };
    threadTs = opener.ts;
    openerPosted = true;
  }

  // Determine which role identities already replied (restart/idempotency guard).
  let already = new Set();
  const replied = await threadReplyUsers(cid, threadTs, slackToken);
  if (replied.ok) already = replied.users;
  else console.error('[collab-notify] standup reply lookup failed:', replied.error);

  const results = [];
  for (const a of active) {
    const roleKey = a.role || a.matrixRole || a.agentId || '';
    const ident = ROLE_IDENTITY[roleKey] || ROLE_IDENTITY[a.agentId] || { name: a.name || roleKey || 'Role', emoji: ':bust_in_silhouette:' };
    if (already.has(ident.name)) { results.push({ role: roleKey, name: ident.name, skipped: 'already_posted' }); continue; }
    const res = await slackPost(cid, `*${ident.name}* — ${standupRoleText(a)}`, ident, threadTs);
    if (!res.ok) {
      console.error('[collab-notify] standup reply failed:', ident.name, res.error);
      results.push({ role: roleKey, name: ident.name, ok: false, error: res.error });
    } else {
      results.push({ role: roleKey, name: ident.name, ok: true, ts: res.ts });
    }
  }
  return { ok: true, date: standup.date, channel: channelName, threadTs, openerPosted, active: active.length, idle: idleCount, replies: results };
}

module.exports = { notifyTaskStatus, notifyStandup, creds };