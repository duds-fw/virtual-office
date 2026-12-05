#!/usr/bin/env node
'use strict';
/**
 * restart_service.js — the office's own restart tool.
 *
 * Why it exists (2026-12-02): the office's restart rode on a tick's close
 * worker, so a tick that stopped before its close step left the office
 * serving code the tree no longer held — 1 h 42 min of stale serving code on
 * that day, and stale serving code is what kills live delegates. This tool is
 * the office-owned way to restart between ticks: it lives in this repository,
 * it decides for itself whether a restart is owed, and it does not wait for
 * any tick to reach its close step.
 *
 * What it refuses to do:
 *   - it refuses to restart unless service-drift says the verdict is `stale`.
 *     `clean` (the office serves the tree's code) and `moved` (the tree moved
 *     only in files the office does not load) are not staleness, and `unknown`
 *     (there is no boot record) is not a reason to restart either — the boot
 *     record has to be read before anything is decided.
 *   - it refuses to restart a tree that holds uncommitted serving code: the
 *     office's rule is to commit before restarting, and a restart that boots
 *     uncommitted code leaves the verdict stale and asks for another restart.
 *   - it never restarts while a tick may be in flight. The restart is
 *     scheduled as a transient unit that fires after the current turn ends,
 *     and the kill switch is armed first, so the new process cannot start a
 *     second tick.
 *   - it never removes the kill switch before the new process is proven. If the
 *     service does not come back, or the boot record does not name the tree's
 *     commit, the switch stays armed and the tool says so loudly: a parked
 *     office is the safe failure.
 *   - it never touches the kill switch's file. The office's API owns the
 *     switch; this tool asks it (POST /api/autonomy/stop, POST
 *     /api/autonomy/start) and never composes the path itself.
 *   - it refuses a state directory that is not an absolute existing directory.
 *     The boot record it waits for lives there, so a path that does not exist
 *     means the proof can never arrive: the switch would stay armed and the
 *     office would be left parked.
 *   - it refuses an API base that is not this host's own loopback. The tool
 *     carries the control credential — the one that arms the kill switch — and
 *     sends it with every call, so a base that names another host would carry
 *     that credential off this machine.
 *   - it refuses a service that is not an office instance unit. This tool
 *     restarts an office and runs as root; it is not a systemctl, and a name
 *     that is not an office would stop a service the office has nothing to do
 *     with.
 *
 * The instance to act on is named on the command line, because one host runs
 * more than one office instance and the drift verdict names one of them:
 *   --service <unit>    the systemd unit to restart
 *   --state-dir <dir>   the state directory whose service.json holds the boot record
 *   --api-base <url>    the office API base the switch is armed and removed on
 *
 * The verdict it acts on is read from THAT instance's book: the boot record in
 * the state directory the operator named, judged against the tree this tool
 * lives in. The office's own record is never read in its place — one
 * instance's staleness must not authorise a restart of another instance.
 *
 *   node tools/restart_service.js                # the plan, nothing changed
 *   node tools/restart_service.js --dry-run      # the same, said out loud
 *   node tools/restart_service.js --execute      # do it
 *   node tools/restart_service.js --in 600       # the delay before it fires
 *   node tools/restart_service.js --dry-run --service virtual-office.service \
 *       --state-dir /tmp/agency-live-payload-test --api-base http://127.0.0.1:39743
 *
 * The credential: arming the switch needs the 'control' scope, which the owner
 * token does not have (the owner carries board, client and re-pair). The
 * control scope belongs to the DevOps/SRE ('dso') and Orchestrator ('orch')
 * principals. Export the token of a control-scoped principal:
 *   AGENCY_CONTROL_TOKEN=dso.<secret> node tools/restart_service.js --execute
 * Provision one with: node tools/agency_credentials.js provision dso
 *
 * Exit codes: 0 the plan was printed or the restart was proven; 1 the tool
 * refused (nothing was changed), the restart was not proven (the switch is
 * still armed), or the drift verdict was still stale after the restart; 2 the
 * arguments were not understood.
 */

const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
// The verdict is not this tool's to make: service-drift owns it, and this
// tool never re-implements the rule that decides what counts as drift.
const serviceDrift = require('../service-drift');
// The office's paths have one owner; this tool asks for the state directory.
const { STATE_DIR } = require('../office-paths');

/** The one verdict that is a reason to restart. */
const STALE = 'stale';

const DEFAULT_SERVICE = 'virtual-office.service';
const DEFAULT_UNIT = 'virtual-office-restart';
const DEFAULT_DELAY_SECONDS = 300;
/**
 * The units this tool may restart: an office instance, and nothing else.
 *
 * One host runs more than one office instance, so the unit is the operator's
 * to name — but the tool runs as root and `systemctl restart` is a privilege
 * the office holds, not a general one. The office's instances are the units
 * named after it: virtual-office.service, virtual-office-<name>.service.
 */
const OFFICE_UNIT = /^virtual-office(-[a-z0-9]+(-[a-z0-9]+)*)?\.service$/;
/** How long the office may take after the restart fires before it is not coming back. */
const WAIT_GRACE_SECONDS = 120;
const POLL_INTERVAL_MS = 2000;
const COMMAND_TIMEOUT_MS = 30000;
/** The boot record's file name belongs to service-drift; only the name is copied. */
const RECORD_NAME = path.basename(serviceDrift.RECORD_FILE);

/**
 * The seam the office's host is reached through: an argv array in, the
 * command's answer out. The default runs the real command; the check injects
 * its own, so the whole sequence can be driven without systemd.
 */
function defaultRunCommand(argv) {
  return new Promise((resolve) => {
    execFile(argv[0], argv.slice(1), { timeout: COMMAND_TIMEOUT_MS, maxBuffer: 1024 * 1024 }, (err, stdout, stderr) => {
      const code = err && typeof err.code === 'number' ? err.code : (err ? 1 : 0);
      resolve({
        ok: !err,
        status: code,
        out: String(stdout || ''),
        err: String(stderr || (err ? err.message : '')),
      });
    });
  });
}

/**
 * The seam the office's own API is reached through. The office API is the
 * source of truth for the kill switch, so the switch is armed and removed
 * here and nowhere else.
 */
function makeApi(o) {
  return async function api(method, apiPath, body) {
    if (!o.controlToken) {
      // A missing credential is a refusal, not a silent 401: the operator has
      // to know which credential the switch needs.
      return {
        status: 401,
        body: {
          ok: false,
          error: 'no_credential',
          message: 'no control credential: export AGENCY_CONTROL_TOKEN=<principal>.<secret> (provision one with: node tools/agency_credentials.js provision dso)',
        },
      };
    }
    let res;
    try {
      res = await fetch(`${o.apiBase}${apiPath}`, {
        method,
        headers: { 'X-Agency-Token': o.controlToken, 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (e) {
      return { status: 0, body: { ok: false, error: 'unreachable', message: String(e && e.message ? e.message : e) } };
    }
    let parsed = null;
    try { parsed = await res.json(); } catch (_) { /* a body that is not JSON carries no verdict */ }
    return { status: res.status, body: parsed };
  };
}

/**
 * The transient unit that carries the restart — one per instance.
 *
 * Two office instances on one host must not share it: the tool clears a
 * leftover unit before it schedules its own, so a shared name would let one
 * instance's restart cancel the other's.
 */
function transientUnitFor(serviceName) {
  return `${String(serviceName || DEFAULT_SERVICE).replace(/\.service$/, '')}-restart`;
}

/**
 * Is this URL on this host?
 *
 * The tool's most dangerous possession is the control credential: it arms the
 * kill switch with it. A base that names another host would carry that
 * credential off this machine, so the base has to be this machine's own
 * loopback. The hostname is read from the parsed url, not from the text: a
 * base that carries a userinfo part (`http://x@elsewhere`) names elsewhere.
 */
function isLoopbackUrl(url) {
  let parsed;
  try { parsed = new URL(String(url || '')); } catch (_) { return false; }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
  const host = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (host === 'localhost' || host === '::1') return true;
  return /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host);
}

/** The defaults every seam may be overridden from. */
function withDefaults(opts = {}) {
  const o = Object.assign({}, opts);
  o.drift = o.drift || serviceDrift;
  o.log = o.log || ((line) => console.log(line));
  o.execute = o.execute === true;
  o.delaySeconds = Number.isFinite(o.delaySeconds) ? o.delaySeconds : DEFAULT_DELAY_SECONDS;
  o.serviceName = o.serviceName || DEFAULT_SERVICE;
  o.unitName = o.unitName || transientUnitFor(o.serviceName);
  o.stateDir = o.stateDir || STATE_DIR;
  // The base is a prefix, not a URL: a trailing slash would make the API
  // path a double slash, and the plan reports the base it really used.
  o.apiBase = (o.apiBase || `http://127.0.0.1:${process.env.PORT || 9012}`).replace(/\/+$/, '');
  o.controlToken = o.controlToken !== undefined ? o.controlToken : (process.env.AGENCY_CONTROL_TOKEN || '');
  o.pollIntervalMs = Number.isFinite(o.pollIntervalMs) ? o.pollIntervalMs : POLL_INTERVAL_MS;
  o.timeoutMs = Number.isFinite(o.timeoutMs) ? o.timeoutMs : (o.delaySeconds + WAIT_GRACE_SECONDS) * 1000;
  if (!o.runCommand) o.runCommand = defaultRunCommand;
  if (!o.api) o.api = makeApi(o);
  return o;
}

/** The transient unit that fires the restart after the current turn ends. */
function restartArgv(o) {
  return [
    'systemd-run',
    `--on-active=${o.delaySeconds}`,
    `--unit=${o.unitName}`,
    '/bin/systemctl',
    'restart',
    o.serviceName,
  ];
}

/** An argv array as a human reads it in a shell. */
function renderArgv(argv) {
  return argv.map((a) => (/[\s'"]/.test(a) ? `'${a}'` : a)).join(' ');
}

/** The plan: what the tool would do, in order, with nothing done yet. */
function buildPlan(o, st, line) {
  const argv = restartArgv(o);
  return {
    verdict: st,
    verdictLine: line,
    service: o.serviceName,
    unit: `${o.unitName}.service`,
    unitTimer: `${o.unitName}.timer`,
    delaySeconds: o.delaySeconds,
    timeoutSeconds: Math.max(1, Math.round(o.timeoutMs / 1000)),
    apiBase: o.apiBase,
    recordFile: path.join(o.stateDir, RECORD_NAME),
    expectedSha: st.head,
    restartArgv: argv,
    restartCommand: renderArgv(argv),
  };
}

/** The plan as it is printed. */
function planText(plan, dryRun) {
  return [
    dryRun ? 'restart plan (dry run) — nothing has been changed' : 'restart plan',
    `  verdict   : ${plan.verdictLine}`,
    `  service   : ${plan.service}`,
    `  unit      : ${plan.unit} (transient — fires in ${plan.delaySeconds}s, after the current tick's turn ends)`,
    `  api base  : ${plan.apiBase}`,
    `  record    : ${plan.recordFile}`,
    `  1. POST ${plan.apiBase}/api/autonomy/stop      (arm the kill switch)`,
    `  2. systemctl stop ${plan.unitTimer} ${plan.unit}   (a leftover unit must not block this one)`,
    `  3. ${plan.restartCommand}`,
    `  4. wait up to ${plan.timeoutSeconds}s for ${plan.service} to be active and for ${plan.recordFile} to name ${plan.expectedSha}`,
    `  5. POST ${plan.apiBase}/api/autonomy/start     (remove the kill switch)`,
    `  6. report the drift verdict again`,
  ].join('\n');
}

/** The verdict is not a reason to restart. Every refusal names the verdict. */
function refusalFor(o, st, line) {
  if (st.state === 'clean') {
    return {
      reason: 'refused_clean',
      message: `refusing to restart: the drift verdict is clean — the office is serving the tree's code. ${line}. Nothing was changed.`,
    };
  }
  if (st.state === 'moved') {
    return {
      reason: 'refused_moved',
      message: `refusing to restart: the drift verdict is moved — the tree moved only in files the office does not load (${st.otherChanged} other file(s)), and a moved line is not staleness. ${line}. Nothing was changed.`,
    };
  }
  if (st.state === 'unknown') {
    return {
      reason: 'refused_unknown',
      message: `refusing to restart: the drift verdict is unknown — the office cannot say what it serves, so read the boot record (${path.join(o.stateDir, RECORD_NAME)}) before deciding anything. ${line}. Nothing was changed.`,
    };
  }
  return {
    reason: 'refused_other',
    message: `refusing to restart: the drift verdict is ${st.state}, and only ${STALE} is a reason to restart. ${line}. Nothing was changed.`,
  };
}

/** A refusal is a result, not an exception: nothing was touched. */
function refused(st, line, refusal) {
  return {
    ok: false,
    refused: true,
    reason: refusal.reason,
    message: refusal.message,
    verdict: st,
    verdictLine: line,
    plan: null,
    armed: false,
    disarmed: false,
  };
}

/**
 * The plan values the operator named, checked before anything is armed.
 *
 * One host runs more than one office instance, so the unit, the state
 * directory and the API base are named on the command line — and a name that
 * is wrong is not a small mistake. The boot record the tool waits for lives
 * in the state directory: a state directory that does not exist means the
 * proof can never arrive, the switch stays armed and the office is left
 * parked. The unit has to be an office instance, and the API base has to be
 * this host: the tool runs as root and it carries the control credential, so
 * neither of them may be an arbitrary name. So the names are checked while
 * nothing has been touched.
 *
 * A refusal, like the verdict refusals: nothing was changed.
 */
function checkOverrides(o) {
  if (!OFFICE_UNIT.test(String(o.serviceName || ''))) {
    return {
      reason: 'refused_service',
      message: `refusing to restart: "${o.serviceName}" is not an office instance unit — the office's instances are virtual-office.service and virtual-office-<name>.service. This tool restarts an office and it runs as root; it is not a systemctl, and a name that is not an office would stop a service the office has nothing to do with. Nothing was changed.`,
    };
  }
  if (!o.stateDir || !path.isAbsolute(o.stateDir)) {
    return {
      reason: 'refused_state_dir',
      message: `refusing to restart: the state directory must be an absolute path (got "${o.stateDir}") — it names the directory whose ${RECORD_NAME} holds the boot record, and a relative path names a different directory depending on where the tool runs. Nothing was changed.`,
    };
  }
  let dir = null;
  try { dir = fs.statSync(o.stateDir); } catch (_) { dir = null; }
  if (!dir || !dir.isDirectory()) {
    return {
      reason: 'refused_state_dir',
      message: `refusing to restart: the state directory "${o.stateDir}" is not an existing directory — the boot record (${path.join(o.stateDir, RECORD_NAME)}) is read from there, and a directory that does not exist means the proof can never arrive and the office would be left parked. Nothing was changed.`,
    };
  }
  if (!isLoopbackUrl(o.apiBase)) {
    return {
      reason: 'refused_api_base',
      message: `refusing to restart: the API base must be this host's own loopback (got "${o.apiBase}") — the control credential is sent with every call, and a base that names another host would carry that credential off this machine. Nothing was changed.`,
    };
  }
  return null;
}

/** Two hundred is success; everything else is a refusal by the office. */
function isOk(res) {
  return Boolean(res && typeof res.status === 'number' && res.status >= 200 && res.status < 300);
}

/** The office's own words about a refusal, when it gave any. */
function apiDetail(res) {
  const body = res && res.body;
  const said = body && (body.message || body.error);
  return said ? ` (${said})` : '';
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Wait for the new process: the service active again, and the boot record
 * naming the tree's commit.
 *
 * The boot record is the proof. The old process's record names the old
 * commit, so a record that names the tree's commit can only have been written
 * by the process the restart brought up. The tree may have moved while the
 * restart was pending, so the record is accepted when it names either the
 * commit the plan was made on or the commit the tree is on now.
 */
async function waitForReady(o, expectedSha) {
  const recordPath = path.join(o.stateDir, RECORD_NAME);
  const deadline = Date.now() + o.timeoutMs;
  let active = false;
  let record = null;
  while (Date.now() < deadline) {
    const probe = await o.runCommand(['systemctl', 'is-active', o.serviceName]);
    active = Boolean(probe && probe.ok && String(probe.out || '').trim() === 'active');
    record = o.drift.readRecord(recordPath);
    const head = o.drift.headSha();
    const named = Boolean(record && record.sha && (record.sha === expectedSha || record.sha === head));
    if (active && named) return { ok: true, record, sha: record.sha };
    await sleep(o.pollIntervalMs);
  }
  return { ok: false, active, record };
}

/** A failure that leaves the switch armed: the office is parked, and says so. */
function parked(o, detail) {
  return [
    'THE KILL SWITCH IS STILL ARMED — THE OFFICE IS PARKED',
    `  reason   : ${detail}`,
    '  the office will not start a tick until the switch is removed:',
    `    POST ${o.apiBase}/api/autonomy/start`,
    '  nothing was disarmed: this tool removes the switch only after the new',
    '  process is proven to be serving the tree\'s code.',
  ].join('\n');
}

/**
 * The verdict of the instance the operator named.
 *
 * The verdict is service-drift's rule over the facts of the boot record in the
 * state directory the operator named: that record says what the instance
 * serves, and the tree says what the code should be. The office's own record
 * is not read in its place — one instance's staleness must not authorise a
 * restart of another instance.
 */
function verdictFor(o, d) {
  const record = d.readRecord(path.join(o.stateDir, RECORD_NAME));
  const serving = record && record.sha ? record.sha : null;
  const head = d.headSha();
  return d.verdict({
    serving,
    head,
    changed: serving ? d.changedSince(serving) : [],
    working: d.workingTreeChanges(),
  });
}

/**
 * Run the tool: read the verdict, refuse or plan, and — only on `--execute` —
 * arm the switch, schedule the restart, wait for the new process, remove the
 * switch and report the verdict again.
 */
async function run(opts = {}) {
  const o = withDefaults(opts);
  const d = o.drift;

  // The operator's own names are checked first: a wrong state directory
  // would leave the office parked with the switch armed, so it is refused
  // before the verdict is read and long before anything is armed.
  const override = checkOverrides(o);
  if (override) {
    return refused(null, null, override);
  }

  // The verdict comes from service-drift, never from this tool — and it is
  // the verdict of the instance the operator named.
  const st = o.verdict || verdictFor(o, d);
  const line = d.verdictLine(st);

  // The only reason to restart: the serving code moved.
  if (st.state !== STALE) {
    return refused(st, line, refusalFor(o, st, line));
  }

  // Commit before restarting: a restart that boots uncommitted code leaves the
  // verdict stale, and the office would ask for another restart.
  const uncommitted = (d.workingTreeChanges() || []).filter((f) => d.isServingFile(f));
  if (uncommitted.length) {
    return refused(st, line, {
      reason: 'refused_uncommitted',
      message: `refusing to restart: the tree holds uncommitted serving code (${uncommitted.join(', ')}) — the office's rule is to commit before restarting. ${line}. Nothing was changed.`,
    });
  }

  const plan = buildPlan(o, st, line);
  o.log(planText(plan, !o.execute));

  if (!o.execute) {
    return {
      ok: true,
      refused: false,
      dryRun: true,
      reason: 'dry_run',
      message: 'dry run — nothing was changed. Re-run with --execute to arm the switch, schedule the restart and wait for the new process.',
      verdict: st,
      verdictLine: line,
      plan,
      armed: false,
      disarmed: false,
    };
  }

  // 1. Arm the kill switch through the office's own API. The office owns the
  //    switch; this tool does not compose its path.
  const arm = await o.api('POST', '/api/autonomy/stop', undefined);
  if (!isOk(arm)) {
    // An unanswered request is not a request that was refused: it may have
    // been handled and the answer lost, so the office may be parked. The tool
    // says so instead of claiming that nothing was changed.
    const unanswered = !arm || arm.status === 0;
    const message = unanswered
      ? `the kill switch MAY be armed: the office did not answer (${arm && arm.status}${apiDetail(arm)}), and a request that is not answered may still have been handled — the office may be parked. Nothing was scheduled and the service was not touched; check the office's state (POST ${o.apiBase}/api/autonomy/start removes the switch) before anything else.`
      : `the kill switch was not armed: the office answered ${arm && arm.status}${apiDetail(arm)}. Nothing was scheduled and the service was not touched.`;
    return {
      ok: false,
      refused: false,
      reason: 'arm_failed',
      message,
      verdict: st,
      verdictLine: line,
      plan,
      armed: false,
      disarmed: false,
    };
  }

  // 2. A transient unit left over from an earlier tick must not block this
  //    one: the office's own restarts leave such units behind, and a unit
  //    that already exists makes systemd-run refuse the job.
  await o.runCommand(['systemctl', 'stop', plan.unitTimer, plan.unit]);

  // 3. Schedule the restart so it fires after the current tick's turn ends.
  const scheduled = await o.runCommand(plan.restartArgv);
  if (!scheduled || !scheduled.ok) {
    // The restart will not happen, so the new process will never be proven:
    // the switch stays armed, because it is removed only on proof.
    return {
      ok: false,
      refused: false,
      reason: 'schedule_failed',
      message: parked(o,
        `the restart could not be scheduled: the transient unit ${plan.unit} was not created (${scheduled && scheduled.err ? String(scheduled.err).trim() : 'the command failed'})`),
      verdict: st,
      verdictLine: line,
      plan,
      armed: true,
      disarmed: false,
    };
  }

  // 4. Wait for the new process to be proven.
  const ready = await waitForReady(o, plan.expectedSha);
  if (!ready.ok) {
    const why = !ready.active
      ? `${plan.service} did not come back within ${plan.timeoutSeconds}s`
      : `${plan.recordFile} does not name the tree's commit (${plan.expectedSha})`;
    return {
      ok: false,
      refused: false,
      reason: 'not_proven',
      message: parked(o, `the new process was not proven: ${why}`),
      verdict: st,
      verdictLine: line,
      plan,
      armed: true,
      disarmed: false,
      record: ready.record,
    };
  }

  // 5. Only now is the switch removed.
  const off = await o.api('POST', '/api/autonomy/start', undefined);
  if (!isOk(off)) {
    return {
      ok: false,
      refused: false,
      reason: 'disarm_failed',
      message: parked(o,
        `the kill switch could not be removed: the office answered ${off && off.status}${apiDetail(off)}`),
      verdict: st,
      verdictLine: line,
      plan,
      armed: true,
      disarmed: false,
      record: ready.record,
    };
  }

  // 6. The verdict again, now that the new process is serving — and it is
  //    checked, not just printed. A restart that leaves the office serving
  //    code the tree no longer holds is not a restart: the tool says so, and
  //    says the verdict.
  const after = verdictFor(o, d);
  const afterLine = d.verdictLine(after);
  if (after.state === STALE || after.state === 'unknown') {
    const stale = [
      'the restart is over, but the drift verdict is still not clean — the office is not serving the tree\'s code',
      `  service   : ${plan.service}`,
      `  boot      : ${plan.recordFile} names ${ready.sha}`,
      `  verdict   : ${afterLine}`,
      '  kill switch: armed before the restart, removed after the new process was proven',
      '  the office is up; it is the verdict that has to move. Read the verdict again before acting on it.',
    ].join('\n');
    o.log(stale);
    return {
      ok: false,
      refused: false,
      reason: 'still_stale',
      message: stale,
      verdict: after,
      verdictLine: afterLine,
      plan,
      armed: false,
      disarmed: true,
      record: ready.record,
    };
  }
  const report = [
    'restart complete — the office is serving the tree\'s code again',
    `  service   : ${plan.service}`,
    `  boot      : ${plan.recordFile} names ${ready.sha}`,
    `  verdict   : ${afterLine}`,
    '  kill switch: armed before the restart, removed after the new process was proven',
  ].join('\n');
  o.log(report);
  return {
    ok: true,
    refused: false,
    reason: 'restarted',
    message: report,
    verdict: after,
    verdictLine: afterLine,
    plan,
    armed: false,
    disarmed: true,
    record: ready.record,
  };
}

/** The value that follows a flag. A flag is never a value. */
function flagValue(argv, i, flag) {
  const value = argv[i + 1];
  if (value === undefined || value.startsWith('--')) throw new Error(`${flag} needs a value`);
  return value.trim();
}

/** The command line. */
function parseArgs(argv) {
  const out = { execute: false, delaySeconds: DEFAULT_DELAY_SECONDS, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--execute') out.execute = true;
    else if (arg === '--dry-run') out.execute = false;
    else if (arg === '--in') {
      const value = Number(argv[++i]);
      if (!Number.isFinite(value) || value < 0) throw new Error('--in needs a delay in seconds');
      out.delaySeconds = Math.floor(value);
    } else if (arg === '--service') { out.serviceName = flagValue(argv, i, '--service'); i += 1; }
    else if (arg === '--state-dir') { out.stateDir = flagValue(argv, i, '--state-dir'); i += 1; }
    else if (arg === '--api-base') { out.apiBase = flagValue(argv, i, '--api-base'); i += 1; }
    else if (arg === '--help' || arg === '-h') out.help = true;
    else throw new Error(`unknown argument: ${arg}`);
  }
  return out;
}

function usage() {
  console.log([
    'usage: node tools/restart_service.js [--dry-run | --execute] [--in <seconds>]',
    '                                [--service <unit>] [--state-dir <dir>] [--api-base <url>]',
    '',
    '  --dry-run     print the plan and change nothing (the default)',
    '  --execute     arm the kill switch, schedule the restart, wait for the new',
    '                process, remove the switch and report the verdict again',
    '  --in <s>      the delay before the restart fires (default 300)',
    '  --service <unit>   the systemd unit to restart: an office instance unit',
    '                     (virtual-office.service or virtual-office-<name>.service)',
    '  --state-dir <dir>  the state directory whose service.json holds the boot',
    '                     record (default: the office\'s own state directory)',
    '  --api-base <url>   the office API base the kill switch is armed and',
    '                     removed on, and the one the plan reports',
    '                     (default http://127.0.0.1:9012). It must be this',
    '                     host\'s own loopback: the control credential travels',
    '                     with every call.',
  ].join('\n'));
}

/** The command line's answer: an exit code. */
async function main(argv) {
  let args;
  try {
    args = parseArgs(argv || []);
  } catch (e) {
    console.error(e && e.message ? e.message : String(e));
    usage();
    return 2;
  }
  if (args.help) {
    usage();
    return 0;
  }
  const result = await run({
    execute: args.execute,
    delaySeconds: args.delaySeconds,
    serviceName: args.serviceName,
    stateDir: args.stateDir,
    apiBase: args.apiBase,
  });
  if (result.ok && !result.dryRun) return 0;
  if (result.ok) {
    console.log(result.message);
    return 0;
  }
  console.error(result.message);
  return 1;
}

if (require.main === module) {
  main(process.argv.slice(2))
    .then((code) => process.exit(code))
    .catch((e) => {
      console.error(e && e.stack ? e.stack : String(e));
      process.exit(1);
    });
}

module.exports = {
  STALE,
  DEFAULT_SERVICE,
  DEFAULT_UNIT,
  DEFAULT_DELAY_SECONDS,
  OFFICE_UNIT,
  isLoopbackUrl,
  transientUnitFor,
  verdictFor,
  makeApi,
  run,
  main,
  parseArgs,
  buildPlan,
  planText,
  refusalFor,
  checkOverrides,
};
