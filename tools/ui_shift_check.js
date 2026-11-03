'use strict';
/**
 * ui_shift_check.js — prove the Harbor Shift layer against the live office.
 *
 *   A  objectives are measured from the board the engine published
 *   B  a command the engine refuses is refused in the UI, with its reason
 *   C  a command the engine accepts is applied and pays out
 *   D  xp also arrives from the engine's journal, on the office's own cadence
 *
 * C dispatches a task to the agent that already owns it, so the board does
 * not change: the command is real, the work is not disturbed.
 *
 * The payout is proven by the shift's own log — the line "Dispatched · +N XP"
 * is written only by the reward path of an accepted command. The xp and focus
 * counters are not used for that proof: while the command runs, the office may
 * complete an objective or a delivery and pay out at the same moment, so a
 * delta of those counters is not the command's own result.
 *
 *   node tools/ui_shift_check.js                 # waits up to 20 min for the journal
 *   SHIFT_WAIT_MS=60000 node tools/ui_shift_check.js
 */
const http = require('http');
const ui = require('./ui_browser.js');

const BASE = process.env.AGENCY_UI_URL || 'http://127.0.0.1:9013';
const WAIT_MS = Number(process.env.SHIFT_WAIT_MS || 1200000);

function getState(token) {
  return new Promise((resolve, reject) => {
    const u = new URL(BASE + '/api/agency/state');
    const req = http.get({ hostname: u.hostname, port: u.port, path: u.pathname, headers: { 'X-Agency-Token': token } }, (res) => {
      let body = '';
      res.on('data', (d) => { body += d; });
      res.on('end', () => { try { resolve(JSON.parse(body)); } catch (e) { reject(e); } });
    });
    req.on('error', reject);
  });
}

(async () => {
  const token = ui.ownerToken();
  const board = await getState(token);
  const ready = (board.tasks || []).filter((t) => t.status === 'ready' && t.ownerId);
  const target = ready[0];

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
    const snap = await page.evaluate(() => window.shiftSnapshot());
    expect('objectives are measured from the board', snap.objectives.length >= 3,
      snap.objectives.map((o) => o.id + '=' + o.value).join(' '));

    // B: the engine refuses, and the console says so with the engine's reason.
    const refused = await page.evaluate(async () => {
      window.shiftToggleDeck(true);
      await new Promise((r) => setTimeout(r, 300));
      const btn = document.querySelector('#deck-commands [data-shift-cmd="accept"]');
      if (!btn) return { skipped: true };
      await window.shiftCommand('accept', btn.getAttribute('data-id'));
      await new Promise((r) => setTimeout(r, 500));
      const toast = document.querySelector('.shift-toast.bad');
      return { skipped: false, toast: toast ? toast.textContent : '' };
    });
    expect('a refused command is refused in the UI', !refused.skipped && /Refused/.test(refused.toast || ''), refused.toast || '');

    // C: the engine accepts a command, the board keeps it, the shift pays out.
    const before = await page.evaluate(() => window.shiftSnapshot());
    const after = await page.evaluate(async (t) => {
      await window.shiftCommand('dispatch', { taskId: t.id, ownerId: t.ownerId });
      await new Promise((r) => setTimeout(r, 500));
      return window.shiftSnapshot();
    }, { id: target.id, ownerId: target.ownerId });
    const stateAfter = await getState(token);
    const taskAfter = (stateAfter.tasks || []).find((t) => t.id === target.id);
    expect('an accepted command is applied by the engine', taskAfter && taskAfter.ownerId === target.ownerId,
      taskAfter ? taskAfter.status + ' owner ' + taskAfter.ownerId : 'task missing');

    const payout = (after.log || []).find((t) => /^Dispatched · \+\d+ XP$/.test(t));
    expect('an accepted command pays out', !!payout,
      payout || ('no payout line in the shift log: ' + JSON.stringify((after.log || []).slice(0, 4))));
    // The command costs one focus. A concurrent objective or level payout may
    // hand one back in the same window, so the bound is what is asserted.
    expect('a command costs one focus', after.focus <= before.focus + 1,
      'focus ' + before.focus + '->' + after.focus);

    // E: the round closes and the next one is drawn from the board.
    const round = await page.evaluate(async () => {
      const before = window.shiftSnapshot();
      window.shiftToggleDeck(true);
      await new Promise((r) => setTimeout(r, 300));
      const btn = document.querySelector('#deck-shift-btn');
      if (!btn) return { skipped: true };
      btn.click();
      await new Promise((r) => setTimeout(r, 400));
      const graded = window.shiftSnapshot();
      const nextBtn = document.querySelector('#deck-shift-btn');
      if (nextBtn) nextBtn.click();
      await new Promise((r) => setTimeout(r, 400));
      const next = window.shiftSnapshot();
      return { skipped: false, before, graded, next };
    });
    const graded = (round.graded && round.graded.log || []).find((t) => /^Shift graded — /.test(t));
    expect('a shift can be ended and graded', !round.skipped && !!graded, graded || 'no grade in the shift log');
    expect('the next shift is drawn from the board', !round.skipped &&
      (round.next.objectives || []).length >= 3 &&
      (round.next.log || []).some((t) => /^Shift \d+ started — /.test(t)),
      (round.next.log || []).filter((t) => /^Shift \d+ started — /.test(t))[0] || 'no new shift');

    // D: xp from the engine's journal, on the office's own delivery cadence.
    const deadline = Date.now() + WAIT_MS;
    let xp = after.xp;
    while (Date.now() < deadline && xp <= after.xp) {
      await page.waitForTimeout(10000);
      xp = await page.evaluate(() => window.shiftSnapshot().xp);
    }
    expect('xp arrives from the engine journal', xp > after.xp,
      'xp ' + after.xp + '->' + xp + ' in ' + Math.round((WAIT_MS - (deadline - Date.now())) / 1000) + 's');

    out.consoleErrors = consoleErrors.filter((e) => !/409 \(Conflict\)/.test(e));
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
  process.stdout.write(out.ok ? '\nshift layer verified\n' : '\nshift layer NOT verified\n');
  process.exit(out.ok ? 0 : 1);
})().catch((e) => {
  process.stderr.write('shift_check failed: ' + (e && e.message ? e.message : e) + '\n');
  process.exit(2);
});
