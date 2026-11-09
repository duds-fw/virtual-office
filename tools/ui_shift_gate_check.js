'use strict';
/**
 * ui_shift_gate_check.js — prove the objective gate of the shift layer.
 *
 * The console may only offer an objective the board makes reachable. This
 * check drives the live console — FOUNDRY, on http://127.0.0.1:9012 by
 * default — and asks it for its own pool of objectives:
 *
 *   A  the live board: the pool holds what the office can actually move
 *   B  a board that supports every objective: the gated ones appear
 *   C  a board that cannot support them: they do not
 *   D  consecutive shifts draw different objectives
 *
 * The layer ships off, so the check installs it the way a person does —
 * through the console's own Settings toggle — and only then asks anything
 * of it. The synthetic boards never touch the office's state: they are handed
 * to the console's own probe and dropped again, and the check proves that by
 * measuring the live pool again afterwards.
 *
 *   node tools/ui_shift_gate_check.js
 *   AGENCY_UI_URL=http://127.0.0.1:9012 node tools/ui_shift_gate_check.js
 */
const ui = require('./ui_browser.js');

const BASE = process.env.AGENCY_UI_URL || 'http://127.0.0.1:9012';

/** A board that supports every objective the console knows. */
const RICH_BOARD = {
  gates: { Execution: { id: 'risk_approval', label: 'Risk approval' } },
  metrics: { currentSprint: { id: 'sp1', name: 'Synthetic sprint', totalTasks: 10, doneTasks: 4 } },
  projects: [{ id: 'p1', phases: ['Research', 'Thesis', 'Validation'] }],
  tasks: [
    { id: 't_done', status: 'done', ownerId: 'a', phase: 'Research', projectId: 'p1' },
    // in review, in a phase with no gate and with a deliverable: clearable
    { id: 't_rev', status: 'review', phase: 'Promotion', ownerId: 'a', gates: {}, deliverable: { summary: 'ready for a verdict' } },
    // blocked, and an open escalation over it: the escalation can be closed
    { id: 't_blk', status: 'blocked', ownerId: 'a', phase: 'Research', projectId: 'p1' },
    // open work with nobody on it: the floor can be staffed
    { id: 't_open', status: 'ready', ownerId: null, role: 'data_analyst', phase: 'Research', projectId: 'p1', estimateHours: 1 },
    // open work on a desk that another desk can take: dispatchable
    { id: 't_own', status: 'ready', ownerId: 'b', role: 'data_analyst', phase: 'Research', projectId: 'p1', estimateHours: 1 },
  ],
  roster: [
    { id: 'a', matrixRole: 'data_analyst', subagent: 'debugger', phases: ['Research'], freeHours: 20, manager: false },
    { id: 'b', matrixRole: 'data_analyst', subagent: 'debugger', phases: ['Research'], freeHours: 20, manager: false },
    { id: 'c', matrixRole: 'risk_manager', subagent: 'researcher', phases: ['Monitoring'], freeHours: 20, manager: false },
  ],
  escalations: [{ id: 'e1', taskId: 't_blk', resolvedAt: null }],
};

/**
 * A board that supports none of the gated objectives.
 *
 * The work in review sits behind a phase gate that is not approved, the
 * open escalation is over work that is not blocked (the engine would refuse
 * to close it), and there is no open work at all: nothing to staff, nothing
 * to dispatch, nothing in the ready queue.
 */
const POOR_BOARD = {
  gates: { Execution: { id: 'risk_approval', label: 'Risk approval' } },
  metrics: { currentSprint: { id: 'sp1', name: 'Synthetic sprint', totalTasks: 10, doneTasks: 4 } },
  projects: [{ id: 'p1', phases: ['Research', 'Thesis'] }],
  tasks: [
    { id: 't_done', status: 'done', ownerId: 'a', phase: 'Research', projectId: 'p1' },
    // waiting in review, but the phase gate is not approved
    { id: 't_rev', status: 'review', phase: 'Execution', ownerId: 'a', gates: {}, deliverable: { summary: 'blocked by the gate' } },
    // an escalation over work that is not blocked: the engine refuses it
    { id: 't_run', status: 'in_progress', ownerId: 'a', phase: 'Research', projectId: 'p1' },
  ],
  roster: [{ id: 'a', matrixRole: 'data_analyst', subagent: 'debugger', phases: ['Research'], freeHours: 20, manager: false }],
  escalations: [{ id: 'e1', taskId: 't_run', resolvedAt: null }],
};

/** A board with work in review that the gate holds up: it can be sent back. */
const GATED_BOARD = {
  gates: { Promotion: { id: 'compliance_signoff', label: 'Compliance sign-off' } },
  metrics: { currentSprint: { id: 'sp1', name: 'Synthetic sprint', totalTasks: 10, doneTasks: 4 } },
  projects: [{ id: 'p1', phases: ['Research', 'Thesis'] }],
  tasks: [
    { id: 't_done', status: 'done', ownerId: 'a', phase: 'Research', projectId: 'p1' },
    { id: 't_rev', status: 'review', phase: 'Promotion', ownerId: 'a', gates: {}, deliverable: { summary: 'waiting on the gate' } },
  ],
  roster: [{ id: 'a', matrixRole: 'data_analyst', subagent: 'debugger', phases: ['Research'], freeHours: 20, manager: false }],
  escalations: [],
};

/** Every objective the console knows, and the ones the gate may withhold. */
const ALL_OBJECTIVES = ['accept', 'review', 'changes', 'escalation', 'floor', 'dispatch', 'delivery', 'commission', 'sprint', 'queue'];
const GATED_OBJECTIVES = ['accept', 'review', 'escalation', 'floor', 'dispatch', 'queue'];

/** The objectives the console would draw from the board it is holding. */
async function livePool(page) {
  return page.evaluate(() => window.shiftProbe(undefined, 0).templates);
}

/** The objectives a synthetic board would draw from. */
async function poolOf(page, board) {
  return page.evaluate((b) => window.shiftProbe(b, 0).templates, board);
}

/**
 * Install the shift layer the way a person does.
 *
 * The layer is off by default, so the check waits for the console to be live,
 * opens the console's own Settings screen and flips the console's own
 * toggle. Nothing is injected: the layer that answers is the layer that
 * ships.
 *
 * The profile the layer keeps in this browser is cleared with the console's
 * own reset button, so the check never inherits an xp total, a shift log or
 * a journal baseline from an earlier run.
 */
async function installShiftLayer(page) {
  await page.waitForFunction(() => window.officeStatus && window.officeStatus().live, null, { timeout: 20000 });
  // A stale profile from an earlier run would carry a journal baseline and a
  // shift drawn from a board that is long gone.
  await page.evaluate(() => { try { localStorage.removeItem('harbor.shift.v1'); } catch (e) { /* storage refused */ } });
  await page.evaluate(() => { location.hash = '#/settings'; });
  await page.waitForSelector('#fdContent [data-toggle="shift"]', { timeout: 20000 });
  // The layer is only there once it is installed: if a previous run left it
  // on, the toggle must not be touched, and if the toggle is off the layer is
  // not there yet and the toggle must be flipped.
  const installed = () => page.evaluate(() => typeof window.shiftSnapshot === 'function');
  for (let i = 0; i < 3 && !(await installed()); i++) {
    await page.click('#fdContent [data-toggle="shift"]');
    await page.waitForTimeout(1500);
  }
  await page.waitForFunction(() => typeof window.shiftSnapshot === 'function', null, { timeout: 30000 });
  await page.waitForFunction(
    () => typeof window.shiftSnapshot === 'function' && window.shiftSnapshot().objectives.length >= 3,
    null, { timeout: 30000 }
  );
  // A clean profile, through the console's own button: no xp, no log, and no
  // journal baseline carried over from a previous run.
  await page.evaluate(() => { const b = document.getElementById('deckReset'); if (b) b.click(); });
  await page.waitForFunction(
    () => typeof window.shiftSnapshot === 'function' && window.shiftSnapshot().objectives.length >= 3,
    null, { timeout: 30000 }
  );
}

/**
 * Draw a fresh shift from the board as it is right now.
 *
 * The shift in play was drawn when the layer was installed; the office moves
 * on, so the pool its objectives came from may no longer be the pool. The
 * deck's own "End shift" / "Next shift" button redraws the shift from the
 * board as it stands, which is what makes the pool and the shift in play
 * comparable.
 */
async function redrawLiveShift(page) {
  return page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const number = (t) => { const m = /^Shift (\d+) started/.exec(t || ''); return m ? Number(m[1]) : 0; };
    window.shiftToggleDeck(true);
    await sleep(400);
    let highest = 0;
    for (const t of (window.shiftSnapshot().log || [])) highest = Math.max(highest, number(t));
    for (let i = 0; i < 4; i++) {
      const btn = document.querySelector('#deck-shift-btn');
      if (!btn) break;
      btn.click();
      await sleep(600);
      const started = (window.shiftSnapshot().log || []).some((t) => number(t) > highest);
      if (started) break;
    }
    window.shiftToggleDeck(false);
    return (window.shiftSnapshot().log || []).slice(0, 3).join(' | ');
  });
}

(async () => {
  const token = ui.ownerToken();
  const browser = await ui.launchBrowser();
  const { page, consoleErrors } = await ui.openConsole(browser, {
    baseUrl: BASE,
    viewport: ui.DEFAULT_VIEWPORT,
    token,
  });
  const out = { steps: [] };
  const expect = (label, ok, detail) => out.steps.push([label, !!ok, detail || '']);
  // A phase that throws is a failed check, never a crash without a verdict.
  const phase = (label, fn) => Promise.resolve()
    .then(fn)
    .catch((e) => { expect(label, false, String((e && e.message) || e)); });

  /** The live pool, measured before and after the synthetic probes. */
  let poolBefore = [];

  try {
    await phase('the shift layer installs through the console\'s own toggle', async () => {
      await installShiftLayer(page);
      expect('the shift layer installs through the console\'s own toggle', true, BASE);
    });

    // A: the pool the live board allows, and the shift drawn from it.
    await phase('the live board is measured', async () => {
      const redrawn = await redrawLiveShift(page);
      poolBefore = await livePool(page);
      const live = await page.evaluate(() => ({
        objectives: (window.shiftSnapshot().objectives || []).map((o) => o.id),
      }));
      expect('the live board offers the work it can move',
        poolBefore.includes('delivery') && poolBefore.includes('commission'),
        poolBefore.join(', '));
      expect('the shift in play is drawn from that pool',
        live.objectives.length >= 3 && live.objectives.every((id) => poolBefore.includes(id)),
        live.objectives.join(', ') + ' — ' + redrawn);
    });

    // B: a board that supports every objective.
    await phase('a supporting board is measured', async () => {
      const rich = await poolOf(page, RICH_BOARD);
      for (const id of ALL_OBJECTIVES) {
        expect('a supporting board offers "' + id + '"', rich.includes(id), rich.join(', '));
      }
    });

    // C: the same board without the conditions that support them.
    await phase('a board that cannot support them is measured', async () => {
      const poor = await poolOf(page, POOR_BOARD);
      for (const id of GATED_OBJECTIVES) {
        expect('a board that cannot support "' + id + '" withholds it', !poor.includes(id), poor.join(', '));
      }
      expect('a board that can still move work keeps its objectives',
        poor.includes('delivery') && poor.includes('commission') && poor.includes('sprint'),
        poor.join(', '));
    });

    // The lane that the gate holds up can still be sent back for another pass.
    await phase('a gated lane is measured', async () => {
      const gated = await poolOf(page, GATED_BOARD);
      expect('work held by a gate can still be sent back',
        gated.includes('changes') && !gated.includes('accept') && !gated.includes('review'),
        gated.join(', '));
    });

    // D: consecutive shifts draw different objectives.
    await phase('consecutive shifts are drawn', async () => {
      const drawn = await page.evaluate((board) => window.shiftProbe(board, 4), RICH_BOARD);
      const rounds = drawn.rounds || [];
      const same = rounds.some((r, i) => i > 0 && r.join() === rounds[i - 1].join());
      expect('consecutive shifts draw different objectives', !same && rounds.every((r) => r.length === 3),
        rounds.map((r) => r.join('+')).join(' | '));
      expect('every drawn objective is in the reachable pool',
        rounds.every((r) => r.every((id) => drawn.templates.includes(id))),
        rounds.map((r) => r.join('+')).join(' | '));
    });

    // The synthetic boards were handed to the probe and dropped again: the
    // live board is still the live board.
    await phase('the synthetic boards leave the live board alone', async () => {
      const poolAfter = await livePool(page);
      expect('the synthetic boards leave the live board alone',
        poolAfter.join(', ') === poolBefore.join(', '),
        poolBefore.join(', ') + ' -> ' + poolAfter.join(', '));
    });

    // The refusals the check itself caused are not console errors.
    out.consoleErrors = consoleErrors.filter((e) => !/Failed to load resource.*status of 4\d\d/.test(e));
    out.ok = out.steps.every((s) => s[1]) && out.consoleErrors.length === 0;
  } finally {
    await page.context().close().catch(() => {});
    await browser.close().catch(() => {});
  }
  for (const [label, ok, detail] of out.steps) {
    process.stdout.write(`  ${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? '  — ' + detail : ''}\n`);
  }
  if (out.consoleErrors && out.consoleErrors.length) {
    process.stdout.write('  console errors:\n' + out.consoleErrors.map((e) => '    ' + e).join('\n') + '\n');
  }
  process.stdout.write(out.ok ? '\nobjective gate verified\n' : '\nobjective gate FAILED\n');
  process.exit(out.ok ? 0 : 1);
})().catch((e) => {
  process.stderr.write(String((e && e.stack) || e) + '\n');
  process.exit(1);
});
