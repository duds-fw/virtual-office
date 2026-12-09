'use strict';
/**
 * slack-bridge.js — the office's Slack channel, as a conversation surface.
 *
 * One Slack bot serves both offices, so each office reads and answers in its
 * own channel only (#foundry for Foundry, #harbor for Harbor): one handler
 * per channel, and nothing is answered twice.
 *
 * The bot has no event subscription, so the bridge reads the channel the way
 * a person catches up: new root messages from `conversations.history`, and
 * new replies from `conversations.replies` for every thread whose reply count
 * grew. (Slack's history listing does not return thread replies — verified
 * against the live workspace.)
 *
 * Three rules keep it safe to run against a live channel:
 *   - the first poll marks the channel as read and answers nothing, so an
 *     old message is never answered on startup;
 *   - the bot's own messages are skipped, so it can never talk to itself;
 *   - a message is marked as handled by its timestamp, so a poll that runs
 *     twice delivers it once.
 */
const fs = require('fs');
const path = require('path');
const ctx = require('./office-context');

const SEEN_LIMIT = 3000;
const THREAD_LIMIT = 400;
const PAGES_MAX = 3;

function decode(text) {
  return String(text || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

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

function botToken() {
  if (process.env.SLACK_BOT_TOKEN) return process.env.SLACK_BOT_TOKEN;
  // The office already keeps its Slack bot credential with the OpenCode
  // configuration; there is one bot and this is where it lives.
  const file = process.env.OPENCODE_CONFIG || '/home/opencode/.config/opencode/opencode.jsonc';
  try {
    const config = JSON.parse(stripJsonComments(fs.readFileSync(file, 'utf8')));
    const env = ((config.mcp || {}).servers || {}).slack?.environment || {};
    return env.SLACK_MCP_XOXB_TOKEN || env.SLACK_MCP_XOXP_TOKEN || null;
  } catch (e) { return null; }
}

function createSlackBridge(options = {}) {
  const token = options.token || botToken();
  const channel = options.channel; // { id, name }
  const stateFile = options.stateFile || path.join(ctx.STATE_DIR, `slack-${channel.id}.json`);
  const pollMs = options.pollMs || 6000;
  const windowMs = options.windowMs || 7 * 24 * 60 * 60 * 1000;
  const log = options.log || (() => {});
  const slackApi = options.api || (async (method, params = {}) => {
    const url = new URL(`https://slack.com/api/${method}`);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    return res.json();
  });

  let state = { channel: channel.id, seen: [], counts: {}, startedAt: null };
  try {
    const saved = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    if (saved && saved.channel === channel.id && Array.isArray(saved.seen)) state = { ...state, ...saved, counts: saved.counts && typeof saved.counts === 'object' ? saved.counts : {} };
  } catch (e) { /* first run */ }
  const seen = new Set(state.seen);
  const counts = new Map(Object.entries(state.counts));
  let botUserId = options.botUserId || null;
  const names = new Map();
  let timer = null;
  let running = false;
  let lastPollAt = null;
  let lastError = null;
  const stats = { polls: 0, roots: 0, replies: 0, skippedOwn: 0, posted: 0, rateLimited: 0, failures: 0 };

  function save() {
    try {
      fs.mkdirSync(path.dirname(stateFile), { recursive: true, mode: 0o700 });
      const keep = [...counts.keys()].sort().slice(-THREAD_LIMIT);
      const kept = Object.fromEntries(keep.map((k) => [k, counts.get(k)]));
      const tmp = `${stateFile}.tmp-${process.pid}`;
      fs.writeFileSync(tmp, JSON.stringify({ ...state, seen: [...seen].slice(-SEEN_LIMIT), counts: kept, savedAt: Date.now() }, null, 2), { encoding: 'utf8', mode: 0o600 });
      fs.renameSync(tmp, stateFile);
    } catch (e) { log('slack state not saved', errorText(e)); }
  }

  async function api(method, params) {
    const answer = await slackApi(method, params);
    if (answer && answer.ok === false && answer.error === 'ratelimited') {
      stats.rateLimited += 1;
      const wait = Math.min(Number(answer.retry_after) || 5, 60) * 1000;
      await new Promise((r) => setTimeout(r, wait));
      return slackApi(method, params);
    }
    return answer;
  }

  async function loadBotAndUsers() {
    if (!token) throw Object.assign(new Error('no Slack bot token'), { code: 'slack_no_token' });
    if (!botUserId) {
      const me = await api('auth.test', {});
      if (!me || !me.ok) throw Object.assign(new Error(`Slack auth.test failed: ${(me && me.error) || 'no answer'}`), { code: 'slack_auth_failed' });
      botUserId = me.user_id;
    }
    const users = await api('users.list', { limit: 200 });
    for (const u of (users && users.members) || []) names.set(u.id, u.real_name || u.name);
  }

  function userName(userId) { return names.get(userId) || null; }
  function isOwn(message) { return Boolean(message.bot_id) || (botUserId && message.user === botUserId); }

  async function roots() {
    const out = [];
    let cursor = null;
    for (let page = 0; page < PAGES_MAX; page += 1) {
      const params = { channel: channel.id, limit: 200, oldest: String((Date.now() - windowMs) / 1000) };
      if (cursor) params.cursor = cursor;
      const answer = await api('conversations.history', params);
      if (!answer || !answer.ok) throw Object.assign(new Error(`Slack history failed: ${(answer && answer.error) || 'no answer'}`), { code: 'slack_history_failed' });
      out.push(...(answer.messages || []));
      if (!answer.has_more || !answer.response_metadata?.next_cursor) break;
      cursor = answer.response_metadata.next_cursor;
    }
    return out.sort((a, b) => Number(a.ts) - Number(b.ts));
  }

  async function threadReplies(root) {
    const answer = await api('conversations.replies', { channel: channel.id, ts: root.ts, limit: 200 });
    if (!answer || !answer.ok) throw Object.assign(new Error(`Slack replies failed: ${(answer && answer.error) || 'no answer'}`), { code: 'slack_replies_failed' });
    return (answer.messages || []).filter((m) => m.ts !== root.ts);
  }

  /** One pass over the channel. Every message is handed over exactly once. */
  async function poll() {
    if (running) return { skipped: 'already_running' };
    running = true;
    let result = { roots: 0, replies: 0, firstRun: false };
    try {
      await loadBotAndUsers();
      const firstRun = state.startedAt === null;
      const list = await roots();
      for (const root of list) {
        if (firstRun) { seen.add(root.ts); counts.set(root.ts, root.reply_count || 0); continue; }
        if (!seen.has(root.ts)) {
          seen.add(root.ts);
          if (!isOwn(root) && !root.subtype && options.onRoot) {
            result.roots += 1;
            await options.onRoot({ channel, ts: root.ts, userId: root.user || null, userName: userName(root.user), text: decode(root.text) });
          }
        }
        const total = root.reply_count || 0;
        const known = counts.get(root.ts) || 0;
        if (total <= known) continue;
        counts.set(root.ts, total);
        for (const reply of await threadReplies(root)) {
          if (seen.has(reply.ts)) continue;
          seen.add(reply.ts);
          if (isOwn(reply)) { stats.skippedOwn += 1; continue; }
          if (reply.subtype || !options.onMessage) continue;
          result.replies += 1;
          await options.onMessage({ channel, ts: reply.ts, threadTs: root.ts, userId: reply.user || null, userName: userName(reply.user), text: decode(reply.text) });
        }
      }
      if (firstRun) { state.startedAt = Date.now(); result.firstRun = true; }
      stats.polls += 1;
      stats.roots += result.roots;
      stats.replies += result.replies;
      lastPollAt = Date.now();
      lastError = null;
      return result;
    } catch (e) {
      stats.failures += 1;
      lastError = errorText(e);
      log('slack poll failed', lastError);
      return { error: lastError, code: e.code || 'slack_poll_failed' };
    } finally {
      save();
      running = false;
    }
  }

  /** Post as the bot, under an employee's display identity, in a thread when given one. */
  async function post({ text, threadTs = null, identity = null }) {
    try {
      await loadBotAndUsers();
      const params = { channel: channel.id, text: String(text).slice(0, 39000), unfurl_links: false, unfurl_media: false };
      if (threadTs) params.thread_ts = threadTs;
      if (identity && identity.identity) { params.username = String(identity.identity).slice(0, 80); if (identity.emoji) params.icon_emoji = identity.emoji; }
      const answer = await api('chat.postMessage', params);
      if (!answer || !answer.ok) throw Object.assign(new Error(`Slack post failed: ${(answer && answer.error) || 'no answer'}`), { code: 'slack_post_failed' });
      stats.posted += 1;
      // The bot's own message is marked as read at once: a poll must never hand it back.
      seen.add(answer.ts);
      if (threadTs) counts.set(threadTs, (counts.get(threadTs) || 0) + 1);
      return { ok: true, ts: answer.ts };
    } catch (e) {
      stats.failures += 1;
      lastError = errorText(e);
      log('slack post failed', lastError);
      return { ok: false, error: lastError, code: e.code || 'slack_post_failed' };
    }
  }

  function start() {
    if (timer) return false;
    if (!token) { log('slack bridge not started: no bot token'); return false; }
    timer = setInterval(() => { poll().catch((e) => log('slack poll crashed', errorText(e))); }, pollMs);
    if (timer.unref) timer.unref();
    poll().catch((e) => log('slack poll crashed', errorText(e)));
    return true;
  }
  function stop() { if (timer) clearInterval(timer); timer = null; }

  function status() {
    return {
      channel: { id: channel.id, name: channel.name },
      running: Boolean(timer),
      started: state.startedAt !== null,
      lastPollAt,
      lastError,
      stats: { ...stats },
    };
  }

  return { poll, post, start, stop, status, userName, channel };
}

function errorText(e) { return String((e && e.message) || e).slice(0, 300); }

module.exports = { createSlackBridge, botToken };
