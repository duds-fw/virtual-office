'use strict';
/**
 * ui_shift_gate_check.js — prove the Harbor Shift objective gate.
 *
 * The console may only offer an objective the board makes reachable. This
 * check drives the live page and asks the console for its own pool of
 * objectives, twice:
 *
 *   A  the live board: the pool holds what the office can actually move
 *   B  a board with work waiting in review, an escalation over a blocked
 *      task, and unowned work to staff: the gated objectives appear
 *   C  the same board without those conditions: the gated objectives do not
 *   D  consecutive shifts draw different objectives
 *
 * The synthetic boards never touch the office's state: they are handed to the
 * console's own template function inside the page and dropped again.
 *
 *   node tools/ui_shift_gate_check.js
 */
const ui = require('./ui_browser.js');

const BASE = process.env.AGENCY_UI_URL || 'http://127.0.0.1:9013';

const RICH_BOARD = {
  gates: { Execution: { id: 'risk_approval', label: 'Risk approval' } },
  metrics: { currentSprint: { id: 'sp1', name: 'Synthetic sprint', totalTasks: 10, doneTasks: 4 } },
  tasks: [
    { id: 't_done', status: 'done', ownerId: 'a' },
    { id: 't_rev', status: 'review', phase: 'Promotion', ownerId: 'a', gates: {}, deliverable: { summary: 'ready for a verdict' } },
    { id: 't_blk', status: 'blocked', ownerId: 'a' },
    { id: 't_open', status: 'ready', ownerId: null },
    { id: 't_own', status: 'ready', ownerId: 'b' },
  ],
  roster: [
    { id: 'a', activeTaskId: 't_done' },
    { id: 'b', activeTaskId: null },
    { id: 'c', activeTaskId: null },
  ],
  escalations: [{ id: 'e1', taskId: 't_blk', resolvedAt: null }],
};

const POOR_BOARD = {
  gates: { Execution: { id: 'risk_approval', label: 'Risk approval' } },
  metrics: { currentSprint: { id: 'sp1', name: 'Synthetic sprint', totalTasks: 10, doneTasks: 4 } },
  tasks: [
    { id: 't_done', status: 'done', ownerId: 'a' },
    // waiting in review, but the phase gate is not approved
    { id: 't_rev', status: 'review', phase: 'Execution', ownerId: 'a', gates: {}, deliverable: { summary: 'blocked by the gate' } },
    // an escalation over work that is not blocked: the engine refuses it
    { id: 't_open2', status: 'in_progress', ownerId: 'a' },
    // open work, but every owner already has a desk
    { id: 't_own', status: 'ready', ownerId: 'b' },
  ],
  roster: [{ id: 'a', activeTaskId: 't_open2' }, { id: 'b', activeTaskId: 't_own' }],
  escalations: [{ id: 'e1', taskId: 't_open2', resolvedAt: null }],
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
    const live = await page.evaluate(() => {
      const snap = window.shiftSnapshot();
      const ids = window.shiftProbe(undefined, 0).templates;
      return { ids, objectives: (snap.objectives || []).map((o) => o.id) };
    });
    expect('the live board offers the work it can move',
      live.ids.includes('delivery') && live.ids.includes('commission') &&
      live.ids.includes('dispatch'),
      live.ids.join(', '));
    expect('the live board withholds what it cannot support',
      !live.ids.includes('review') && !live.ids.includes('escalation') && !live.ids.includes('floor'),
      live.ids.join(', '));
    expect('the shift in play is drawn from that pool',
      live.objectives.every((id) => live.ids.includes(id)) && live.objectives.length >= 3,
      live.objectives.join(', '));

    // B: a board that supports every objective.
    const rich = await page.evaluate((board) => window.shiftProbe(board, 0).templates, RICH_BOARD);
    for (const id of ['accept', 'review', 'escalation', 'floor', 'dispatch', 'delivery', 'commission', 'sprint']) {
      expect('a supporting board offers "' + id + '"', rich.includes(id), rich.join(', '));
    }

    // C: the same board without the conditions that support them.
    const poor = await page.evaluate((board) => window.shiftProbe(board, 0).templates, POOR_BOARD);
    for (const id of ['accept', 'review', 'escalation', 'floor']) {
      expect('a board that cannot support "' + id + '" withholds it', !poor.includes(id), poor.join(', '));
    }
    expect('a board that can still move work keeps its objectives',
      poor.includes('delivery') && poor.includes('commission') && poor.includes('dispatch'),
      poor.join(', '));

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
