#!/usr/bin/env node
'use strict';
/**
 * Slack helper for office agents.
 *
 * Avoids the slack-mcp-server startup scope requirements by calling the
 * Slack Web API directly with the bot token stored in opencode.jsonc.
 * Only public/private channels are used (no mpim), so the bot does NOT need
 * mpim:* scopes.
 *
 * Usage:
 *   node tools/slack.js channels
 *   node tools/slack.js history <channel-name-or-id> [limit]
 *   node tools/slack.js post <channel-name-or-id> <text...>
 *
 * Token is read from ~/.config/opencode/opencode.jsonc (slack.environment).
 */
const fs = require('fs');
const path = require('path');

const CONFIG = process.env.OPENCODE_CONFIG || '/home/opencode/.config/opencode/opencode.jsonc';
function loadToken() {
  const raw = fs.readFileSync(CONFIG, 'utf8');
  let d;
  try { d = JSON.parse(raw); }
  catch (e) {
    let out = ''; let i = 0; let inString = false;
    while (i < raw.length) {
      const ch = raw[i];
      if (inString) { out += ch; if (ch === '\\') { out += raw[i+1] || ''; i += 2; continue; } if (ch === '"') inString = false; i++; continue; }
      if (ch === '"') { inString = true; out += ch; i++; continue; }
      if (ch === '/' && raw[i+1] === '/') { while (i < raw.length && raw[i] !== '\n') i++; continue; }
      if (ch === '/' && raw[i+1] === '*') { i += 2; while (i < raw.length && !(raw[i] === '*' && raw[i+1] === '/')) i++; i += 2; continue; }
      out += ch; i++;
    }
    d = JSON.parse(out);
  }
  const env = (d.mcp && d.mcp.servers && d.mcp.servers.slack && d.mcp.servers.slack.environment) || {};
  const tok = env.SLACK_MCP_XOXB_TOKEN || env.SLACK_MCP_XOXP_TOKEN;
  if (!tok) throw new Error('no slack token in config');
  return tok;
}
const TOKEN = loadToken();
const API = 'https://slack.com/api';

async function api(method, params = {}) {
  const url = new URL(`${API}/${method}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { Authorization: `Bearer ${TOKEN}` } });
  const body = await res.json();
  if (!body.ok) throw new Error(`${method}: ${body.error}`);
  return body;
}

async function resolveChannel(ref) {
  if (/^[CGD][A-Z0-9]+$/.test(ref)) return ref;
  const name = ref.replace(/^#/, '');
  const body = await api('conversations.list', { types: 'public_channel,private_channel', limit: 200 });
  const ch = (body.channels || []).find((c) => c.name === name);
  if (!ch) throw new Error(`channel not found: ${ref}`);
  return ch.id;
}

// Parse optional --thread <ts> and --as <role> anywhere in args.
const args = process.argv.slice(2);
let threadTs = null;
let asRole = null;
const filtered = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--thread') { threadTs = args[++i]; continue; }
  if (args[i] === '--as') { asRole = args[++i]; continue; }
  filtered.push(args[i]);
}
const [cmd, ...rest] = filtered;

// Display identity per role (requires chat:write.customize scope to take effect).
const ROLE_IDENTITY = {
  orchestrator_lead: { name: 'Orchestrator Lead', emoji: ':robot_face:' },
  product_owner: { name: 'Product Owner', emoji: ':clipboard:' },
  business_enablement: { name: 'Business Enablement', emoji: ':briefcase:' },
  software_engineer: { name: 'Software Engineer', emoji: ':computer:' },
  devops_sre: { name: 'DevOps SRE', emoji: ':gear:' },
  quality_assurance: { name: 'QA', emoji: ':mag:' },
  ui_ux: { name: 'UI/UX', emoji: ':art:' },
  database_engineer: { name: 'Database Engineer', emoji: ':floppy_disk:' },
  security: { name: 'Security', emoji: ':shield:' },
  data_analyst: { name: 'Data Analyst', emoji: ':bar_chart:' },
  ai_engineer: { name: 'AI Engineer', emoji: ':brain:' },
};

(async () => {
  if (cmd === 'channels') {
    const body = await api('conversations.list', { types: 'public_channel,private_channel', limit: 200 });
    for (const c of body.channels || []) {
      console.log(`${c.id}\t#${c.name}${c.is_private ? ' (private)' : ''}`);
    }
  } else if (cmd === 'history') {
    const [ref, limit = '20'] = rest;
    const cid = await resolveChannel(ref);
    const body = await api('conversations.history', { channel: cid, limit });
    for (const m of (body.messages || []).reverse()) {
      console.log(`[${m.ts}] ${m.user || m.bot_id || '?'}: ${m.text}`);
      if (m.reply_count) console.log(`   (${m.reply_count} replies; thread_ts=${m.ts})`);
    }
  } else if (cmd === 'replies') {
    const [ref, ts] = rest;
    const cid = await resolveChannel(ref);
    const body = await api('conversations.replies', { channel: cid, ts });
    for (const m of (body.messages || [])) {
      console.log(`[${m.ts}] ${m.user || m.bot_id || '?'}: ${m.text}`);
    }
  } else if (cmd === 'post') {
    const [ref, ...textParts] = rest;
    const text = textParts.join(' ');
    const cid = await resolveChannel(ref);
    const params = { channel: cid, text };
    if (threadTs) params.thread_ts = threadTs;
    if (asRole && ROLE_IDENTITY[asRole]) {
      params.username = ROLE_IDENTITY[asRole].name;
      params.icon_emoji = ROLE_IDENTITY[asRole].emoji;
    }
    const body = await api('chat.postMessage', params);
    console.log(`posted ts=${body.ts} channel=${body.channel}${threadTs ? ' (thread)' : ''}${asRole ? ' as ' + asRole : ''}`);
  } else {
    console.error('usage: slack.js channels | history <ch> [limit] | replies <ch> <ts> | post <ch> <text...> [--thread <ts>] [--as <role>]');
    process.exit(2);
  }
})().catch((e) => { console.error('ERROR:', e.message); process.exit(1); });
