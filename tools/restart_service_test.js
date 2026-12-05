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
 *   AC13 the names are checked before anything is armed, and two of them are
 *        refused outright: the API base must be this host's own loopback (the
 *        control credential travels with every call) and the service must be
 *        an office instance unit (this tool is not a systemctl and it runs as
 *        root). The credential is sent to the base that was named, nowhere else
 *   AC14 the verdict after the restart is checked, not only printed: a
 *        restart that leaves the office serving code the tree no longer holds
 *        is reported as a failure, with the verdict named
 *   AC15 the verdict is read from the book of the instance that was named: the
 *        boot record in the state directory the operator gave decides it, so
 *        one instance's staleness cannot authorise a restart of another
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
// A second book, for the instance the operator names instead of the office's.
const STATE_B = path.join(WORK, 'state-b');
const BROKEN = path.join(WORK, 'broken');
// The tool reads the boot record from the state directory it is given, and
// that directory has to exist: it is made before the first case runs.
fs.mkdirSync(STATE, { recursive: true });
fs.mkdirSync(STATE_B, { recursive: true });

const SERVING = 'aaa1111aaaa';   // the commit the office booted with
const TREE = 'bbb2222bbbb';     // the commit the tree is on
const OTHER = 'ccc3333cccc';    // some third commit

const CLEAN = realDrift.verdict({ serving: TREE, head: TREE, changed: [], working: [] });
const MOVED = realDrift.verdict({ serving: SERVING, head: TREE, changed: ['docs/office-service-restart-2026-12-02.md'], working: [] });
const STALE = realDrift.verdict({ serving: SERVING, head: TREE, changed: ['server.js'], working: [] });
const UNKNOWN = realDrift.verdict({ serving: null, head: TREE, changed: [], working: [] });

/** The boot record the office's new process would write. */
function writeRecord(sha, dir = STATE) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'service.json'),
    JSON.stringify({ sha, at: new Date().toISOString(), pid: 4242 }, null, 2));
}

/** No boot record at all: the office has never written one here. */
function clearRecord(dir = STATE) {
  try { fs.unlinkSync(path.join(dir, 'service.json')); } catch (_) { /* there was none */ }
}

/**
 * The drift module with the facts the check wants.
 *
 * The stub is the office's own module with three answers replaced — the
 * tree's commit, the working tree, and the files that moved since a commit.
 * Everything else (the verdict rule, how a boot record is read) stays the
 * office's.
 *
 * The verdict is read from the boot record of the instance that was named, so
 * the stub's git answers the files that moved since THAT record's commit: a
 * record naming the tree's commit is clean, a record naming the serving
 * commit has serving code changed, a record naming the third commit has only
 * a document changed. The record itself is a real file in the state
 * directory, so the tool reads the same bytes the office would.
 */
function driftStub(over = {}) {
  const stub = Object.create(realDrift);
  stub.headSha = () => TREE;
  stub.workingTreeChanges = () => (over.uncommitted || []).slice();
  stub.changedSince = over.changedSince || ((sha) => {
    if (sha === SERVING) return ['server.js'];
    if (sha === OTHER) return ['docs/office-service-restart-2026-12-02.md'];
    return [];
  });
  return stub;
}

/**
 * The seams, and the record of what was called through them.
 *
 * The order of the calls is the evidence: the tool's rules are about order
 * (arm, then schedule, then wait, then remove), so the check keeps the order.
 */
function harness(over = {}, stateDir = STATE) {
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
    // The restart was scheduled: the new process boots and writes its record.
    if (argv[0] === 'systemd-run') writeRecord(TREE, stateDir);
    // The office is up and serving, and the command succeeded.
    return { ok: true, status: 0, out: 'active', err: '' };
  };
  return { calls, printed, api, runCommand, log: (line) => printed.push(String(line)) };
}

/** Run the tool under test with every seam injected. */
async function runTool(mod, { drift, over = {}, run = {} } = {}) {
  const h = harness(over, run.stateDir);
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
  writeRecord(TREE);
  const h1 = await runTool(mod, { drift: driftStub(), run: { execute: true } });
  check('a clean verdict refuses the restart', h1.result.refused === true, JSON.stringify(h1.result.reason));
  check('a clean verdict runs no command', callsOf(h1.calls, 'cmd').length === 0, JSON.stringify(h1.calls));
  check('a clean verdict arms nothing', callsOf(h1.calls, 'api').length === 0, JSON.stringify(h1.calls));
  check('the refusal names the verdict clean', /clean/.test(h1.result.message || ''), h1.result.message);
  check('the verdict it refused for is the clean one',
    (h1.result.verdict || {}).state === CLEAN.state, JSON.stringify(h1.result.verdict));

  // ------------------------------------------------------------------- AC2
  say('\nAC2  a moved verdict refuses — a documentation commit is not staleness');
  writeRecord(OTHER);
  const h2 = await runTool(mod, { drift: driftStub(), run: { execute: true } });
  check('a moved verdict refuses the restart', h2.result.refused === true, JSON.stringify(h2.result.reason));
  check('a moved verdict runs no command', callsOf(h2.calls, 'cmd').length === 0, JSON.stringify(h2.calls));
  check('a moved verdict arms nothing', callsOf(h2.calls, 'api').length === 0, JSON.stringify(h2.calls));
  check('the refusal says a moved line is not staleness', /not staleness/.test(h2.result.message || ''), h2.result.message);
  check('the refusal names the verdict moved', /moved/.test(h2.result.message || ''), h2.result.message);
  check('the verdict it refused for is the moved one',
    (h2.result.verdict || {}).state === MOVED.state, JSON.stringify(h2.result.verdict));

  // ------------------------------------------------------------------- AC3
  say('\nAC3  an unknown verdict refuses, and says the boot record must be read');
  clearRecord();
  const h3 = await runTool(mod, { drift: driftStub(), run: { execute: true } });
  check('an unknown verdict refuses the restart', h3.result.refused === true, JSON.stringify(h3.result.reason));
  check('an unknown verdict runs no command', callsOf(h3.calls, 'cmd').length === 0, JSON.stringify(h3.calls));
  check('an unknown verdict arms nothing', callsOf(h3.calls, 'api').length === 0, JSON.stringify(h3.calls));
  check('the refusal names the verdict unknown', /unknown/.test(h3.result.message || ''), h3.result.message);
  check('the refusal says the boot record must be read',
    /boot record/.test(h3.result.message || '') && /service\.json/.test(h3.result.message || ''), h3.result.message);
  check('the verdict it refused for is the unknown one',
    (h3.result.verdict || {}).state === UNKNOWN.state, JSON.stringify(h3.result.verdict));

  // ------------------------------------------------------------------- AC4
  say('\nAC4  the dry run prints the plan and runs no command');
  writeRecord(SERVING);
  const h4 = await runTool(mod, { drift: driftStub() });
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
  writeRecord(SERVING);
  const h5 = await runTool(mod, { drift: driftStub(), run: { execute: true } });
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
  writeRecord(SERVING);
  const h6 = await runTool(mod, {
    drift: driftStub(),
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
  writeRecord(SERVING);
  const h7 = await runTool(mod, {
    drift: driftStub(),
    run: { execute: true },
    over: {
      // The new process boots, but its record names a commit that is not the
      // tree's: the proof has not arrived.
      runCommand: async (argv) => {
        if (argv[0] === 'systemd-run') {
          writeRecord(OTHER);
          return { ok: true, status: 0, out: '', err: '' };
        }
        return { ok: true, status: 0, out: 'active', err: '' };
      },
    },
  });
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
  writeRecord(SERVING);
  const h10 = await runTool(mod, {
    drift: driftStub({ uncommitted: ['server.js'] }),
    run: { execute: true },
  });
  check('uncommitted serving code refuses the restart', h10.result.refused === true, JSON.stringify(h10.result.reason));
  check('uncommitted serving code runs no command', callsOf(h10.calls, 'cmd').length === 0, JSON.stringify(h10.calls));
  check('the refusal says to commit before restarting', /commit before restarting/.test(h10.result.message || ''), h10.result.message);

  // A file the office has never committed is uncommitted serving code too: the
  // tree holds a module the process would load, and the office's rule is to
  // commit before restarting.
  const h10b = await runTool(mod, {
    drift: driftStub({ uncommitted: ['newmodule.js'] }),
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

  writeRecord(SERVING);
  const h12 = await runTool(mod, {
    drift: driftStub(),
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
  const h12b = await runTool(mod, { drift: driftStub(), run: { stateDir: undefined, verdict: STALE } });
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
  const h12c = await runTool(mod, { drift: driftStub(), run: { stateDir: 'relative/state' } });
  check('a relative state directory refuses', h12c.result.refused === true, JSON.stringify(h12c.result.reason));
  check('the refusal names the state directory',
    /state directory/.test(h12c.result.message || ''), h12c.result.message);
  check('a refused state directory runs no command',
    callsOf(h12c.calls, 'cmd').length === 0, JSON.stringify(h12c.calls));
  check('a refused state directory arms nothing',
    callsOf(h12c.calls, 'api').length === 0, JSON.stringify(h12c.calls));
  const h12d = await runTool(mod, {
    drift: driftStub(),
    run: { stateDir: path.join(WORK, 'no-such-directory') },
  });
  check('a state directory that does not exist refuses',
    h12d.result.refused === true, JSON.stringify(h12d.result.reason));
  check('the refusal for a missing directory names the boot record',
    /service\.json/.test(h12d.result.message || ''), h12d.result.message);

  // ------------------------------------------------------------------ AC13
  say('\nAC13  the operator\'s names are checked, and two of them are refused');
  const h13 = await runTool(mod, { drift: driftStub(), run: { apiBase: 'http://elsewhere.example:9012' } });
  check('an api base that is not this host refuses', h13.result.refused === true, JSON.stringify(h13.result.reason));
  check('the refusal names the loopback rule',
    /loopback/.test(h13.result.message || ''), h13.result.message);
  check('a refused api base calls no api, so the credential travels nowhere',
    callsOf(h13.calls, 'api').length === 0, JSON.stringify(h13.calls));
  check('a refused api base runs no command', callsOf(h13.calls, 'cmd').length === 0, JSON.stringify(h13.calls));

  // A base that hides the host in the userinfo part names another host.
  const h13b = await runTool(mod, { drift: driftStub(), run: { apiBase: 'http://127.0.0.1@elsewhere.example:9012' } });
  check('an api base that hides the host in the userinfo refuses',
    h13b.result.refused === true, JSON.stringify(h13b.result.reason));

  const h13c = await runTool(mod, { drift: driftStub(), run: { serviceName: 'nginx.service' } });
  check('a service that is not an office instance refuses', h13c.result.refused === true, JSON.stringify(h13c.result.reason));
  check('the refusal names the office instance units',
    /virtual-office/.test(h13c.result.message || ''), h13c.result.message);
  check('a refused service runs no command', callsOf(h13c.calls, 'cmd').length === 0, JSON.stringify(h13c.calls));

  // The credential goes to the base that was named, and nowhere else.
  const seen = [];
  const realFetch = global.fetch;
  global.fetch = async (url, init) => {
    seen.push({ url: String(url), headers: (init && init.headers) || {} });
    return { status: 200, json: async () => ({ ok: true }) };
  };
  try {
    await mod.makeApi({ apiBase: 'http://127.0.0.1:39743', controlToken: 'dso.test-secret' })('POST', '/api/autonomy/stop', undefined);
  } finally {
    global.fetch = realFetch;
  }
  check('the credential is sent to the base that was named',
    seen.length === 1 && seen[0].url === 'http://127.0.0.1:39743/api/autonomy/stop', JSON.stringify(seen));
  check('the credential travels in the agency token header',
    seen.length === 1 && seen[0].headers['X-Agency-Token'] === 'dso.test-secret', JSON.stringify(seen));

  // Two instances on one host must not share the transient unit.
  const h13d = await runTool(mod, { drift: driftStub(), run: { serviceName: 'virtual-office-stocks.service' } });
  check('the transient unit follows the service that was named',
    (h13d.result.plan || {}).unit === 'virtual-office-stocks-restart.service', JSON.stringify(h13d.result.plan));

  // ------------------------------------------------------------------ AC14
  say('\nAC14  the verdict after the restart is checked, not only printed');
  writeRecord(SERVING);
  const h14 = await runTool(mod, {
    drift: driftStub({ changedSince: () => ['server.js'] }),
    run: { execute: true },
  });
  check('a restart that leaves the verdict stale is not reported as complete',
    h14.result.ok === false && h14.result.reason === 'still_stale', JSON.stringify(h14.result.reason));
  check('the failure names the verdict', /STALE/.test(h14.result.verdictLine || ''), h14.result.verdictLine);
  check('the switch was removed after the new process was proven',
    h14.result.disarmed === true, JSON.stringify(h14.result));
  check('the report does not claim the office is serving the tree\'s code',
    !/serving the tree's code again/.test(h14.result.message || ''), h14.result.message);

  // ------------------------------------------------------------------ AC15
  say('\nAC15  the verdict is read from the book of the instance that was named');
  writeRecord(SERVING, STATE);
  writeRecord(TREE, STATE_B);
  const h15a = await runTool(mod, { drift: driftStub(), run: { stateDir: STATE } });
  check('the instance whose record names the serving commit is stale',
    h15a.result.refused === false && (h15a.result.verdict || {}).state === 'stale',
    JSON.stringify(h15a.result.verdict));
  const h15b = await runTool(mod, { drift: driftStub(), run: { stateDir: STATE_B } });
  check('the instance whose record names the tree\'s commit is clean and refuses',
    h15b.result.refused === true && /clean/.test(h15b.result.message || ''), h15b.result.message);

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
