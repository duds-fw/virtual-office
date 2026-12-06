'use strict';
/**
 * comm-orchestrator.js — unified communication orchestrator for the office
 * ecosystem.
 *
 * Logically centralized routing layer. Responsibilities:
 *  - identify originating office
 *  - resolve employee identities
 *  - determine office permissions
 *  - route conversations (internal + cross-office)
 *  - manage participants
 *  - maintain conversation state
 *  - prevent infinite loops / circular delegation
 *  - dedup + idempotency
 *  - audit logging
 *
 * Cross-office messages are handed to interoffice.js (signed file exchange);
 * this module never executes an agent in another office directly.
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const ctx = require('./office-context');

const MAX_TURNS = Number(process.env.COMM_MAX_TURNS) || 20;
const MAX_AGENT_TURNS = Number(process.env.COMM_MAX_AGENT_TURNS) || 6;
const COOLDOWN_MS = Number(process.env.COMM_COOLDOWN_MS) || 3000;
const DEDUP_WINDOW_MS = Number(process.env.COMM_DEDUP_WINDOW_MS) || 60000;

const STATE_DIR = ctx.STATE_DIR;
const CONV_DIR = path.join(STATE_DIR, 'conversations');
const AUDIT_LOG = path.join(STATE_DIR, 'comm-audit.jsonl');

function ensureDir(p) { fs.mkdirSync(p, { recursive: true }); }
ensureDir(CONV_DIR);

const conversations = new Map();

function convFile(id) { return path.join(CONV_DIR, `${id}.json`); }
function loadConv(id) {
  if (conversations.has(id)) return conversations.get(id);
  try {
    const c = JSON.parse(fs.readFileSync(convFile(id), 'utf8'));
    conversations.set(id, c);
    return c;
  } catch (e) { return null; }
}
function saveConv(c) {
  ensureDir(CONV_DIR);
  const tmp = convFile(c.id) + `.tmp-${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(c, null, 2), 'utf8');
  fs.renameSync(tmp, convFile(c.id));
  conversations.set(c.id, c);
}
function audit(entry) {
  try {
    ensureDir(path.dirname(AUDIT_LOG));
    fs.appendFileSync(AUDIT_LOG, JSON.stringify({ at: new Date().toISOString(), office: ctx.OFFICE_ID, ...entry }) + '\n');
  } catch (e) { /* never throw from audit */ }
}

function makeId() { return `conv_${crypto.randomUUID()}`; }
function msgId() { return `msg_${crypto.randomUUID()}`; }
function hashText(s) { return crypto.createHash('sha1').update(String(s || '')).digest('hex'); }

function createConversation({ officeId, topic, participants, crossOffice, createdBy, maxTurns, id: requestedId }) {
  // A conversation that spans two offices keeps one id in both: the office
  // that starts it mints the id and the peer imports that same id.
  const id = requestedId && /^conv_[A-Za-z0-9-]+$/.test(requestedId) && !loadConv(requestedId) ? requestedId : makeId();
  const c = {
    id,
    officeId: officeId || ctx.OFFICE_ID,
    topic: topic || '',
    participants: Array.isArray(participants) ? participants.slice() : [],
    crossOffice: !!crossOffice,
    createdBy: createdBy || null,
    maxTurns: maxTurns || MAX_TURNS,
    turns: 0,
    messages: [],
    agentTurnCounts: {},
    lastMessageAt: {},
    messageHashes: [],
    status: 'active', // active | paused | completed | escalated
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  saveConv(c);
  audit({ type: 'conversation.created', conversationId: id, officeId: c.officeId, participants: c.participants, crossOffice: c.crossOffice });
  return c;
}

function getConversation(id) { return loadConv(id); }

function listConversations({ officeId, status, limit } = {}) {
  try {
    const files = fs.readdirSync(CONV_DIR).filter((f) => f.endsWith('.json'));
    const out = [];
    for (const f of files) {
      try {
        const c = JSON.parse(fs.readFileSync(path.join(CONV_DIR, f), 'utf8'));
        if (officeId && c.officeId !== officeId) continue;
        if (status && c.status !== status) continue;
        out.push(c);
      } catch (e) { /* skip */ }
    }
    out.sort((a, b) => b.updatedAt - a.updatedAt);
    return limit ? out.slice(0, limit) : out;
  } catch (e) { return []; }
}

function canContinue(conv) {
  if (!conv) return { ok: false, reason: 'no_conversation' };
  if (conv.status !== 'active') return { ok: false, reason: `status_${conv.status}` };
  if (conv.turns >= conv.maxTurns) return { ok: false, reason: 'max_turns' };
  return { ok: true };
}

function addMessage(convId, { from, fromOffice, text, idempotencyKey, context = false }) {
  const conv = loadConv(convId);
  if (!conv) return { ok: false, reason: 'not_found' };
  const cont = canContinue(conv);
  if (!cont.ok) {
    audit({ type: 'message.blocked', conversationId: convId, reason: cont.reason });
    return { ok: false, reason: cont.reason };
  }
  const office = fromOffice || ctx.OFFICE_ID;
  // Idempotency always applies: the same message is never recorded twice.
  if (idempotencyKey && conv.messages.some((m) => m.idempotencyKey === idempotencyKey)) {
    return { ok: true, duplicate: true };
  }
  const agentCount = conv.agentTurnCounts[from] || 0;
  if (!context) {
    // agent turn cap
    if (agentCount >= MAX_AGENT_TURNS) {
      audit({ type: 'message.blocked', conversationId: convId, reason: 'agent_turn_cap', agent: from });
      return { ok: false, reason: 'agent_turn_cap' };
    }
    // cooldown
    const last = conv.lastMessageAt[from] || 0;
    if (Date.now() - last < COOLDOWN_MS) {
      return { ok: false, reason: 'cooldown' };
    }
    // dedup by content hash within window
    const h = hashText(`${from}:${text}`);
    const recent = conv.messageHashes.filter((x) => Date.now() - x.at < DEDUP_WINDOW_MS);
    if (recent.some((x) => x.hash === h)) {
      return { ok: false, reason: 'duplicate_content' };
    }
    recent.push({ hash: h, at: Date.now() });
    conv.messageHashes = recent;
  }

  // A context message is something a person or the other office said: it is
  // part of the record but it is not an agent turn, so it consumes no cap.
  const m = {
    id: msgId(),
    from,
    fromOffice: office,
    text: String(text || ''),
    createdAt: Date.now(),
    idempotencyKey: idempotencyKey || null,
    context: context || undefined,
  };
  conv.messages.push(m);
  if (!context) {
    conv.turns += 1;
    conv.agentTurnCounts[from] = agentCount + 1;
    conv.lastMessageAt[from] = Date.now();
  }
  conv.updatedAt = Date.now();

  // loop detection: if last 4 messages alternate between two agents only, pause
  if (conv.messages.length >= 6) {
    const last6 = conv.messages.slice(-6).map((x) => x.from);
    const unique = new Set(last6);
    if (unique.size === 2) {
      // potential ping-pong; check if content is shrinking? simple: pause after 6
      // We do not auto-pause on 2 agents alone (legitimate review), but log.
      audit({ type: 'loop.warning', conversationId: convId, agents: [...unique] });
    }
  }

  saveConv(conv);
  audit({ type: 'message.added', conversationId: convId, from, fromOffice: office });
  return { ok: true, message: m, turns: conv.turns };
}

function selectParticipants(conv, { candidates, limit } = {}) {
  // candidates: array of { id, officeId, role, expertise: [] }
  // Returns best-fit participants excluding those already over cap.
  const pool = Array.isArray(candidates) ? candidates : [];
  const scored = pool.map((c) => {
    let score = 0;
    const text = (conv.topic || '').toLowerCase();
    for (const e of (c.expertise || [])) {
      if (text.includes(String(e).toLowerCase())) score += 2;
    }
    if (c.role && text.includes(String(c.role).toLowerCase())) score += 1;
    // penalize over-used agents
    const used = (conv.agentTurnCounts && conv.agentTurnCounts[c.id]) || 0;
    score -= used;
    return { candidate: c, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const lim = limit || 4;
  return scored.slice(0, lim).map((s) => s.candidate);
}

/**
 * Take a peer office's copy of a shared conversation into this office.
 *
 * The exchanged snapshot is data from another office, so it is bounded and
 * validated here: a known id shape, at most 10 messages, each message text
 * capped. An existing conversation is never overwritten.
 */
function importConversation(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return { ok: false, reason: 'invalid_snapshot' };
  if (typeof snapshot.id !== 'string' || !/^conv_[A-Za-z0-9-]+$/.test(snapshot.id)) return { ok: false, reason: 'invalid_snapshot' };
  const existing = loadConv(snapshot.id);
  if (existing) return { ok: true, existing: true, conversation: existing };
  const conv = {
    id: snapshot.id,
    officeId: ctx.OFFICE_ID,
    topic: String(snapshot.topic || '').slice(0, 200),
    participants: Array.isArray(snapshot.participants) ? snapshot.participants.slice(0, 20) : [],
    crossOffice: true,
    createdBy: snapshot.createdBy || null,
    maxTurns: Math.min(Math.max(Number(snapshot.maxTurns) || MAX_TURNS, 1), 100),
    turns: 0,
    messages: [],
    agentTurnCounts: {},
    lastMessageAt: {},
    messageHashes: [],
    status: 'active',
    importedFrom: String(snapshot.importedFrom || 'peer').slice(0, 40),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  for (const m of (Array.isArray(snapshot.messages) ? snapshot.messages.slice(-10) : [])) {
    if (!m || typeof m.text !== 'string') continue;
    conv.messages.push({
      id: msgId(),
      from: String(m.from || 'peer').slice(0, 80),
      fromOffice: String(m.fromOffice || conv.importedFrom).slice(0, 40),
      text: m.text.slice(0, 4000),
      createdAt: Number(m.createdAt) || Date.now(),
      idempotencyKey: null,
      context: true,
    });
  }
  saveConv(conv);
  audit({ type: 'conversation.imported', conversationId: conv.id, from: conv.importedFrom, messages: conv.messages.length });
  return { ok: true, conversation: conv };
}

function pause(convId, reason) {
  const conv = loadConv(convId);
  if (!conv) return false;
  conv.status = 'paused';
  conv.pauseReason = reason || 'manual';
  conv.updatedAt = Date.now();
  saveConv(conv);
  audit({ type: 'conversation.paused', conversationId: convId, reason });
  return true;
}
function complete(convId, summary) {
  const conv = loadConv(convId);
  if (!conv) return false;
  conv.status = 'completed';
  conv.summary = summary || null;
  conv.updatedAt = Date.now();
  saveConv(conv);
  audit({ type: 'conversation.completed', conversationId: convId });
  return true;
}
function escalate(convId, reason) {
  const conv = loadConv(convId);
  if (!conv) return false;
  conv.status = 'escalated';
  conv.escalationReason = reason || 'unresolved';
  conv.updatedAt = Date.now();
  saveConv(conv);
  audit({ type: 'conversation.escalated', conversationId: convId, reason });
  return true;
}

module.exports = {
  MAX_TURNS, MAX_AGENT_TURNS, COOLDOWN_MS,
  createConversation, getConversation, listConversations, importConversation,
  canContinue, addMessage, selectParticipants,
  pause, complete, escalate,
  audit,
};
