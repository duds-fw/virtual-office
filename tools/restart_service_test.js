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
 *   AC11 the office completes its own restart protocol at boot: a switch
 *        armed before the boot record is removed by the office, a copy never
 *        removes it, a switch armed after the boot is left alone, and no
 *        switch file is not an error
 *   AC12 the operator can name the instance the drift verdict names: the
 *        service, the state directory and the API base are the operator's to
 *        name, the defaults are the office's own when they are absent, and a
 *        state directory that is not an absolute existing directory is refused
 *        before anything is armed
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
// The kill-switch rule is the office's own rule, in the office's own module:
// this check asks that module, so what is proved is what runs.
const officeServer = require('../server');
// The office has one owner of its paths, and the tool's default state
// directory is that owner's answer.
const officePaths = require('../office-paths');

const TOOL_PATH = path.join(__dirname, 'restart_service.js');
// Everything this check writes lives under /tmp.
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'office-restart-check-'));
const STATE = path.join(WORK, 'state');
const BROKEN = path.join(WORK, 'broken');
// The tool reads the boot record from the state directory it is given, and
// that directory has to exist: it is made before the first case runs.
fs.mkdirSync(STATE, { recursive: true });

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

  // ------------------------------------------------------------------ AC12
  say('\nAC12  the operator can name the instance the drift verdict names');
  const parsed = mod.parseArgs([
    '--dry-run', '--service', 'virtual-office.service',
    '--state-dir', STATE, '--api-base', 'http://127.0.0.1:39743',
  ]);
  check('the three flags are parsed',
    parsed.serviceName === 'virtual-office.service'
    && parsed.stateDir === STATE
    && parsed.apiBase === 'http://127.0.0.1:39743', JSON.stringify(parsed));

  const h12 = await runTool(mod, {
    drift: driftStub([STALE]),
    run: { serviceName: parsed.serviceName, stateDir: parsed.stateDir, apiBase: parsed.apiBase },
  });
  const plan12 = h12.result.plan || {};
  const printed12 = h12.printed.join('\n');
  check('the plan names the service the operator gave',
    plan12.service === 'virtual-office.service', JSON.stringify(plan12));
  check('the plan names the api base the operator gave',
    plan12.apiBase === 'http://127.0.0.1:39743', JSON.stringify(plan12));
  check('the plan names the record file of the state directory the operator gave',
    plan12.recordFile === path.join(STATE, 'service.json'), JSON.stringify(plan12));
  check('the printed plan shows the api base',
    /api base\s+: http:\/\/127\.0\.0\.1:39743/.test(printed12), printed12);
  check('the printed plan shows the record file',
    /record\s+: .*service\.json/.test(printed12), printed12);
  check('the transient unit is the office own, not the service',
    plan12.unit === 'virtual-office-restart.service', JSON.stringify(plan12));

  // Without the flags the plan is the office's own, unchanged.
  const bare = mod.parseArgs(['--dry-run']);
  check('no flag leaves the defaults alone',
    bare.serviceName === undefined && bare.stateDir === undefined && bare.apiBase === undefined,
    JSON.stringify(bare));
  const h12b = await runTool(mod, { drift: driftStub([STALE]), run: { stateDir: undefined } });
  const plan12b = h12b.result.plan || {};
  check('the default service is the office unit',
    plan12b.service === 'virtual-office.service', JSON.stringify(plan12b));
  check('the default unit is the office transient unit',
    plan12b.unit === 'virtual-office-restart.service', JSON.stringify(plan12b));
  check('the default api base is the office port',
    plan12b.apiBase === `http://127.0.0.1:${process.env.PORT || 9012}`, JSON.stringify(plan12b));
  check('the default record file is the office own state directory',
    plan12b.recordFile === path.join(officePaths.STATE_DIR, 'service.json'), JSON.stringify(plan12b));

  // A state directory that is not an absolute existing directory is refused,
  // and refused before anything is armed.
  const h12c = await runTool(mod, { drift: driftStub([STALE]), run: { stateDir: 'relative/state' } });
  check('a relative state directory refuses', h12c.result.refused === true, JSON.stringify(h12c.result.reason));
  check('the refusal names the state directory',
    /state directory/.test(h12c.result.message || ''), h12c.result.message);
  check('a refused state directory runs no command',
    callsOf(h12c.calls, 'cmd').length === 0, JSON.stringify(h12c.calls));
  check('a refused state directory arms nothing',
    callsOf(h12c.calls, 'api').length === 0, JSON.stringify(h12c.calls));
  const h12d = await runTool(mod, {
    drift: driftStub([STALE]),
    run: { stateDir: path.join(WORK, 'no-such-directory') },
  });
  check('a state directory that does not exist refuses',
    h12d.result.refused === true, JSON.stringify(h12d.result.reason));
  check('the refusal for a missing directory names the boot record',
    /service\.json/.test(h12d.result.message || ''), h12d.result.message);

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

/**
 * AC11 — the office completes its own restart protocol at boot.
 *
 * The defect this exists for (2026-12-03): the restart tool arms the kill
 * switch, schedules the restart 300 seconds later, and removes the switch
 * only after the new process is proven. The office interrupts its own stuck
 * autopilot steps, so the turn that was waiting for the restart could be
 * killed before the removal ran — and the switch stayed armed. The office
 * then refused every one of its own ticks (`kill_switch`) and its check
 * sweeper never started, so the office was dark for two days.
 *
 * The rule: a switch armed BEFORE this process booted belongs to the restart
 * that brought this process up. This process has proven it serves the tree's
 * commit by writing its boot record (`{sha, at, pid}`), so the office — which
 * owns the switch — completes the protocol itself. A switch armed AFTER this
 * boot is a deliberate parking and is left alone. A copy of the office is not
 * the office and never touches the office's switch.
 *
 * Nothing live is touched: every switch this check writes lives under /tmp,
 * and the office's own switch is never named by it.
 */
function killSwitchSuite() {
  let pass = 0;
  let fail = 0;
  const failures = [];
  function check(label, cond, detail) {
    if (cond) {
      pass++;
      console.log(`  PASS  ${label}`);
    } else {
      fail++;
      failures.push(label);
      console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`);
    }
  }

  const SWITCH_DIR = path.join(WORK, 'switch');
  fs.mkdirSync(SWITCH_DIR, { recursive: true });
  const BOOT_AT = '2026-12-01T10:00:00.000Z';

  /** A switch file armed at the given moment, with that moment as its mtime. */
  function armSwitch(name, atMs) {
    const file = path.join(SWITCH_DIR, name);
    fs.writeFileSync(file, new Date(atMs).toISOString());
    fs.utimesSync(file, new Date(atMs), new Date(atMs));
    return file;
  }

  console.log('\nAC11  the office completes its own restart protocol at boot');

  // A switch armed before the boot record belongs to the restart that brought
  // this process up, and the office removes it.
  const before = armSwitch('armed-before', Date.parse(BOOT_AT) - 60000);
  const d1 = officeServer.clearRestartKillSwitch({ switchFile: before, bootAt: BOOT_AT, isOffice: true });
  check('a switch armed before the boot is removed', d1.removed === true, JSON.stringify(d1));
  check('the switch file is gone', !fs.existsSync(before));

  // The disposition is the rule itself, readable without removing anything.
  const pure = armSwitch('disposition', Date.parse(BOOT_AT) - 60000);
  const p1 = officeServer.killSwitchDisposition({ switchFile: pure, bootAt: BOOT_AT, isOffice: true });
  check('the disposition sees the switch and reads its age',
    p1.armed === true && p1.armedBeforeBoot === true, JSON.stringify(p1));
  check('the disposition removes nothing', p1.removed === false && fs.existsSync(pure), JSON.stringify(p1));

  // A copy of the office is not the office: it never touches the switch.
  const copy = armSwitch('armed-before-copy', Date.parse(BOOT_AT) - 60000);
  const d2 = officeServer.clearRestartKillSwitch({ switchFile: copy, bootAt: BOOT_AT, isOffice: false });
  check('a copy never removes the switch', d2.removed === false, JSON.stringify(d2));
  check('the switch is still there after the copy looked at it', fs.existsSync(copy));

  // A switch armed after the boot is a deliberate parking: it survives.
  const after = armSwitch('armed-after', Date.parse(BOOT_AT) + 60000);
  const d3 = officeServer.clearRestartKillSwitch({ switchFile: after, bootAt: BOOT_AT, isOffice: true });
  check('a switch armed after the boot is left alone',
    d3.removed === false && d3.armedBeforeBoot === false, JSON.stringify(d3));
  check('the deliberate parking survives the boot', fs.existsSync(after));

  // No switch file is not an error.
  const missing = path.join(SWITCH_DIR, 'not-armed');
  let d4 = null;
  let threw = null;
  try {
    d4 = officeServer.clearRestartKillSwitch({ switchFile: missing, bootAt: BOOT_AT, isOffice: true });
  } catch (e) {
    threw = e;
  }
  check('no switch file removes nothing and does not throw',
    !threw && d4 && d4.removed === false && d4.armed === false,
    threw ? String(threw) : JSON.stringify(d4));

  return { pass, fail, failures };
}

(async () => {
  let pass = 0;
  let fail = 0;
  try {
    const mod = require(TOOL_PATH);
    const result = await suite(mod);
    pass += result.pass;
    fail += result.fail;
  } catch (e) {
    fail += 1;
    console.log(`  FAIL  the harness ran to the end :: ${String(e && e.stack ? e.stack : e)}`);
  }
  try {
    const result = killSwitchSuite();
    pass += result.pass;
    fail += result.fail;
  } catch (e) {
    fail += 1;
    console.log(`  FAIL  the kill-switch harness ran to the end :: ${String(e && e.stack ? e.stack : e)}`);
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
