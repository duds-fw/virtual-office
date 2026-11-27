'use strict';
/**
 * client.js — the owner/client channel for the Virtual Office.
 *
 * The owner is the client. This module is the transport that reaches them:
 * strategic decision requests, escalations that reach the top of the ladder,
 * and periodic project status reports.
 *
 * Telegram is the current transport, but nothing in the domain depends on it —
 * `deliver()` is the seam. Swapping in email or Slack means adding a
 * transport, not changing the office.
 *
 * Credentials live in <state dir>/client.json (0600) or in the environment.
 * The state directory belongs to office-paths.js: an instance that is given
 * its own state directory keeps its own channel credential, and never reads
 * the live office's.
 */

const fs = require('fs');
const path = require('path');
const net = require('net');
// The Telegram HTML dialect of this channel: escape board values, repair and
// clip every body. The module knows nothing about the board.
const { escapeHtml, sanitizeHtml, clipHtml } = require('./owner-message');
// The office has one owner of its paths: office-paths.js.
const { STATE_DIR } = require('./office-paths');

const CONFIG_FILE = path.join(STATE_DIR, 'client.json');
const TELEGRAM_API = 'https://api.telegram.org';

if (!fs.existsSync(STATE_DIR)) fs.mkdirSync(STATE_DIR, { recursive: true });

/**
 * The transport tuning this channel needs.
 *
 * Node 20 turns on Happy Eyeballs by default: the first address a hostname
 * resolves to gets 250 ms to connect, then the next address is tried. From
 * this host the TCP handshake to api.telegram.org takes ~269 ms, so the IPv4
 * attempt was aborted at 250 ms — and the IPv6 fallback address has no route
 * at all. Every outbound message therefore died with ETIMEDOUT before a byte
 * was sent (measured 2026-11-27; the office could not notify its own client).
 *
 * Widening the attempt window lets the address that actually works answer.
 * The window is a process-wide `net` default, so it is set once at load and
 * only ever widened: the IPv6 fallback stays in place for the hosts that
 * need it, it is just no longer cut off before the answer arrives.
 */
const ATTEMPT_TIMEOUT_MS = 3000;
function tuneTransport() {
  if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout !== 'function') return null;
  const current = net.getDefaultAutoSelectFamilyAttemptTimeout();
  if (current && current >= ATTEMPT_TIMEOUT_MS) return current;
  net.setDefaultAutoSelectFamilyAttemptTimeout(ATTEMPT_TIMEOUT_MS);
  return ATTEMPT_TIMEOUT_MS;
}
tuneTransport();

/** The effective transport tuning — what a check reads to prove the fix landed. */
function transportTuning() {
  return {
    attemptTimeoutMs: typeof net.getDefaultAutoSelectFamilyAttemptTimeout === 'function'
      ? net.getDefaultAutoSelectFamilyAttemptTimeout()
      : null,
    autoSelectFamily: typeof net.getDefaultAutoSelectFamily === 'function'
      ? net.getDefaultAutoSelectFamily()
      : null,
  };
}

let config = {
  transport: 'telegram',
  botToken: null,
  chatId: null,
  username: null,
  reportsEnabled: true,
  reportHour: 8,
  // IANA timezone the owner lives in. The report fires at reportHour in THIS
  // zone, regardless of the host clock (the host may run a different offset).
  timezone: 'Asia/Jakarta',
};

function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
      config = { ...config, ...parsed };
    }
  } catch (e) {
    console.error('[client] config load failed:', e.message);
  }
  if (!config.botToken && process.env.TELEGRAM_BOT_TOKEN) config.botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!config.chatId && process.env.TELEGRAM_CHAT_ID) config.chatId = process.env.TELEGRAM_CHAT_ID;
  return config;
}

function saveConfig() {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), { mode: 0o600 });
    fs.chmodSync(CONFIG_FILE, 0o600);
  } catch (e) {
    console.error('[client] config save failed:', e.message);
  }
}

function isConfigured() {
  loadConfig();
  return Boolean(config.botToken && config.chatId);
}

/** Verify a bot token with Telegram and remember the bot identity. */
async function setBotToken(token) {
  const clean = String(token || '').trim();
  if (!/^\d+:[A-Za-z0-9_-]{20,}$/.test(clean)) {
    return { ok: false, error: 'That does not look like a Telegram bot token (expected digits:alphanumeric).' };
  }
  const res = await fetch(`${TELEGRAM_API}/bot${clean}/getMe`);
  if (!res.ok) {
    let detail = '';
    try { detail = (await res.json()).description || ''; } catch {}
    return { ok: false, error: `Telegram rejected the token${detail ? ': ' + detail : ''}.` };
  }
  const body = await res.json();
  loadConfig();
  config.botToken = clean;
  config.username = body.result.username;
  saveConfig();
  return { ok: true, username: body.result.username, botName: body.result.first_name };
}

function setChatId(id) {
  loadConfig();
  const n = Number(id);
  if (!Number.isFinite(n)) return { ok: false, error: 'Chat id must be numeric.' };
  config.chatId = String(n);
  saveConfig();
  return { ok: true, chatId: config.chatId };
}

/**
 * The transport every outbound message goes through.
 *
 * Telegram is reached over the public internet, and that path fails
 * intermittently from this host: a connection to api.telegram.org times out
 * (ETIMEDOUT) while the next attempt succeeds. A transport that throws takes
 * the caller down with it — the office lost a tick to a notification that
 * never arrived (2026-11-27 00:06) — so this answers with a verdict and
 * never with an exception, and a transient failure is tried once more.
 *
 * The call is a seam, so a check can exercise the failure path without a
 * network: setTransport(fn) replaces it, setTransport() puts it back.
 */
const TRANSIENT = new Set([
  'ETIMEDOUT', 'ECONNRESET', 'EPIPE', 'EAI_AGAIN', 'ECONNREFUSED',
  'ENETUNREACH', 'EHOSTUNREACH', 'TimeoutError',
  'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_HEADERS_TIMEOUT',
]);
// A channel that answers must not be able to hold the office hostage.
const CHANNEL_TIMEOUT_MS = 15000;

let transport = (url, init) => fetch(url, init);

function setTransport(fn) {
  transport = typeof fn === 'function' ? fn : (url, init) => fetch(url, init);
}

async function api(path, body) {
  loadConfig();
  if (!config.botToken) return { ok: false, error: 'no_bot_token' };
  const url = `${TELEGRAM_API}/bot${config.botToken}/${path}`;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await transport(url, {
        method: body ? 'POST' : 'GET',
        headers: { 'content-type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(CHANNEL_TIMEOUT_MS),
      });
      let payload = {};
      try { payload = await res.json(); } catch {}
      return { ok: res.ok, status: res.status, payload };
    } catch (e) {
      const code = String((e && e.cause && e.cause.code) || (e && e.code) || (e && e.name) || '');
      if (attempt === 0 && TRANSIENT.has(code)) {
        await new Promise((r) => setTimeout(r, 800));
        continue;
      }
      console.error('[client] channel unreachable:', code || 'unknown');
      return { ok: false, error: 'channel_unreachable', cause: code || 'unknown' };
    }
  }
  return { ok: false, error: 'channel_unreachable', cause: 'unknown' };
}

/**
 * The body of a message, ready for Telegram.
 *
 * HTML mode escapes, repairs and clips — a body Telegram rejects is a
 * message the owner never receives, so the repair happens here rather than
 * at every composition site. Plain mode (parse_mode: null) is left exactly
 * as it is: the owner must see 'a & b', not 'a &amp; b'.
 */
function messageBody(text, opts = {}) {
  const plain = opts.parse_mode === null;
  const raw = String(text == null ? '' : text);
  return {
    text: plain ? raw.slice(0, 4000) : clipHtml(sanitizeHtml(raw), 4000),
    parse_mode: plain ? undefined : (opts.parse_mode || 'HTML'),
  };
}

/** Send a message to the owner. */
async function send(text, opts = {}) {
  loadConfig();
  if (!config.botToken || !config.chatId) return { ok: false, error: 'not_configured' };
  const body = {
    chat_id: config.chatId,
    ...messageBody(text, opts),
    disable_web_page_preview: true,
  };
  // opts.buttons is already a 2-D array of rows — do not wrap it again.
  if (opts.buttons && opts.buttons.length) body.reply_markup = { inline_keyboard: opts.buttons };
  const res = await api('sendMessage', body);
  if (!res.ok) {
    const detail = res.error
      ? res.error + (res.cause ? `: ${res.cause}` : '')
      : (res.payload && res.payload.description ? res.payload.description : `HTTP ${res.status}`);
    console.error('[client] send failed:', detail);
    return { ok: false, error: detail };
  }
  return { ok: true, messageID: res.payload.result && res.payload.result.message_id };
}

/** Telegram inline keyboard: an array of rows, each row an array of buttons. */
function keyboard(rows) {
  return rows.map((row) => row.map((b) => ({ text: b.label, callback_data: b.data })));
}

/**
 * The body of a decision request.
 * Pure: every board value is escaped, so the text is safe to send as HTML.
 */
function decisionRequestBody(decision, context = {}) {
  const body = [
    `<b>Decision needed — ${escapeHtml(decision.requestedBy || 'the office')}</b>`,
    '',
    escapeHtml(decision.question),
  ];
  if (decision.context) body.push('', `<i>${escapeHtml(decision.context)}</i>`);
  if (context.taskTitle) body.push('', `Task: ${escapeHtml(context.taskTitle)}`);
  body.push('', `id <code>${escapeHtml(decision.id)}</code> · severity ${escapeHtml(decision.severity || 'strategic')}`);
  return body.join('\n');
}

/** A strategic decision request, formatted for the owner with tappable options. */
async function sendDecisionRequest(decision, context = {}) {
  const rows = [];
  for (const opt of decision.options || []) {
    rows.push([{ label: opt.label, data: `decide:${decision.id}:${opt.id}` }]);
  }
  return send(decisionRequestBody(decision, context), { buttons: rows.length ? keyboard(rows) : null });
}

/** Remove (or replace) the inline keyboard of a message the office has already handled, so a stale button cannot be re-pressed. */
async function editMessageReplyMarkup(chatId, messageId, replyMarkup) {
  loadConfig();
  if (!config.botToken) return { ok: false, error: 'not_configured' };
  if (messageId == null) return { ok: false, error: 'no_message_id' };
  const body = { chat_id: chatId, message_id: messageId };
  if (replyMarkup === null) body.reply_markup = { inline_keyboard: [] };
  else if (replyMarkup !== undefined) body.reply_markup = replyMarkup;
  const res = await api('editMessageReplyMarkup', body);
  if (!res.ok) {
    const detail = res.error
      ? res.error + (res.cause ? `: ${res.cause}` : '')
      : (res.payload && res.payload.description ? res.payload.description : `HTTP ${res.status}`);
    console.error('[client] editMessageReplyMarkup failed:', detail);
    return { ok: false, error: detail };
  }
  return { ok: true };
}

/**
 * The body of an escalation notice.
 * Pure: every board value is escaped, so the text is safe to send as HTML.
 */
function escalationBody(escalation, context = {}) {
  const body = [
    `<b>Escalation L${escapeHtml(escalation.level)} — ${escapeHtml(escalation.owner)}</b>`,
    '',
    escapeHtml(escalation.taskTitle),
    escalation.reason ? `Reason: ${escapeHtml(escalation.reason)}` : '',
    context.blockedSince ? `Blocked since: ${escapeHtml(new Date(context.blockedSince).toLocaleString())}` : '',
    '',
    'Reply with /status for the full picture.',
  ].filter(Boolean);
  return body.join('\n');
}

/** A blocker that has reached the top of the escalation ladder. */
async function sendEscalation(escalation, context = {}) {
  return send(escalationBody(escalation, context));
}

/**
 * The owner briefing is built by briefing.js — this module only transports
 * it. There is no separate status formatter here on purpose: one briefing
 * shape for every message the owner receives.
 */
async function sendStatusReport(report) {
  return send(String(report || ''));
}

/**
 * Long-poll Telegram for owner commands.
 * `onCommand(cmd)` receives { chatId, text, command, args, callbackData }.
 */
function startPolling(onCommand) {
  let offset = 0;
  let stopped = false;

  async function loop() {
    while (!stopped) {
      loadConfig();
      if (!config.botToken) { await new Promise((r) => setTimeout(r, 5000)); continue; }
      try {
        const res = await fetch(`${TELEGRAM_API}/bot${config.botToken}/getUpdates?offset=${offset}&timeout=25`, {
          // The long poll asks Telegram to hold the request for 25 seconds; the
          // deadline sits above it, so a stalled poll delays the channel by a
          // known amount instead of holding it open.
          signal: AbortSignal.timeout(40000),
        });
        if (!res.ok) { await new Promise((r) => setTimeout(r, 5000)); continue; }
        const body = await res.json();
        const updates = body.result || [];
        for (const u of updates) {
          offset = u.update_id + 1;
          const chat = (u.message && u.message.chat) || (u.callback_query && u.callback_query.message && u.callback_query.message.chat);
          if (!chat) continue;
          console.log(`[client] update ${u.update_id} type=${u.type}`);

          // Auto-capture the owner's chat id the first time they write.
          if (!config.chatId) {
            config.chatId = String(chat.id);
            saveConfig();
            console.log('[client] captured owner chat id', config.chatId);
            await send(`Owner channel connected. This chat is now the office's client channel.\n\nCommands: /status /decisions /decide &lt;id&gt; &lt;option&gt; /token /help`);
          }

          if (u.callback_query) {
            const data = u.callback_query.data || '';
            await api('answerCallbackQuery', { callback_query_id: u.callback_query.id });
            onCommand({ chatId: chat.id, text: '', command: 'callback', args: [], callbackData: data, from: u.callback_query.from, messageId: u.callback_query.message ? u.callback_query.message.message_id : null });
            continue;
          }
          const text = (u.message.text || '').trim();
          if (!text) continue;
          const parts = text.split(/\s+/);
          const cmd = parts[0].startsWith('/') ? parts[0].slice(1).split('@')[0].toLowerCase() : '';
          onCommand({ chatId: chat.id, text, command: cmd, args: parts.slice(1), from: u.message.from });
        }
      } catch (e) {
        await new Promise((r) => setTimeout(r, 5000));
      }
    }
  }
  loop();
  return () => { stopped = true; };
}

/**
 * Wall-clock hour in the owner's timezone.
 * Uses Intl so it stays correct across DST changes without a hardcoded offset.
 */
function ownerHour(ts = Date.now()) {
  loadConfig();
  const tz = config.timezone || 'Asia/Jakarta';
  try {
    const fmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: false, timeZone: tz });
    const h = Number(fmt.format(new Date(ts)));
    return Number.isFinite(h) ? h % 24 : new Date(ts).getHours();
  } catch (e) {
    return new Date(ts).getHours();
  }
}

/** Update channel settings (report time, timezone, whether reports are sent). */
function updateSettings(patch) {
  loadConfig();
  if (Number.isFinite(Number(patch.reportHour)) && Number(patch.reportHour) >= 0 && Number(patch.reportHour) <= 23) {
    config.reportHour = Number(patch.reportHour);
  }
  if (patch.reportsEnabled !== undefined) config.reportsEnabled = Boolean(patch.reportsEnabled);
  if (typeof patch.timezone === 'string' && patch.timezone.trim()) {
    // Validate the zone before storing it.
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: patch.timezone.trim() });
      config.timezone = patch.timezone.trim();
    } catch (e) {
      return { ...status(), error: 'unknown_timezone' };
    }
  }
  saveConfig();
  return status();
}

function status() {
  loadConfig();
  return {
    transport: config.transport,
    configured: Boolean(config.botToken && config.chatId),
    botTokenSet: Boolean(config.botToken),
    chatId: config.chatId,
    username: config.username,
    reportsEnabled: config.reportsEnabled !== false,
    reportHour: config.reportHour,
    timezone: config.timezone,
    ownerHourNow: ownerHour(),
  };
}

module.exports = {
  loadConfig,
  saveConfig,
  status,
  ownerHour,
  isConfigured,
  setBotToken,
  setChatId,
  updateSettings,
  send,
  messageBody,
  decisionRequestBody,
  escalationBody,
  editMessageReplyMarkup,
  sendDecisionRequest,
  sendEscalation,
  sendStatusReport,
  startPolling,
  setTransport,
  transportTuning,
};
