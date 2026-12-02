'use strict';
/**
 * restart_service_test.js — the office's own restart tool must refuse to
 * restart for anything but staleness, and must never remove the kill switch
 * before the new process is proven.
 *
 * The defect this tool exists for (2026-12-02): the office's restart rode on a
 * tick's close worker, so a tick that stopped before its close step left the
 * office serving code the tree no longer held — 1 h 42 min of stale serving
 * code — and stale serving code is what kills live delegates. The restart is
 * office-owned now, and its rules are the office's rules:
 *
 *   AC1  a clean verdict refuses: no command runs, nothing is armed
 *   AC2  a moved verdict refuses — a documentation commit is not staleness
 *   AC3  an unknown verdict refuses, and says the boot record must be read
 *   AC4  the dry run prints the plan and runs no command
 *   AC5  an execute on a stale verdict arms the switch before it schedules
 *        the restart, and removes it only after the boot record names the
 *        tree's commit — the order of the calls is asserted
 *   AC6  a service that does not come back leaves the switch armed
 *   AC7  a boot record that names another commit leaves the switch armed
 *   AC8  the verdict is named in the refusal and in the final report
 *   AC9  the check is not vacuous: the same assertions against a deliberately
 *        broken copy of the tool (one rule removed) must fail there
 *   AC10 a tree with uncommitted serving code is not restarted
 *
 * Nothing live is touched: no systemd, no network, no live office, no live
 * state. Every external effect of the tool goes through its seams, the drift
 * module is the office's own, and the only file the check writes is under
 * /tmp.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
// The verdicts are the office's own: this check asks service-drift for them
// instead of spelling the rule again.
const realDrift = require('../service-drift');

const TOOL_PATH = path.join(__dirname, 'restart_service.js');
// Everything this check writes lives under /tmp.
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'office-restart-check-'));
const STATE = path.join(WORK, 'state');
const BROKEN = path.join(WORK, 'broken');

const SERVING = 'aaa1111aaaa';   // the commit the office booted with
const TREE = 'bbb2222bbbb';     // the commit the tree is on
const OTHER = 'ccc3333cccc';    // some third commit

const CLEAN = realDrift.verdict({ serving: TREE, head: TREE, changed: [], working: [] });
const MOVED = realDrift.verdict({ serving: SERVING, head: TREE, changed: ['docs/office-service-restart-2026-12-02.md'], working: [] });
const STALE = realDrift.verdict({ serving: SERVING, head: TREE, changed: ['server.js'], working: [] });
const UNKNOWN = realDrift.verdict({ serving: null, head: TREE, changed: [], working: [] });

/** The boot record the office's new process would write. */
function writeRecord(sha) {
  fs.mkdirSync(STATE, { recursive: true });
  fs.writeFileSync(path.join(STATE, 'service.json'),
    JSON.stringify({ sha, at: new Date().toISOString(), pid: 4242 }, null, 2));
}

/**
 * The drift module with the facts the check wants.
 *
 * The stub is the office's own module with three answers replaced — the
 * verdict, the tree's commit and the working tree. Everything else (how a
 * file is judged, how a boot record is read) stays the office's.
 */
function driftStub(statuses, uncommitted = []) {
  const queue = statuses.slice();
  const stub = Object.create(realDrift);
  stub.status = () => (queue.length > 1 ? queue.shift() : queue[0]);
  stub.headSha = () => TREE;
  stub.workingTreeChanges = () => uncommitted.slice();
  return stub;
}

/**
 * The seams, and the record of what was called through them.
 *
 * The order of the calls is the evidence: the tool's rules are about order
 * (arm, then schedule, then wait, then remove), so the check keeps the order.
 */
function harness(over = {}) {
  const calls = [];
  const printed = [];
  const api = async (method, apiPath, body) => {
    calls.push({ kind: 'api', method, path: apiPath, body });
    if (over.api) return over.api(method, apiPath, body);
    return { status: 200, body: { ok: true } };
  };
  const runCommand = async (argv) => {
    calls.push({ kind: 'cmd', argv: argv.slice() });
    if (over.runCommand) return over.runCommand(argv);
    // The office is up and serving, and the command succeeded.
    return { ok: true, status: 0, out: 'active', err: '' };
  };
  return { calls, printed, api, runCommand, log: (line) => printed.push(String(line)) };
}

/** Run the tool under test with every seam injected. */
async function runTool(mod, { drift, over = {}, run = {} } = {}) {
  const h = harness(over);
  const result = await mod.run(Object.assign({
    drift,
    stateDir: STATE,
    api: h.api,
    runCommand: h.runCommand,
    log: h.log,
    timeoutMs: 40,
    pollIntervalMs: 1,
  }, run));
  return { result, calls: h.calls, printed: h.printed };
}

const callsOf = (calls, kind) => calls.filter((c) => c.kind === kind);
const apiCalls = (calls, apiPath) => calls.filter((c) => c.kind === 'api' && c.path === apiPath);
const cmdCalls = (calls, bin) => calls.filter((c) => c.kind === 'cmd' && c.argv[0] === bin);

/**
 * A copy of the tool with one rule removed: the gate that lets nothing but a
 * stale verdict through. The copy lives under /tmp and asks for the office's
 * own modules by the same relative paths.
 */
function brokenCopy() {
  const src = fs.readFileSync(TOOL_PATH, 'utf8');
  const marker = 'if (st.state !== STALE) {';
  const mutated = src.replace(marker, 'if (false) { /* the rule is broken on purpose */');
  if (mutated === src) return { path: null, why: 'the staleness gate was not found in the tool' };
  const tools = path.join(BROKEN, 'tools');
  fs.mkdirSync(tools, { recursive: true });
  fs.writeFileSync(path.join(tools, 'restart_service.js'), mutated);
  for (const name of ['service-drift.js', 'office-paths.js', 'git-run.js']) {
    const real = path.join(__dirname, '..', name);
    if (fs.existsSync(real)) fs.symlinkSync(real, path.join(BROKEN, name));
  }
  return { path: path.join(tools, 'restart_service.js') };
}

/**
 * The assertions. They run against any module with the tool's shape, so the
 * same ones can be run against a broken copy — that is what makes AC9 a proof
 * and not a claim.
 */
async function suite(mod, { quiet = false, vacuity = true } = {}) {
  let pass = 0;
  let fail = 0;
  const failures = [];
  function check(label, cond, detail) {
    if (cond) {
      pass++;
      if (!quiet) console.log(`  PASS  ${label}`);
    } else {
      fail++;
      failures.push(label);
      if (!quiet) console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`);
    }
  }
  const say = (line) => { if (!quiet) console.log(line); };

  // ------------------------------------------------------------------- AC1
  say('\nAC1  a clean verdict refuses');
  const h1 = await runTool(mod, { drift: driftStub([CLEAN]), run: { execute: true } });
  check('a clean verdict refuses the restart', h1.result.refused === true, JSON.stringify(h1.result.reason));
  check('a clean verdict runs no command', callsOf(h1.calls, 'cmd').length === 0, JSON.stringify(h1.calls));
  check('a clean verdict arms nothing', callsOf(h1.calls, 'api').length === 0, JSON.stringify(h1.calls));
  check('the refusal names the verdict clean', /clean/.test(h1.result.message || ''), h1.result.message);

  // ------------------------------------------------------------------- AC2
  say('\nAC2  a moved verdict refuses — a documentation commit is not staleness');
  const h2 = await runTool(mod, { drift: driftStub([MOVED]), run: { execute: true } });
  check('a moved verdict refuses the restart', h2.result.refused === true, JSON.stringify(h2.result.reason));
  check('a moved verdict runs no command', callsOf(h2.calls, 'cmd').length === 0, JSON.stringify(h2.calls));
  check('a moved verdict arms nothing', callsOf(h2.calls, 'api').length === 0, JSON.stringify(h2.calls));
  check('the refusal says a moved line is not staleness', /not staleness/.test(h2.result.message || ''), h2.result.message);
  check('the refusal names the verdict moved', /moved/.test(h2.result.message || ''), h2.result.message);

  // ------------------------------------------------------------------- AC3
  say('\nAC3  an unknown verdict refuses, and says the boot record must be read');
  const h3 = await runTool(mod, { drift: driftStub([UNKNOWN]), run: { execute: true } });
  check('an unknown verdict refuses the restart', h3.result.refused === true, JSON.stringify(h3.result.reason));
  check('an unknown verdict runs no command', callsOf(h3.calls, 'cmd').length === 0, JSON.stringify(h3.calls));
  check('an unknown verdict arms nothing', callsOf(h3.calls, 'api').length === 0, JSON.stringify(h3.calls));
  check('the refusal names the verdict unknown', /unknown/.test(h3.result.message || ''), h3.result.message);
  check('the refusal says the boot record must be read',
    /boot record/.test(h3.result.message || '') && /service\.json/.test(h3.result.message || ''), h3.result.message);

  // ------------------------------------------------------------------- AC4
  say('\nAC4  the dry run prints the plan and runs no command');
  writeRecord(TREE);
  const h4 = await runTool(mod, { drift: driftStub([STALE]) });
  const plan = h4.printed.join('\n');
  check('the dry run runs no command', callsOf(h4.calls, 'cmd').length === 0, JSON.stringify(h4.calls));
  check('the dry run calls no API', callsOf(h4.calls, 'api').length === 0, JSON.stringify(h4.calls));
  check('the plan prints the exact restart command',
    plan.includes('systemd-run --on-active=300 --unit=virtual-office-restart /bin/systemctl restart virtual-office.service'), plan);
  check('the plan prints the delay', /300/.test(plan), plan);
  check('the plan prints the unit name', plan.includes('virtual-office-restart.service'), plan);
  check('the plan prints the arm before the removal',
    plan.indexOf('/api/autonomy/stop') >= 0 && plan.indexOf('/api/autonomy/stop') < plan.indexOf('/api/autonomy/start'), plan);

  // ------------------------------------------------------------------- AC5
  say('\nAC5  an execute arms the switch first and removes it last');
  writeRecord(TREE);
  const h5 = await runTool(mod, { drift: driftStub([STALE, CLEAN]), run: { execute: true } });
  const r5 = h5.result;
  const stopAt = h5.calls.findIndex((c) => c.kind === 'api' && c.path === '/api/autonomy/stop');
  const scheduleAt = h5.calls.findIndex((c) => c.kind === 'cmd' && c.argv[0] === 'systemd-run');
  const probeAt = h5.calls.findIndex((c) => c.kind === 'cmd' && c.argv[0] === 'systemctl' && c.argv.includes('is-active'));
  const startAt = h5.calls.findIndex((c) => c.kind === 'api' && c.path === '/api/autonomy/start');
  const clearAt = h5.calls.findIndex((c) => c.kind === 'cmd' && c.argv[0] === 'systemctl' && c.argv.includes('stop'));
  check('the switch is armed before the restart is scheduled',
    stopAt >= 0 && scheduleAt > stopAt, JSON.stringify(h5.calls));
  check('the restart is scheduled as a transient unit',
    JSON.stringify((h5.calls[scheduleAt] || { argv: [] }).argv) === JSON.stringify([
      'systemd-run', '--on-active=300', '--unit=virtual-office-restart',
      '/bin/systemctl', 'restart', 'virtual-office.service',
    ]), JSON.stringify((h5.calls[scheduleAt] || { argv: [] }).argv));
  check('the new process is waited for before the switch is removed',
    probeAt > scheduleAt && startAt > probeAt, JSON.stringify(h5.calls));
  check('a leftover transient unit is cleared before the restart is scheduled',
    clearAt >= 0 && clearAt < scheduleAt, JSON.stringify(h5.calls));
  check('the switch is removed at all', startAt >= 0, JSON.stringify(h5.calls));
  check('the restart is reported as done', r5.ok === true && r5.reason === 'restarted', JSON.stringify(r5.reason));
  check('the tool says it removed the switch only after the new process was proven',
    /after the new process was proven/.test(r5.message || ''), r5.message);

  // ------------------------------------------------------------------- AC6
  say('\nAC6  a service that does not come back leaves the switch armed');
  writeRecord(OTHER);
  const h6 = await runTool(mod, {
    drift: driftStub([STALE]),
    run: { execute: true },
    over: {
      runCommand: async (argv) => (argv[0] === 'systemd-run'
        ? { ok: true, status: 0, out: '', err: '' }
        : { ok: false, status: 3, out: 'inactive', err: '' }),
    },
  });
  check('a service that does not come back leaves the switch armed',
    apiCalls(h6.calls, '/api/autonomy/start').length === 0, JSON.stringify(h6.calls));
  check('the tool says the switch is still armed',
    h6.result.armed === true && /STILL ARMED/.test(h6.result.message || ''), h6.result.message);
  check('the tool reports the failure',
    h6.result.ok === false && h6.result.reason === 'not_proven', JSON.stringify(h6.result.reason));
  check('the tool says how the office is removed from the parked state',
    /api\/autonomy\/start/.test(h6.result.message || ''), h6.result.message);

  // ------------------------------------------------------------------- AC7
  say('\nAC7  a boot record that names another commit leaves the switch armed');
  writeRecord(OTHER);
  const h7 = await runTool(mod, { drift: driftStub([STALE]), run: { execute: true } });
  check('a boot record that names another commit leaves the switch armed',
    apiCalls(h7.calls, '/api/autonomy/start').length === 0, JSON.stringify(h7.calls));
  check('the tool says the switch is still armed',
    h7.result.armed === true && /STILL ARMED/.test(h7.result.message || ''), h7.result.message);
  check('the tool says what the record should have named',
    /does not name the tree's commit/.test(h7.result.message || ''), h7.result.message);

  // ------------------------------------------------------------------- AC8
  say('\nAC8  the verdict is named in the refusal and in the final report');
  check('every refusal names the verdict it refused for',
    /clean/.test(h1.result.message || '') && /moved/.test(h2.result.message || '') && /unknown/.test(h3.result.message || ''),
    [h1.result.message, h2.result.message, h3.result.message].join(' | '));
  check('the final report names the verdict after the restart',
    /clean/.test(r5.verdictLine || ''), r5.verdictLine);
  check('the printed final report names the verdict',
    h5.printed.join('\n').includes(r5.verdictLine || 'nothing'), h5.printed.join('\n'));

  // ------------------------------------------------------------------ AC10
  say('\nAC10  a tree with uncommitted serving code is not restarted');
  const h10 = await runTool(mod, {
    drift: driftStub([STALE], ['server.js']),
    run: { execute: true },
  });
  check('uncommitted serving code refuses the restart', h10.result.refused === true, JSON.stringify(h10.result.reason));
  check('uncommitted serving code runs no command', callsOf(h10.calls, 'cmd').length === 0, JSON.stringify(h10.calls));
  check('the refusal says to commit before restarting', /commit before restarting/.test(h10.result.message || ''), h10.result.message);

  // A file the office has never committed is uncommitted serving code too: the
  // tree holds a module the process would load, and the office's rule is to
  // commit before restarting.
  const h10b = await runTool(mod, {
    drift: driftStub([STALE], ['newmodule.js']),
    run: { execute: true },
  });
  check('a module that was never committed refuses the restart', h10b.result.refused === true, JSON.stringify(h10b.result.reason));
  check('a module that was never committed runs no command', callsOf(h10b.calls, 'cmd').length === 0, JSON.stringify(h10b.calls));
  check('the refusal names the module that was never committed', /newmodule\.js/.test(h10b.result.message || ''), h10b.result.message);

  // ------------------------------------------------------------------- AC9
  if (vacuity) {
    say('\nAC9  the check is not vacuous');
    const broken = brokenCopy();
    check('the broken copy was made', !!broken.path, broken.why || '');
    if (broken.path) {
      const brokenMod = require(broken.path);
      const brokenRun = await suite(brokenMod, { quiet: true, vacuity: false });
      check('the same assertions fail against the copy with one rule removed',
        brokenRun.fail > 0, `${brokenRun.fail} failed, ${brokenRun.pass} passed`);
      check('the failures are the refusals the removed rule guarded',
        brokenRun.failures.some((f) => /refuses the restart/.test(f)), JSON.stringify(brokenRun.failures));
      say(`  (the broken copy: ${brokenRun.fail} failed, ${brokenRun.pass} passed)`);
    }
  }

  return { pass, fail, failures };
}

(async () => {
  let pass = 0;
  let fail = 0;
  try {
    const mod = require(TOOL_PATH);
    const result = await suite(mod);
    pass = result.pass;
    fail = result.fail;
  } catch (e) {
    fail += 1;
    console.log(`  FAIL  the harness ran to the end :: ${String(e && e.stack ? e.stack : e)}`);
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
