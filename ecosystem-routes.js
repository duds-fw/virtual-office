'use strict';
/**
 * ecosystem-routes.js — the HTTP surface of the employee ecosystem.
 *
 * One owner for the route contract, so the two offices wire it with a few
 * lines each instead of growing two copies of the same handler. The server
 * authenticates the caller and keeps ownership of the auth helpers; this
 * module decides only what an authenticated caller may do with the
 * ecosystem:
 *
 *   reads                       any authenticated caller
 *   speak as an employee        that employee, or owner/console/control
 *   approve a permission        owner/console/control only
 *   meetings, discussions,
 *   ecosystem controls          owner/console/control (a discussion may be
 *                               started by an employee as itself)
 *
 * A long job (a discussion, a meeting session) is started and answered at
 * once with its id: the record is where its progress is read, and a request
 * that waits minutes for turns would be a request nobody can use.
 */
function createEcosystemRoutes({ ecosystem, meetings, slack, registry, comm, hasScope, sendError, readJsonBody, log = () => {} }) {
  const running = new Map(); // conversation/meeting id -> promise

  function json(res, status, value) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify(value));
  }
  function mayControl(caller) {
    return Boolean(caller && (caller.kind === 'owner' || caller.kind === 'console' || hasScope(caller, 'control')));
  }
  function callerId(caller) { return caller && (caller.employeeId || caller.id); }
  async function body(req) {
    try { const b = await readJsonBody(req); return b && typeof b === 'object' ? b : {}; } catch (e) { return null; }
  }
  function background(key, promise) {
    if (running.has(key)) return false;
    const p = Promise.resolve(promise).catch((e) => log(`${key} failed`, e && e.message)).finally(() => running.delete(key));
    running.set(key, p);
    return true;
  }

  /**
   * Handle one request. Answers true when this module answered it.
   */
  async function handle({ pathname, searchParams, req, res, caller }) {
    // ---- employees ----
    if (pathname === '/api/comm/employees' && req.method === 'GET') {
      return json(res, 200, { ok: true, officeId: ecosystem.officeId, employees: registry.list() }), true;
    }
    const empMatch = pathname.match(/^\/api\/comm\/employees\/([^/]+)$/);
    if (empMatch && req.method === 'GET') {
      const employee = registry.get(decodeURIComponent(empMatch[1]));
      if (!employee) return sendError(res, 404, 'not_found', 'no such employee'), true;
      return json(res, 200, { ok: true, employee }), true;
    }

    // ---- permissions ----
    if (pathname === '/api/comm/permissions' && req.method === 'GET') {
      return json(res, 200, { ok: true, pending: ecosystem.pendingPermissions() }), true;
    }
    if (pathname === '/api/comm/permission/reply' && req.method === 'POST') {
      if (!mayControl(caller)) return sendError(res, 403, 'scope_denied', "owner, console or scope 'control' required"), true;
      const b = await body(req);
      if (!b || !b.requestId) return sendError(res, 400, 'invalid_request', 'requestId required'), true;
      const result = await ecosystem.replyPermission(b.requestId, b.decision || 'reject', b.message || null);
      return json(res, result.ok ? 200 : 404, result), true;
    }

    // ---- discussions and messages ----
    const discussionMatch = pathname.match(/^\/api\/comm\/discussion\/([^/]+)$/);
    if (discussionMatch && req.method === 'GET') {
      const conversation = comm.getConversation(decodeURIComponent(discussionMatch[1]));
      if (!conversation) return sendError(res, 404, 'not_found', 'no such conversation'), true;
      return json(res, 200, { ok: true, conversation }), true;
    }
    if (pathname === '/api/comm/discussion' && req.method === 'POST') {
      const b = await body(req);
      if (!b) return sendError(res, 400, 'invalid_request', 'body required'), true;
      const fromEmployee = b.fromEmployee || callerId(caller);
      if (!mayControl(caller) && callerId(caller) !== fromEmployee) return sendError(res, 403, 'scope_denied', 'an employee may only start a discussion as itself'), true;
      const opened = ecosystem.openDiscussion({ fromEmployee, topic: b.topic, participants: b.participants, opening: b.opening, crossOffice: Boolean(b.crossOffice), maxTurns: b.maxTurns });
      if (!opened.ok) return sendError(res, 400, opened.reason, 'the discussion could not be created'), true;
      const conv = opened.conversation;
      background(conv.id, ecosystem.runDiscussion(conv.id, { maxTurns: b.maxTurns || undefined }).then((r) => log(`discussion ${conv.id} finished: ${r.status}`)));
      return json(res, 202, { ok: true, started: true, conversationId: conv.id }), true;
    }
    if (pathname === '/api/comm/message' && req.method === 'POST') {
      const b = await body(req);
      if (!b || !b.employeeId || !b.text) return sendError(res, 400, 'invalid_request', 'employeeId and text required'), true;
      if (!mayControl(caller) && callerId(caller) !== b.employeeId) return sendError(res, 403, 'scope_denied', 'an employee may only speak as itself'), true;
      let conversationId = b.conversationId;
      if (!conversationId) {
        const conv = comm.createConversation({ officeId: ecosystem.officeId, topic: String(b.text).slice(0, 200), participants: [{ officeId: ecosystem.officeId, employeeId: b.employeeId }], createdBy: callerId(caller) || 'console', maxTurns: 100 });
        conversationId = conv.id;
      }
      if (!comm.getConversation(conversationId)) return sendError(res, 404, 'not_found', 'no such conversation'), true;
      const turn = await ecosystem.runEmployeeTurn({ conversationId, employeeId: b.employeeId, incoming: b.text, surface: b.surface || 'the office console' });
      return json(res, turn.ok ? 200 : 502, { ok: turn.ok, conversationId, turn }), true;
    }

    // ---- meetings ----
    if (pathname === '/api/meetings' && req.method === 'GET') {
      return json(res, 200, { ok: true, meetings: meetings.listMeetings({ status: searchParams.get('status') || undefined, limit: Number(searchParams.get('limit')) || undefined }) }), true;
    }
    if (pathname === '/api/meetings' && req.method === 'POST') {
      if (!mayControl(caller)) return sendError(res, 403, 'scope_denied', "owner, console or scope 'control' required"), true;
      const b = await body(req);
      if (!b) return sendError(res, 400, 'invalid_request', 'body required'), true;
      // An explicit id lets both offices hold the same meeting record.
      const meeting = meetings.createMeeting({ title: b.title, agenda: b.agenda, participants: b.participants, crossOffice: Boolean(b.crossOffice), projectId: b.projectId || null, createdBy: callerId(caller) || 'console', originOffice: b.originOffice || ecosystem.officeId, originMeetingId: b.id || null });
      return json(res, 201, { ok: true, meeting }), true;
    }
    const meetingMatch = pathname.match(/^\/api\/meetings\/([^/]+)(?:\/([^/]+))?$/);
    if (meetingMatch) {
      const id = decodeURIComponent(meetingMatch[1]);
      const action = meetingMatch[2] || null;
      if (!action && req.method === 'GET') {
        const meeting = meetings.getMeeting(id);
        if (!meeting) return sendError(res, 404, 'not_found', 'no such meeting'), true;
        return json(res, 200, { ok: true, meeting }), true;
      }
      if (action && req.method === 'POST') {
        if (!mayControl(caller)) return sendError(res, 403, 'scope_denied', "owner, console or scope 'control' required"), true;
        const b = await body(req);
        if (!b) return sendError(res, 400, 'invalid_request', 'body required'), true;
        const meeting = meetings.getMeeting(id);
        if (!meeting) return sendError(res, 404, 'not_found', 'no such meeting'), true;
        if (action === 'agenda') return json(res, 200, { ok: true, meeting: meetings.addAgendaItem(id, b.text) }), true;
        if (action === 'participant') return json(res, 200, { ok: true, meeting: meetings.addParticipant(id, { officeId: b.officeId, employeeId: b.employeeId }) }), true;
        if (action === 'decision') return json(res, 200, { ok: true, ...meetings.recordDecision(id, { question: b.question, options: b.options, chosen: b.chosen, decidedBy: b.decidedBy || callerId(caller) }) }), true;
        if (action === 'action-item') return json(res, 200, { ok: true, item: meetings.addActionItem(id, { text: b.text, owner: b.owner }) }), true;
        if (action === 'follow-up') return json(res, 200, { ok: true, ...meetings.followUp(id, { id: callerId(caller), kind: caller && caller.kind, matrixRole: caller && caller.matrixRole, scopes: (caller && caller.scopes) || [] }) }), true;
        if (action === 'summary') return json(res, 200, { ok: true, summary: meetings.summarize(id) }), true;
        if (action === 'close') return json(res, 200, { ok: true, meeting: meetings.closeMeeting(id) }), true;
        if (action === 'session') {
          const started = background(id, meetings.runSession(id, { maxTurns: b.maxTurns || undefined }).then((r) => log(`meeting ${id} session: ${r.status}`)));
          return json(res, started ? 202 : 409, { ok: started, started, meetingId: id, reason: started ? undefined : 'already_running' }), true;
        }
        return sendError(res, 404, 'not_found', 'unknown meeting action'), true;
      }
    }

    // ---- ecosystem controls ----
    if (pathname === '/api/ecosystem/status' && req.method === 'GET') {
      return json(res, 200, { ok: true, status: ecosystem.status(), slack: slack ? slack.status() : null }), true;
    }
    if (pathname === '/api/ecosystem/slack/poll' && req.method === 'POST') {
      if (!mayControl(caller)) return sendError(res, 403, 'scope_denied', "owner, console or scope 'control' required"), true;
      if (!slack) return sendError(res, 503, 'unavailable', 'the Slack bridge is not configured'), true;
      const result = await slack.poll();
      return json(res, 200, { ok: !result.error, result }), true;
    }
    if (pathname === '/api/ecosystem/proactive' && req.method === 'POST') {
      if (!mayControl(caller)) return sendError(res, 403, 'scope_denied', "owner, console or scope 'control' required"), true;
      const result = await ecosystem.proactiveTick();
      return json(res, 200, { ok: true, result }), true;
    }
    if (pathname === '/api/ecosystem/interoffice/tick' && req.method === 'POST') {
      if (!mayControl(caller)) return sendError(res, 403, 'scope_denied', "owner, console or scope 'control' required"), true;
      const result = await ecosystem.interofficeTick();
      return json(res, 200, { ok: true, result }), true;
    }
    return false;
  }

  return { handle, running };
}

module.exports = { createEcosystemRoutes };
