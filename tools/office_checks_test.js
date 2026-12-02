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
 *
 * Nothing here runs a harness: the sweep itself is the office's job, and this
 * file is one of the harnesses the sweep runs.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const officeChecks = require('../office-checks');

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
