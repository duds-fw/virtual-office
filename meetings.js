'use strict';
/**
 * meetings.js — structured meetings between employees, in one office or
 * across the two.
 *
 * A meeting is a record with an agenda, participants, decisions, action
 * items and a summary, plus a discussion that runs on real employee turns
 * through ecosystem.runEmployeeTurn. The meeting file is the record; the
 * conversation (comm-orchestrator) is the transcript, and it keeps the same
 * id in both offices when a meeting spans them.
 *
 * Cross-office turns travel as `meeting_turn` envelopes over the signed
 * exchange: the office that owns the meeting keeps the record, hands one
 * turn to the peer, and resumes when the peer answers. Nothing here calls
 * into the other office directly.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ctx = require('./office-context');

function makeId() { return `mtg_${crypto.randomBytes(6).toString('hex')}`; }
function errorText(e) { return String((e && e.message) || e).slice(0, 300); }
function clip(v, n) { const s = typeof v === 'string' ? v : JSON.stringify(v); return s && s.length > n ? `${s.slice(0, n)}…` : (s || ''); }

function createMeetings(options = {}) {
  const officeId = options.officeId || ctx.OFFICE_ID;
  const peer = options.peerOffice || (ctx.PEER_OFFICES && ctx.PEER_OFFICES[0]) || null;
  const registry = options.registry || require('./employee-registry');
  const comm = options.comm || require('./comm-orchestrator');
  const interoffice = options.interoffice === undefined ? null : options.interoffice;
  const agency = options.agency || null;
  const ecosystem = options.ecosystem || null;
  const log = options.log || (() => {});
  const dir = options.dir || path.join(ctx.STATE_DIR, 'meetings');
  const maxAgenda = 20;

  function file(id) { return path.join(dir, `${id}.json`); }
  function read(id) { try { return JSON.parse(fs.readFileSync(file(id), 'utf8')); } catch (e) { return null; } }
  function write(m) {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    const tmp = `${file(m.id)}.tmp-${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(m, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmp, file(m.id));
    return m;
  }

  function createMeeting({ title, agenda = [], participants = [], crossOffice = false, projectId = null, createdBy = null, originOffice = officeId, originMeetingId = null, maxTurns = 6 }) {
    const m = {
      id: originMeetingId || makeId(),
      officeId: originOffice,
      title: String(title || 'Meeting').slice(0, 200),
      agenda: (Array.isArray(agenda) ? agenda : []).slice(0, maxAgenda).map((a, i) => ({ id: `ag_${i + 1}`, text: String(a).slice(0, 500), status: 'open' })),
      participants: (Array.isArray(participants) ? participants : []).slice(0, 20).map((p) => (typeof p === 'string' ? { officeId, employeeId: p } : { officeId: p.officeId || officeId, employeeId: p.employeeId })),
      crossOffice: Boolean(crossOffice),
      maxTurns: Number(maxTurns) || 6,
      projectId: projectId || null,
      status: 'open', // open | in_session | awaiting_peer | closed
      conversationId: null,
      turns: [],
      decisions: [],
      actionItems: [],
      summary: null,
      createdBy,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    return write(m);
  }

  function getMeeting(id) { return read(id); }
  function listMeetings({ status, limit } = {}) {
    try {
      const out = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => read(f.replace(/\.json$/, ''))).filter(Boolean);
      return out.filter((m) => !status || m.status === status).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, limit || undefined);
    } catch (e) { return []; }
  }

  function addAgendaItem(meetingId, text) {
    const m = read(meetingId);
    if (!m) return null;
    if (m.agenda.length >= maxAgenda) return null;
    m.agenda.push({ id: `ag_${m.agenda.length + 1}`, text: String(text).slice(0, 500), status: 'open' });
    m.updatedAt = Date.now();
    return write(m);
  }

  function addParticipant(meetingId, { officeId: o, employeeId }) {
    const m = read(meetingId);
    if (!m) return null;
    if (!m.participants.some((p) => p.officeId === (o || officeId) && p.employeeId === employeeId)) m.participants.push({ officeId: o || officeId, employeeId });
    m.updatedAt = Date.now();
    return write(m);
  }

  function recordDecision(meetingId, { question, options = [], chosen, decidedBy }) {
    const m = read(meetingId);
    if (!m) return null;
    const decision = { id: `dec_${m.decisions.length + 1}`, question: String(question || '').slice(0, 300), options: options.map(String).slice(0, 6), chosen: String(chosen || ''), decidedBy: decidedBy || null, at: new Date().toISOString() };
    m.decisions.push(decision);
    m.updatedAt = Date.now();
    write(m);
    let boardDecisionId = null;
    if (agency && typeof agency.raiseDecision === 'function' && m.projectId) {
      try {
        const raised = agency.raiseDecision({ question: decision.question, context: `Meeting ${m.id}: ${m.title}`, options: (decision.options.length ? decision.options : [decision.chosen]).map((label, i) => ({ id: `opt_${i + 1}`, label })), projectId: m.projectId, severity: 'low' }, { internal: true, attribution: decision.decidedBy || 'meeting' });
        boardDecisionId = raised && raised.id;
        if (boardDecisionId && typeof agency.answerDecision === 'function') {
          const chosenLabel = decision.chosen;
          const idx = (raised.options || []).findIndex((o) => o.label === chosenLabel);
          agency.answerDecision(boardDecisionId, idx >= 0 ? raised.options[idx].id : (raised.options && raised.options[0] && raised.options[0].id), decision.decidedBy || 'meeting');
        }
      } catch (e) { log('decision not recorded on the board', errorText(e)); }
    }
    return { decision, boardDecisionId };
  }

  function addActionItem(meetingId, { text, owner }) {
    const m = read(meetingId);
    if (!m) return null;
    const item = { id: `act_${m.actionItems.length + 1}`, text: String(text || '').slice(0, 500), owner: owner || null, taskId: null, status: 'pending', at: new Date().toISOString() };
    m.actionItems.push(item);
    m.updatedAt = Date.now();
    write(m);
    return item;
  }

  /** Turn action items into real board tasks. */
  function followUp(meetingId, caller = null) {
    const m = read(meetingId);
    if (!m) return { ok: false, reason: 'not_found' };
    if (!agency || typeof agency.createTask !== 'function') return { ok: false, reason: 'no_agency' };
    const created = [];
    for (const item of m.actionItems) {
      if (item.taskId || item.status !== 'pending') continue;
      try {
        const task = agency.createTask({ title: `[Meeting] ${item.text.slice(0, 180)}`, projectId: m.projectId || undefined, ownerId: item.owner || undefined, description: `Action item from meeting ${m.id}: ${m.title}` }, caller);
        item.taskId = task.id;
        item.status = 'task_created';
        created.push(task.id);
      } catch (e) { log('action item not created', errorText(e)); }
    }
    m.updatedAt = Date.now();
    write(m);
    return { ok: true, created };
  }

  function summarize(meetingId) {
    const m = read(meetingId);
    if (!m) return null;
    const conv = m.conversationId ? comm.getConversation(m.conversationId) : null;
    const summary = {
      title: m.title,
      participants: m.participants.map((p) => `${p.officeId}:${p.employeeId}`),
      agenda: m.agenda.map((a) => ({ text: a.text, status: a.status })),
      decisions: m.decisions.map((d) => ({ question: d.question, chosen: d.chosen, decidedBy: d.decidedBy })),
      actionItems: m.actionItems.map((a) => ({ text: a.text, owner: a.owner, taskId: a.taskId })),
      discussionTurns: conv ? conv.messages.length : m.turns.length,
      lastMessage: conv && conv.messages.length ? clip(conv.messages[conv.messages.length - 1].text, 500) : null,
      at: new Date().toISOString(),
    };
    m.summary = summary;
    m.updatedAt = Date.now();
    write(m);
    return summary;
  }

  function closeMeeting(meetingId) {
    const m = read(meetingId);
    if (!m) return null;
    const summary = summarize(meetingId);
    const fresh = read(meetingId);
    fresh.status = 'closed';
    fresh.closedAt = Date.now();
    fresh.updatedAt = Date.now();
    write(fresh);
    if (fresh.conversationId) comm.complete(fresh.conversationId, summary);
    return fresh;
  }

  function conversationForMeeting(m) {
    if (m.conversationId && comm.getConversation(m.conversationId)) return comm.getConversation(m.conversationId);
    const conv = comm.createConversation({
      officeId,
      topic: `Meeting: ${m.title}`.slice(0, 200),
      participants: m.participants,
      crossOffice: m.crossOffice,
      createdBy: m.createdBy || 'meeting',
      maxTurns: 200,
    });
    m.conversationId = conv.id;
    m.updatedAt = Date.now();
    write(m);
    return conv;
  }

  function meetingSnapshot(m, conv) {
    return {
      id: m.id,
      officeId: m.officeId,
      title: m.title,
      agenda: m.agenda.slice(0, maxAgenda),
      participants: m.participants.slice(0, 20),
      crossOffice: m.crossOffice,
      maxTurns: m.maxTurns || 6,
      projectId: m.projectId,
      status: m.status,
      conversationId: m.conversationId,
      decisions: m.decisions.slice(-10),
      actionItems: m.actionItems.slice(-20),
      importedFrom: m.importedFrom || m.officeId,
      conversation: conv ? ecosystem && ecosystem.conversationSnapshot ? ecosystem.conversationSnapshot(conv) : { id: conv.id, topic: conv.topic, messages: conv.messages.slice(-10) } : null,
    };
  }

  function importMeeting(snapshot) {
    if (!snapshot || typeof snapshot.id !== 'string' || !/^mtg_[A-Za-z0-9]+$/.test(snapshot.id)) return null;
    const existing = read(snapshot.id);
    if (existing) return existing;
    const m = {
      id: snapshot.id,
      officeId: officeId,
      title: String(snapshot.title || '').slice(0, 200),
      agenda: Array.isArray(snapshot.agenda) ? snapshot.agenda.slice(0, maxAgenda) : [],
      participants: Array.isArray(snapshot.participants) ? snapshot.participants.slice(0, 20) : [],
      crossOffice: true,
      maxTurns: Number(snapshot.maxTurns) || 6,
      projectId: snapshot.projectId || null,
      status: 'awaiting_peer',
      conversationId: snapshot.conversationId || null,
      turns: [],
      decisions: Array.isArray(snapshot.decisions) ? snapshot.decisions.slice(-10) : [],
      actionItems: Array.isArray(snapshot.actionItems) ? snapshot.actionItems.slice(-20) : [],
      summary: null,
      createdBy: snapshot.importedFrom || 'peer',
      importedFrom: String(snapshot.importedFrom || 'peer').slice(0, 40),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    return write(m);
  }

  // The same employee id can exist in both offices ('orch' is Orion at
  // Foundry and the Executive Office Lead at Harbor), so a speaker is only
  // the same person when the office matches too.
  function speakerIs(last, p) {
    if (!last) return false;
    if (p.employeeId !== last.from) return false;
    if (!p.officeId || !last.fromOffice) return true;
    return p.officeId === last.fromOffice;
  }

  // One session per meeting at a time: the HTTP route and a resumed
  // cross-office turn must not run the same record twice.
  const inFlight = new Set();

  /**
   * Run the meeting's discussion. Each turn is a real employee turn; a turn
   * that belongs to the other office is sent over the exchange and the
   * meeting waits for the answer (status awaiting_peer). `maxTurns` is the
   * whole meeting's budget, counted over both offices' turns, so a
   * cross-office meeting always terminates.
   */
  async function runSession(meetingId, { maxTurns } = {}) {
    if (!ecosystem) return { ok: false, reason: 'no_ecosystem' };
    if (inFlight.has(meetingId)) return { ok: false, reason: 'already_running', meetingId };
    inFlight.add(meetingId);
    try {
      let m = read(meetingId);
      if (!m) return { ok: false, reason: 'not_found' };
      if (m.status === 'closed') return { ok: false, reason: 'closed' };
      const budget = Number(maxTurns) || m.maxTurns || 6;
      m.status = 'in_session';
      m.updatedAt = Date.now();
      write(m);
      conversationForMeeting(m);
      while (true) {
        const fresh = read(meetingId);
        if (!fresh || fresh.status === 'closed') break;
        if ((fresh.turns || []).length >= budget) break;
        const conv = comm.getConversation(fresh.conversationId);
        const cont = comm.canContinue(conv);
        if (!cont.ok) break;
        const openItem = fresh.agenda.find((a) => a.status === 'open');
        const last = conv.messages.slice(-1)[0] || null;
        const local = fresh.participants.find((p) => (!p.officeId || p.officeId === officeId) && !speakerIs(last, p));
        const remote = fresh.participants.find((p) => p.officeId && p.officeId !== officeId && !speakerIs(last, p));
        if (!local && !remote) break;
        if (!local && remote) {
          const sent = interoffice ? interoffice.send({
            from: officeId,
            to: remote.officeId,
            kind: 'meeting_turn',
            contact: (registry.liaison() || {}).contact || officeId,
            payload: {
              meeting: meetingSnapshot(fresh, conv),
              conversationId: fresh.conversationId,
              fromEmployee: last ? last.from : null,
              toEmployee: remote.employeeId,
              agendaItem: openItem ? openItem.text : null,
              agendaItemId: openItem ? openItem.id : null,
              maxTurns: budget,
              hopsLeft: 1,
            },
          }) : null;
          fresh.status = 'awaiting_peer';
          fresh.updatedAt = Date.now();
          write(fresh);
          return { ok: Boolean(sent), status: 'awaiting_peer', meetingId, envelopeId: sent ? sent.id : null };
        }
        const incoming = openItem
          ? `We are in the meeting "${fresh.title}". Agenda item: ${openItem.text}. Continue the discussion as your role requires.`
          : `We are in the meeting "${fresh.title}". Continue the discussion.`;
        const turn = await ecosystem.runEmployeeTurn({ conversationId: fresh.conversationId, employeeId: local.employeeId, incoming, surface: 'a meeting' });
        const after = read(meetingId);
        after.turns.push({ employeeId: local.employeeId, officeId, ok: turn.ok, reply: turn.ok ? clip(turn.reply, 1000) : null, action: turn.action || null, at: new Date().toISOString() });
        after.updatedAt = Date.now();
        write(after);
        if (!turn.ok) continue;
        if (turn.status === 'done' && openItem) {
          const item = after.agenda.find((a) => a.id === openItem.id);
          if (item) item.status = 'discussed';
          write(after);
        }
        if (turn.status === 'done' && !after.agenda.some((a) => a.status === 'open')) break;
      }
      const done = read(meetingId);
      done.status = 'in_session';
      done.updatedAt = Date.now();
      write(done);
      return { ok: true, status: 'paused', meetingId };
    } finally {
      inFlight.delete(meetingId);
    }
  }

  /**
   * A `meeting_turn` envelope: run the named employee's turn locally and,
   * when the origin expects an answer, send the continuation back. A
   * `resume` envelope carries the peer's answer: record it and continue the
   * meeting's own session under the shared budget.
   */
  async function handleTurn(envelope) {
    if (!ecosystem) return { ok: false, reason: 'no_ecosystem' };
    const payload = envelope.payload || {};
    const snapshot = payload.meeting;
    let m = snapshot ? (read(snapshot.id) || importMeeting(snapshot)) : null;
    if (!m) return { ok: false, reason: 'unknown_meeting' };
    if (payload.conversationId && !comm.getConversation(payload.conversationId) && payload.meeting && payload.meeting.conversation && typeof comm.importConversation === 'function') {
      comm.importConversation(payload.meeting.conversation);
    }
    const convId = payload.conversationId || m.conversationId;
    const conv = convId ? comm.getConversation(convId) : null;
    if (conv && payload.text) comm.addMessage(conv.id, { from: payload.fromEmployee || 'peer', fromOffice: envelope.from, text: String(payload.text).slice(0, 4000), context: true });
    if (payload.resume) {
      if (m.status === 'closed') return { ok: true, status: 'closed' };
      m.turns = (m.turns || []).concat({ employeeId: payload.fromEmployee || 'peer', officeId: envelope.from, ok: true, reply: clip(payload.text, 1000), at: new Date().toISOString() });
      if (payload.done && payload.agendaItemId) {
        const item = m.agenda.find((a) => a.id === payload.agendaItemId && a.status === 'open');
        if (item) item.status = 'discussed';
      }
      m.status = 'in_session';
      m.updatedAt = Date.now();
      write(m);
      return runSession(m.id, { maxTurns: Number(payload.maxTurns) || m.maxTurns });
    }
    const target = m.participants.find((p) => p.employeeId === payload.toEmployee && (!p.officeId || p.officeId === officeId)) || (payload.toEmployee && registry.get(payload.toEmployee) ? { officeId, employeeId: payload.toEmployee } : null);
    if (!target) return { ok: false, reason: 'unknown_target' };
    if (!conv) return { ok: false, reason: 'no_conversation' };
    const turn = await ecosystem.runEmployeeTurn({ conversationId: conv.id, employeeId: target.employeeId, incoming: `Meeting "${m.title}"${payload.agendaItem ? `, agenda item: ${payload.agendaItem}` : ''}. A colleague from ${envelope.from} asks for your part: ${String(payload.text || 'continue the discussion').slice(0, 3000)}`, surface: 'a cross-office meeting' });
    m = read(m.id) || m;
    m.turns.push({ employeeId: target.employeeId, officeId, ok: turn.ok, reply: turn.ok ? clip(turn.reply, 1000) : null, at: new Date().toISOString() });
    m.updatedAt = Date.now();
    write(m);
    if (turn.ok && Number(payload.hopsLeft) > 0 && interoffice) {
      const freshConv = comm.getConversation(conv.id);
      interoffice.send({
        from: officeId,
        to: envelope.from,
        kind: 'meeting_turn',
        contact: (registry.liaison() || {}).contact || officeId,
        payload: {
          meeting: meetingSnapshot(m, freshConv),
          conversationId: conv.id,
          resume: true,
          fromEmployee: target.employeeId,
          toEmployee: payload.fromEmployee || null,
          agendaItem: payload.agendaItem || null,
          agendaItemId: payload.agendaItemId || null,
          done: turn.status === 'done',
          text: turn.reply,
          maxTurns: Number(payload.maxTurns) || m.maxTurns || 6,
          hopsLeft: 0,
        },
      });
    }
    return { ok: true, replied: turn.ok };
  }

  return {
    createMeeting, getMeeting, listMeetings, addAgendaItem, addParticipant,
    recordDecision, addActionItem, followUp, summarize, closeMeeting,
    runSession, handleTurn, importMeeting,
  };
}

module.exports = { createMeetings };
