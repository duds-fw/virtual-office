'use strict';
/**
 * ui_shift_gate_check.js — prove the Harbor Shift objective gate.
 *
 * The console may only offer an objective the board makes reachable. This
 * check drives the live page and asks the console for its own pool of
 * objectives:
 *
 *   A  the live board: the pool holds what the office can actually move
 *   B  a board that supports every objective: the gated ones appear
 *   C  a board that cannot support them: they do not
 *   D  consecutive shifts draw different objectives
 *
 * The synthetic boards never touch the office's state: they are handed to the
 * console's own template function inside the page and dropped again.
 *
 *   node tools/ui_shift_gate_check.js
 */
const ui = require('./ui_browser.js');

const BASE = process.env.AGENCY_UI_URL || 'http://127.0.0.1:9013';

/** A board that supports every objective the console knows. */
const RICH_BOARD = {
  gates: { Execution: { id: 'risk_approval', label: 'Risk approval' } },
  metrics: { currentSprint: { id: 'sp1', name: 'Synthetic sprint', totalTasks: 10, doneTasks: 4 } },
  projects: [{ id: 'p1', phases: ['Research', 'Thesis', 'Validation'] }],
  tasks: [
    { id: 't_done', status: 'done', ownerId: 'a', phase: 'Research', projectId: 'p1' },
    { id: 't_rev', status: 'review', phase: 'Promotion', ownerId: 'a', gates: {}, deliverable: { summary: 'ready for a verdict' } },
    { id: 't_blk', status: 'blocked', ownerId: 'a', phase: 'Research', projectId: 'p1' },
    { id: 't_open', status: 'ready', ownerId: null, role: 'data_analyst', phase: 'Research', projectId: 'p1', estimateHours: 1 },
    { id: 't_own', status: 'ready', ownerId: 'b', role: 'data_analyst', phase: 'Research', projectId: 'p1', estimateHours: 1 },
  ],
  roster: [
    { id: 'a', matrixRole: 'data_analyst', subagent: 'debugger', phases: ['Research'], freeHours: 20, manager: false },
    { id: 'b', matrixRole: 'data_analyst', subagent: 'debugger', phases: ['Research'], freeHours: 20, manager: false },
    { id: 'c', matrixRole: 'risk_manager', subagent: 'researcher', phases: ['Monitoring'], freeHours: 20, manager: false },
  ],
  escalations: [{ id: 'e1', taskId: 't_blk', resolvedAt: null }],
};

/** A board that supports none of the gated objectives. */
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

(async () => {
  const token = ui.ownerToken();
  const browser = await ui.launchBrowser();
  const { page, consoleErrors } = await ui.openConsole(browser, {
    baseUrl: BASE,
    viewport: ui.DEFAULT_VIEWPORT,
    token,
  });
  const out = { steps: [] };
  const expect = (label, ok, detail) => out.steps.push([label, ok, detail || '']);
  try {
    await page.waitForFunction(() => window.shiftSnapshot && window.shiftSnapshot().objectives.length >= 3, { timeout: 30000 });

    // A: the pool the live board allows.
    const live = await page.evaluate(() => ({
      ids: window.shiftProbe(undefined, 0).templates,
      objectives: (window.shiftSnapshot().objectives || []).map((o) => o.id),
    }));
    expect('the live board offers the work it can move',
      live.ids.includes('delivery') && live.ids.includes('commission'),
      live.ids.join(', '));
    expect('the shift in play is drawn from that pool',
      live.objectives.length >= 3 && live.objectives.every((id) => live.ids.includes(id)),
      live.objectives.join(', '));

    // B: a board that supports every objective.
    const rich = await page.evaluate((board) => window.shiftProbe(board, 0).templates, RICH_BOARD);
    for (const id of ['accept', 'review', 'changes', 'escalation', 'floor', 'dispatch', 'delivery', 'commission', 'sprint', 'queue']) {
      expect('a supporting board offers "' + id + '"', rich.includes(id), rich.join(', '));
    }

    // C: the same board without the conditions that support them.
    const poor = await page.evaluate((board) => window.shiftProbe(board, 0).templates, POOR_BOARD);
    for (const id of ['accept', 'review', 'escalation', 'floor', 'dispatch', 'queue']) {
      expect('a board that cannot support "' + id + '" withholds it', !poor.includes(id), poor.join(', '));
    }
    expect('a board that can still move work keeps its objectives',
      poor.includes('delivery') && poor.includes('commission') && poor.includes('sprint'),
      poor.join(', '));

    // The lane that the gate holds up can still be sent back for another pass.
    const gated = await page.evaluate((board) => window.shiftProbe(board, 0).templates, GATED_BOARD);
    expect('work held by a gate can still be sent back', gated.includes('changes') && !gated.includes('accept') && !gated.includes('review'),
      gated.join(', '));

    // D: consecutive shifts draw different objectives.
    const rounds = await page.evaluate((board) => window.shiftProbe(board, 4).rounds, RICH_BOARD);
    const same = rounds.some((r, i) => i > 0 && r.join() === rounds[i - 1].join());
    expect('consecutive shifts draw different objectives', !same && rounds.every((r) => r.length === 3),
      rounds.map((r) => r.join('+')).join(' | '));
    expect('every drawn objective is in the reachable pool',
      rounds.every((r) => r.every((id) => rich.includes(id))),
      rounds.map((r) => r.join('+')).join(' | '));

    out.consoleErrors = consoleErrors.filter((e) => !/409 \(Conflict\)/.test(e));
    out.ok = out.steps.every((s) => s[1]) && out.consoleErrors.length === 0;
  } finally {
    await page.context().close().catch(() => {});
    await browser.close().catch(() => {});
  }
  for (const [label, ok, detail] of out.steps) {
    process.stdout.write(`  ${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? '  — ' + detail : ''}\n`);
  }
  process.stdout.write(out.ok ? '\nobjective gate verified\n' : '\nobjective gate FAILED\n');
  process.exit(out.ok ? 0 : 1);
})().catch((e) => {
  process.stderr.write(String((e && e.stack) || e) + '\n');
  process.exit(1);
});
