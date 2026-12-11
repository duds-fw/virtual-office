'use strict';
/**
 * office_checks_test.js — the office's check inventory accounts for everything.
 *
 * The defect this guards: the office ran one check of itself per tick and
 * nothing said so. Two harnesses sat red for a day while the office reported
 * itself healthy, because a check the office never runs is not a check.
 *
 * What is checked here:
 *   1. every file under tools/ is either swept by the office or excluded with
 *      a reason — there is no third state, so a harness that is added and not
 *      declared is found here
 *   2. no file is swept and excluded at the same time
 *   3. every swept file and every excluded file exists
 *   4. every exclusion states a reason
 *   5. the inventory is not empty: an inventory that lost its entries would
 *      satisfy "everything is accounted for" and verify nothing
 *   6. a harness that did not answer is a red check, never an unrun one, and a
 *      red check is named in the report
 *   7. the server starts the sweep and reports its verdict, so the inventory
 *      is wired into the office and not merely declared
 *   8. the coverage rule is not vacuous: with one entry removed from the
 *      inventory, the rule reports the file as unaccounted
 *   9. a sweep never starts a sweep: the office may sweep its own checks, a
 *      copy with a state directory of its own may not, and an office started
 *      under a sweep may not
 *   10. the red path is proved against real harnesses: five scratch harnesses
 *       in a scratch tools directory are run through the real runner, so a
 *       real failure is read as red, and a red row names how the check failed
 *
 * The harnesses run here are scratch ones, in a scratch tools directory the
 * office does not sweep: the office's own harnesses are the sweep's job, and
 * this file is one of the harnesses the sweep runs.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const officeChecks = require('../office-checks');
// The state directory a harness may destroy has one owner: test-state.js.
const testState = require('./test-state');

const ROOT = path.join(__dirname, '..');

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

console.log('--- the inventory accounts for every file under tools/ ---');
{
  const cov = officeChecks.coverage();
  check('every file under tools/ is swept or excluded',
    cov.neither.length === 0,
    cov.neither.join(', '));
  check('no file is swept and excluded at the same time',
    cov.both.length === 0,
    cov.both.join(', '));
  check('every swept file exists',
    cov.unknownSwept.length === 0,
    cov.unknownSwept.join(', '));
  check('every excluded file exists',
    cov.unknownExcluded.length === 0,
    cov.unknownExcluded.join(', '));
  check('every exclusion states a reason',
    cov.reasonless.length === 0,
    cov.reasonless.join(', '));
  check('the inventory sweeps the office\'s checks, not a handful',
    officeChecks.INVENTORY.length >= 40,
    String(officeChecks.INVENTORY.length));
  check('every swept file names what it guards',
    officeChecks.INVENTORY.every((e) => e.guards && e.guards.trim()),
    officeChecks.INVENTORY.filter((e) => !e.guards || !e.guards.trim()).map((e) => e.file).join(', '));
}

console.log('--- a check that did not run is a red check ---');
(async () => {
  const silent = async (entry) => ({
    check: entry.file, guards: entry.guards, passed: null, failed: null, status: 'red', ms: 1,
  });
  const report = await officeChecks.sweep(silent);
  check('a harness that did not answer is counted as failed',
    report.failed === officeChecks.INVENTORY.length,
    `failed=${report.failed} of ${officeChecks.INVENTORY.length}`);
  check('a red check is named in the report',
    officeChecks.redLine(report).includes(report.red[0].check),
    String(officeChecks.redLine(report)).slice(0, 120));
  check('the report gives a verdict no other way than green or red',
    report.rows.every((r) => r.status === 'green' || r.status === 'red'),
    report.rows.filter((r) => r.status !== 'green' && r.status !== 'red').map((r) => r.check).join(', '));
  check('a green sweep has no red row to report',
    officeChecks.redLine({ red: [] }) === null,
    String(officeChecks.redLine({ red: [] })));

  console.log('--- the red path is proved against a real harness ---');
  {
    // A stubbed runner proves nothing about how the office reads a REAL
    // failure, and a real failure read as green is the defect this module
    // exists to close. So the real module runs real subprocesses, in a
    // scratch tools directory the office does not sweep.
    const scratch = path.join(os.tmpdir(), 'office-checks-e2e-' + process.pid);
    const scratchTools = path.join(scratch, 'tools');
    const files = [
      'e2e_fail_exit.js',
      'e2e_fail_count.js',
      'e2e_silent.js',
      'e2e_green_count.js',
      'e2e_green_plain.js',
    ];
    fs.mkdirSync(scratchTools, { recursive: true });
    const write = (name, body) => fs.writeFileSync(path.join(scratchTools, name), body);
    write('e2e_fail_exit.js', 'console.log("FAIL  the check that must pass did not");\nprocess.exit(1);\n');
    write('e2e_fail_count.js', 'console.log("3 passed, 1 failed");\n');
    write('e2e_silent.js', '');
    write('e2e_green_count.js', 'console.log("4 passed, 0 failed");\n');
    write('e2e_green_plain.js', 'console.log("e2e tests pass");\n');

    // The child reads the SCRATCH tools directory: office-checks.js derives
    // it from OFFICE_ROOT, and office-paths.js takes OFFICE_ROOT from
    // AGENCY_ROOT. The sweep mark stops the child from ever sweeping, and the
    // scratch state directory keeps it away from the live office's book.
    const script = [
      "const c = require('./office-checks');",
      '(async () => {',
      `  const files = ${JSON.stringify(files)};`,
      '  const rows = [];',
      "  for (const f of files) rows.push(await c.runOne({ file: f, guards: 'a scratch harness' }));",
      "  console.log('ROWS' + JSON.stringify(rows));",
      '})();',
    ].join('\n');

    let rows = null;
    let spawnError = '';
    try {
      const out = execFileSync(process.execPath, ['-e', script], {
        cwd: ROOT,
        env: {
          ...process.env,
          AGENCY_ROOT: scratch,
          AGENCY_STATE_DIR: path.join(scratch, 'state'),
          AGENCY_CHECK_SWEEP: '1',
        },
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe'],
      });
      const line = out.split('\n').find((l) => l.startsWith('ROWS'));
      if (!line) throw new Error('the child printed no ROWS line');
      rows = JSON.parse(line.slice('ROWS'.length));
    } catch (e) {
      spawnError = String((e && e.message) || e).slice(0, 200);
    }

    if (rows === null) {
      check('the red path is proved against a real harness', false,
        `the child could not be run: ${spawnError}`);
    } else {
      const row = (name) => rows.find((r) => r.check === name) || null;
      const shown = (r) => (r ? JSON.stringify({ status: r.status, code: r.code, passed: r.passed, failed: r.failed }) : 'no row');
      const failExit = row('e2e_fail_exit.js');
      const failCount = row('e2e_fail_count.js');
      const silent = row('e2e_silent.js');
      const greenCount = row('e2e_green_count.js');
      const greenPlain = row('e2e_green_plain.js');

      check('a harness that exits non-zero is red',
        Boolean(failExit) && failExit.status === 'red',
        shown(failExit));
      check('a harness that reports a failure is red',
        Boolean(failCount) && failCount.status === 'red',
        shown(failCount));
      check('the failing count is carried in the row',
        Boolean(failCount) && failCount.passed === 3 && failCount.failed === 1,
        shown(failCount));
      check('a harness that prints nothing is red',
        Boolean(silent) && silent.status === 'red',
        shown(silent));
      check('a red harness is named with its exit code',
        Boolean(failExit) && officeChecks.redLine({ red: [failExit] }).includes('exited 1'),
        String(failExit && officeChecks.redLine({ red: [failExit] })));
      check('a red harness that reports counts is named with them',
        Boolean(failCount) && officeChecks.redLine({ red: [failCount] }).includes('3 passed, 1 failed'),
        String(failCount && officeChecks.redLine({ red: [failCount] })));
      check('a harness that passes is green',
        Boolean(greenCount) && greenCount.status === 'green',
        shown(greenCount));
      check('a harness that passes in its own words is green',
        Boolean(greenPlain) && greenPlain.status === 'green',
        shown(greenPlain));
    }

    // The scratch tree goes away whether the checks passed or not.
    fs.rmSync(scratch, { recursive: true, force: true });
  }

  console.log('--- the office tells the owner how it is ---');
  {
    const green = officeChecks.healthLine({ phase: 'swept', checks: 46, passed: 1440, failed: 0, red: [], at: Date.now(), ms: 1000 });
    check('a green sweep says so', /^✓/.test(green) && /1440 passed/.test(green), green);
    const red = officeChecks.healthLine({ phase: 'swept', checks: 46, passed: 1439, failed: 1, red: [{ check: 'capacity_poll_test.js', passed: 9, failed: 1, code: 1 }], at: Date.now(), ms: 1000 });
    check('a red sweep names the check that is red', /^⛔/.test(red) && /capacity_poll_test\.js/.test(red), red);
    const notRun = officeChecks.healthLine({ phase: 'not run' });
    check('a sweep that has not run is never reported as green', /^⚠/.test(notRun) && !/✓/.test(notRun), notRun);
    const sweeping = officeChecks.healthLine({ phase: 'sweeping', startedAt: Date.now(), checks: 46 });
    check('a sweep in flight is not a verdict yet', /^⚠/.test(sweeping) && !/✓/.test(sweeping), sweeping);
  }

  console.log('--- the server runs the sweep and reports it ---');
  {
    const serverSrc = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
    check('the server loads the check inventory',
      /require\('\.\/office-checks'\)/.test(serverSrc),
      'server.js does not require ./office-checks');
    check('the server starts the sweep',
      /officeChecks\.startCheckSweeper\(/.test(serverSrc),
      'server.js never starts the sweep');
    check('the server reports the sweep verdict in the tick state block',
      /office_checks\s*=/.test(serverSrc),
      'the state block does not carry office_checks');
  }

  console.log('--- a sweep never starts a sweep ---');
  {
    // The mark is what makes the guard structural: an office that a harness
    // started never starts a sweep of its own, whatever state directory it
    // was given. On 2026-12-03 the office's own sweep did exactly that and
    // ran nine harnesses at once until the unit's timeout killed it.
    const ask = (overrides) => {
      const env = { ...process.env, ...overrides };
      if (!('AGENCY_STATE_DIR' in overrides)) delete env.AGENCY_STATE_DIR;
      // This file is one of the harnesses the sweep runs, so it carries the
      // sweep's own mark. The question is asked of a process that does not.
      if (!(officeChecks.SWEEP_MARK in overrides)) delete env[officeChecks.SWEEP_MARK];
      const out = execFileSync(process.execPath,
        ['-e', "console.log(require('./office-checks').maySweep())"],
        { cwd: ROOT, env, encoding: 'utf8' });
      return out.trim();
    };
    check('the office may sweep its own checks',
      ask({}) === 'true',
      ask({}));
    check('a copy with a state directory of its own may not sweep',
      ask({ AGENCY_STATE_DIR: '/tmp/office-checks-test-scratch' }) === 'false',
      ask({ AGENCY_STATE_DIR: '/tmp/office-checks-test-scratch' }));
    check('an office started under a sweep may not sweep',
      ask({ [officeChecks.SWEEP_MARK]: '1' }) === 'false',
      ask({ [officeChecks.SWEEP_MARK]: '1' }));
  }

  console.log('--- two sweeps never run at once ---');
  {
    // The defect this guards: two sweeps at once share the harnesses' scratch
    // directories, so the second one reports reds that are not defects, and
    // the office goes and fixes a harness that was never broken.
    //
    // The lock lives in the state directory, so the child runs with a scratch
    // state directory of its own and never touches the live office's lock.
    const scratch = path.join(os.tmpdir(), 'office-checks-lock-' + process.pid);
    const { env } = testState.isolatedStateEnv(
      path.join(scratch, 'state'), process.env, { copyLiveState: false });

    const script = [
      "const fs = require('fs');",
      "const path = require('path');",
      "const { spawn, spawnSync } = require('child_process');",
      "const { STATE_DIR } = require('./office-paths');",
      "const c = require('./office-checks');",
      "const lock = path.join(STATE_DIR, 'check-sweep.lock');",
      'const fake = async () => ({ check: "fake", status: "green", passed: 1, failed: 0 });',
      '(async () => {',
      '  const out = {};',
      '  const holder = spawn(process.execPath, ["-e", "setTimeout(() => {}, 10000)"]);',
      '  fs.writeFileSync(lock, String(holder.pid));',
      '  const refused = await c.sweepPass(fake, () => false);',
      '  out.refused = refused.skipped === true;',
      "  out.holderKeptLock = fs.existsSync(lock) && fs.readFileSync(lock, 'utf8').trim() === String(holder.pid);",
      '  holder.kill();',
      "  const dead = spawnSync(process.execPath, ['-e', '0']).pid;",
      "  fs.writeFileSync(lock, String(dead));",
      '  const taken = await c.sweepPass(fake, () => false);',
      '  out.takenOver = taken.skipped === false;',
      '  out.released = !fs.existsSync(lock);',
      "  console.log('RESULT' + JSON.stringify(out));",
      '})();',
    ].join('\n');

    let out = null;
    let spawnError = '';
    try {
      const printed = execFileSync(process.execPath, ['-e', script], {
        cwd: ROOT,
        env,
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe'],
      });
      const line = printed.split('\n').find((l) => l.startsWith('RESULT'));
      if (!line) throw new Error('the child printed no RESULT line');
      out = JSON.parse(line.slice('RESULT'.length));
    } catch (e) {
      spawnError = String((e && e.message) || e).slice(0, 200);
    }
    fs.rmSync(scratch, { recursive: true, force: true });

    if (out === null) {
      check('the lock is proved against a real second sweep', false,
        `the child could not be run: ${spawnError}`);
    } else {
      check('a sweep that cannot take the lock does not run',
        out.refused === true, JSON.stringify(out));
      check('the lock belongs to the sweep that holds it',
        out.holderKeptLock === true, JSON.stringify(out));
      check('a lock left by a dead sweep is taken over',
        out.takenOver === true, JSON.stringify(out));
      check('the lock is given back when the sweep ends',
        out.released === true, JSON.stringify(out));
    }
  }

  console.log('--- a sweep that could not take the lock still re-arms ---');
  {
    // The defect this guards: a sweep that returned early instead of arming
    // its next timer stopped the office sweeping for the rest of the process's
    // life. The next pass is always armed, whether the pass ran or was
    // skipped.
    //
    // The timer is a seam, so the child answers the question without waiting
    // a cadence for it, and the lock is held in a scratch state directory of
    // its own, so the live office's own sweep is never disturbed.
    const scratch = path.join(os.tmpdir(), 'office-checks-rearm-' + process.pid);
    const { env } = testState.isolatedStateEnv(
      path.join(scratch, 'state'), process.env, { copyLiveState: false });

    const script = [
      "const fs = require('fs');",
      "const path = require('path');",
      "const { spawn } = require('child_process');",
      "const { STATE_DIR } = require('./office-paths');",
      "const c = require('./office-checks');",
      '(async () => {',
      "  const lock = path.join(STATE_DIR, 'check-sweep.lock');",
      '  const holder = spawn(process.execPath, ["-e", "setTimeout(() => {}, 10000)"]);',
      '  fs.writeFileSync(lock, String(holder.pid));',
      '  const timers = [];',
      '  const fake = async () => ({ check: "fake", status: "green", passed: 1, failed: 0 });',
      '  const tick = c.makeSweepTick((fn, ms) => { timers.push(ms); }, fake, () => false);',
      '  await tick();',
      '  holder.kill();',
      "  fs.rmSync(lock, { force: true });",
      '  await tick();',
      "  console.log('TIMERS' + JSON.stringify(timers));",
      '})();',
    ].join('\n');

    let timers = null;
    let spawnError = '';
    try {
      const printed = execFileSync(process.execPath, ['-e', script], {
        cwd: ROOT, env, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'],
      });
      const line = printed.split('\n').find((l) => l.startsWith('TIMERS'));
      if (!line) throw new Error('the child printed no TIMERS line');
      timers = JSON.parse(line.slice('TIMERS'.length));
    } catch (e) {
      spawnError = String((e && e.message) || e).slice(0, 200);
    }
    fs.rmSync(scratch, { recursive: true, force: true });

    if (timers === null) {
      check('the sweeper re-arms after a pass it could not run', false,
        `the child could not be run: ${spawnError}`);
    } else {
      check('the sweeper re-arms after a pass it could not run',
        timers.length >= 1, `timers=${JSON.stringify(timers)}`);
      check('a pass that was skipped arms the next one shortly, not a whole cadence later',
        timers[0] === officeChecks.RETRY_AFTER_STOP_MS,
        `timers=${JSON.stringify(timers)}`);
      check('a pass that ran arms the next one a whole cadence later',
        timers[1] === officeChecks.SWEEP_INTERVAL_MS,
        `timers=${JSON.stringify(timers)}`);
    }
  }

  console.log('--- the coverage rule is not vacuous ---');
  {
    const saved = officeChecks.INVENTORY.splice(0, 1);
    const cov = officeChecks.coverage();
    check('an inventory that lost an entry reports the file as unaccounted',
      cov.neither.includes(saved[0].file),
      `neither=${cov.neither.join(', ')}`);
    officeChecks.INVENTORY.push(saved[0]);
    const restored = officeChecks.coverage();
    check('the inventory is whole again',
      restored.neither.length === 0,
      restored.neither.join(', '));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail === 0 ? 0 : 1);
})();
