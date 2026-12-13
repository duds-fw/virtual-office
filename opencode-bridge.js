'use strict';
/**
 * opencode-bridge.js — the one place the ecosystem talks to OpenCode.
 *
 * Every employee answer the ecosystem publishes comes from here: a prompt
 * submitted to that employee's own session and the assistant text the
 * runtime produces for it. Nothing in this module writes an answer.
 *
 * Headless sessions have no screen, so a permission the runtime wants a
 * human to approve would wait forever. `ask` therefore watches for pending
 * permissions while it waits for the answer, reports them once through
 * `onPending`, and — if the answer never comes — refuses the pending request
 * and interrupts the session, so one unanswered request cannot block the
 * employee for the rest of the day.
 */
const { execFile } = require('child_process');
const os = require('os');
const path = require('path');

const RETRIES = 3;
const RETRY_DELAY_MS = 400;

/**
 * What a Foundry employee session may do. The owner gave Foundry's employees
 * the host: they work on every project on this machine and manage its server,
 * so the session allows every tool. This is Foundry's own bridge copy; Harbor
 * keeps the read-only allow-list in its copy, and the shared
 * agents/office-employee.md stays the restrictive baseline for it. The host
 * agent (agents/office-employee-host.md) carries the matching permission block
 * and the instructions that fit it.
 */
const EMPLOYEE_PERMISSIONS = [
  { action: '*', resource: '*', effect: 'allow' },
];

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function textOf(message) {
  const parts = Array.isArray(message.content) ? message.content : [];
  return parts.filter((p) => p && p.type === 'text').map((p) => p.text).join('\n').trim();
}

function errorText(e) {
  if (!e) return 'unknown error';
  const msg = String(e.stderr || e.message || e).trim().split('\n')[0];
  return msg.slice(0, 300);
}

function tokensOf(message) {
  const t = (message && message.tokens) || {};
  const n = (v) => (Number.isFinite(v) ? v : 0);
  return { input: n(t.input), output: n(t.output), reasoning: n(t.reasoning), cacheRead: n(t.cache && t.cache.read), cacheWrite: n(t.cache && t.cache.write) };
}

function sumTokens(list) {
  const total = { input: 0, output: 0, reasoning: 0, cacheRead: 0, cacheWrite: 0 };
  for (const m of list) {
    const t = tokensOf(m);
    for (const k of Object.keys(total)) total[k] += t[k];
  }
  return total;
}

function createOpencodeBridge(options = {}) {
  const bin = options.bin || ((process.env.VIRTUAL_OFFICE_TEST_ALLOW_BIN_OVERRIDE === '1' && process.env.OPENCODE_BIN)
    ? process.env.OPENCODE_BIN
    : '/usr/local/bin/opencode');
  const cwd = options.cwd || os.tmpdir();
  const spawnCwd = os.tmpdir();
  const commandTimeoutMs = options.commandTimeoutMs || 60000;
  const answerTimeoutMs = options.answerTimeoutMs || 120000;
  const pollMs = options.pollMs || 1500;
  const run = options.run || ((args, opts = {}) => new Promise((resolve, reject) => {
    const bridgeOpts = { cwd: spawnCwd, timeout: commandTimeoutMs, maxBuffer: 16 * 1024 * 1024, env: Object.assign({}, process.env, { HOME: os.tmpdir(), XDG_CONFIG_HOME: path.join(os.tmpdir(), '.opencode-config') }) };
if (typeof process.getuid === 'function' && process.getuid() === 0) { bridgeOpts.uid = 65534; bridgeOpts.gid = 65534; }
execFile(bin, ['api', ...args], bridgeOpts, (err, stdout, stderr) => {
      if (err) return reject(Object.assign(new Error(errorText({ stderr: stderr || stdout || err.message })), { code: 'opencode_call_failed', stdout, stderr }));
      // A call that answers with nothing is a call that succeeded: a delete
      // answers with an empty body, and a caller that parses it as JSON reads
      // every successful delete as a failure.
      if (opts.raw) return resolve(stdout);
      try {
        resolve(JSON.parse(stdout));
      } catch (e) {
        reject(Object.assign(new Error(`OpenCode returned a non-JSON answer: ${String(stdout).slice(0, 120)}`), { code: 'opencode_bad_answer' }));
      }
    });
  }));

  async function call(args, { retry = true, raw = false } = {}) {
    let last;
    for (let attempt = 0; attempt <= (retry ? RETRIES : 0); attempt += 1) {
      try {
        return await run(args, { raw });
      } catch (e) {
        last = e;
        if (attempt < (retry ? RETRIES : 0)) await sleep(RETRY_DELAY_MS * (attempt + 1));
      }
    }
    throw last;
  }
  const data = (answer) => (answer && answer.data !== undefined ? answer.data : answer);

  /**
   * One session as the runtime reports it, or null when it does not know it.
   *
   * Absence is an answer the office may act on. A failure is not: a runtime
   * that could not be reached says nothing about the session, so it is thrown
   * instead of swallowed. Swallowing it made the office believe a healthy
   * session was gone and mint a second one for the same role.
   */
  async function session(sessionId) {
    try {
      const s = data(await call(['session.get', '--param', `sessionID=${sessionId}`]));
      return s && typeof s === 'object' && s.id ? s : null;
    } catch (e) {
      const text = `${e && e.stdout ? e.stdout : ''} ${e && e.stderr ? e.stderr : ''} ${e && e.message ? e.message : ''}`;
      if (/SessionNotFoundError|\b404\b/.test(text)) return null;
      throw e;
    }
  }

  async function createSession({ employeeId, title, model, agent = 'office-employee-host', metadata = {}, permissions = EMPLOYEE_PERMISSIONS }) {
    const body = {
      title,
      agent,
      // The session's project is the office's own tree. The runtime's cwd
      // does not decide it: without this the shared server files the session
      // under its default directory, and the employee reads another office.
      location: { directory: cwd },
      metadata: { ...metadata, officeId: metadata.officeId, employeeId },
    };
    if (model) body.model = model;
    if (permissions) body.permissions = permissions;
    const created = data(await call(['session.create', '--data', JSON.stringify(body)], { retry: false }));
    if (!created || typeof created.id !== 'string') {
      throw Object.assign(new Error('OpenCode created no session'), { code: 'session_create_failed' });
    }
    return created;
  }

  async function messages(sessionId, limit = 30) {
    const list = data(await call(['session.message.list', '--param', `sessionID=${sessionId}`, '--param', `limit=${limit}`]));
    return Array.isArray(list) ? list : [];
  }

  async function permissions(sessionId) {
    const list = data(await call(['get', `/api/session/${sessionId}/permission`]));
    return Array.isArray(list) ? list : [];
  }

  async function replyPermission(sessionId, requestId, decision, message) {
    const body = { decision };
    if (message) body.message = message;
    await call(['post', `/api/session/${sessionId}/permission/${requestId}/reply`, '--data', JSON.stringify(body)], { retry: false });
  }

  async function interrupt(sessionId) {
    try {
      await call(['post', `/api/session/${sessionId}/interrupt`], { retry: false });
    } catch (e) {
      // The session may already be idle.
    }
  }

  async function deleteSession(sessionId) {
    try {
      // A delete answers with an empty body; only a non-zero exit is a
      // failure. Parsing the answer as JSON made every successful delete look
      // like a failed one, so the office kept sessions it believed it had
      // removed.
      await call(['delete', `/api/session/${sessionId}`], { retry: false, raw: true });
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Submit one prompt. A call that fails after the runtime accepted the
   * prompt is not a failure: the prompt is on the session, so it is reported
   * as delivered rather than sent twice.
   */
  async function prompt(sessionId, text, { after = null } = {}) {
    const args = ['session.prompt', '--param', `sessionID=${sessionId}`, '--data', JSON.stringify({ text })];
    try {
      const user = data(await call(args, { retry: false }));
      return { ok: true, messageId: user && user.id, createdAt: user && user.time && user.time.created };
    } catch (e) {
      const recent = await messages(sessionId, 5).catch(() => []);
      const landed = recent.find((m) => m.type === 'user' && m.text === text && (!after || m.time.created > after));
      if (landed) return { ok: true, messageId: landed.id, createdAt: landed.time.created };
      throw e;
    }
  }

  /**
   * Ask the employee's session one thing and wait for its answer.
   *
   *   { ok: true, text, messageId, tokens }                   the session answered
   *   { ok: false, reason: 'timeout' | 'permission_timeout' }  no answer in time
   *   { ok: false, reason: 'prompt_failed' | 'run_failed', error }
   */
  async function ask(sessionId, text, { timeoutMs = answerTimeoutMs, onPending = null } = {}) {
    const before = await messages(sessionId, 2).catch(() => []);
    const after = before.length ? before[before.length - 1].time.created : 0;
    let submitted;
    try {
      submitted = await prompt(sessionId, text, { after });
    } catch (e) {
      return { ok: false, reason: 'prompt_failed', error: errorText(e) };
    }
    const deadline = Date.now() + timeoutMs;
    let reported = null;
    while (Date.now() < deadline) {
      const list = await messages(sessionId, 40).catch(() => []);
      const fresh = list.filter((m) => m.id !== submitted.messageId && m.time.created >= (submitted.createdAt || after));
      const idle = fresh.find((m) => m.type === 'idle');
      if (idle) {
        const said = fresh.filter((m) => m.type === 'assistant');
        const error = idle.error || said.find((m) => m.error)?.error;
        if (idle.outcome !== 'succeeded' || error) {
          return { ok: false, reason: 'run_failed', error: String((error && (error.message || error.type)) || idle.outcome || 'run failed').slice(0, 300) };
        }
        const answered = said.map(textOf).filter(Boolean);
        if (!answered.length) return { ok: false, reason: 'empty_answer' };
        return { ok: true, text: answered.join('\n\n'), messageId: said[said.length - 1].id, tokens: sumTokens(said) };
      }
      const pending = await permissions(sessionId).catch(() => []);
      if (pending.length) {
        const key = pending.map((p) => p.id).sort().join(',');
        if (reported !== key) {
          reported = key;
          if (onPending) await onPending(pending);
        }
      }
      await sleep(pollMs);
    }
    const pending = await permissions(sessionId).catch(() => []);
    if (pending.length) {
      for (const p of pending) {
        await replyPermission(sessionId, p.id, 'reject', 'The owner did not approve this in time, so it was not run. Say so and continue without it.').catch(() => {});
      }
      await sleep(pollMs);
      return { ok: false, reason: 'permission_timeout', pending: pending.map((p) => ({ id: p.id, action: p.action, resources: p.resources })) };
    }
    await interrupt(sessionId);
    return { ok: false, reason: 'timeout' };
  }

  return { call, session, createSession, messages, permissions, replyPermission, interrupt, deleteSession, prompt, ask, directory: cwd };
}

module.exports = { createOpencodeBridge, textOf, EMPLOYEE_PERMISSIONS };
