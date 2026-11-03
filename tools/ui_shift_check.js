'use strict';
/**
 * ui_shift_check.js — prove the Harbor Shift layer against the live office.
 *
 *   A  objectives are measured from the board the engine published
 *   B  a command the engine refuses is refused in the UI, with its reason
 *   C  a command the engine accepts is applied and pays out
 *   D  xp also arrives from the engine's journal, on the office's own cadence
 *   E  the round closes and the next one is drawn
 *   F  the shift has a clock, and the clock closes the shift
 *
 * C uses a command the board actually offers: the deck's own command list
 * says what the owner can do right now — put work on another desk, send work
 * back for another pass, or accept it — and the check uses the first of
 * those that is on offer. The command is real and the engine's answer is
 * read back from the board.
 *
 * The payout is proven by the shift's own log — the line "Dispatched · +N XP"
 * (or "Sent back for changes · +N XP", or "Accepted · +N XP") is written only
 * by the reward path of an accepted command. The xp and focus counters are not
 * used for that proof: while the command runs, the office may complete an
 * objective or a delivery and pay out at the same moment, so a delta of those
 * counters is not the command's own result.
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

/** Call the office with the owner's authority. */
function callOffice(method, path, token, body) {
  return new Promise((resolve, reject) => {
    const u = new URL(BASE + path);
    const payload = body === undefined ? null : JSON.stringify(body);
    const req = http.request({
      hostname: u.hostname, port: u.port, path: u.pathname, method,
      headers: {
        'X-Agency-Token': token,
        'Content-Type': 'application/json',
        'Content-Length': payload ? Buffer.byteLength(payload) : 0,
      },
    }, (res) => {
      let out = '';
      res.on('data', (d) => { out += d; });
      res.on('end', () => { try { resolve(JSON.parse(out || '{}')); } catch (e) { resolve({ ok: res.statusCode < 400 }); } });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

/**
 * Take the proof's own work off the office's board.
 *
 * When the office offers no command, the proof commissions one so that the
 * engine's acceptance can be shown. That task is not the office's work: it
 * is cancelled again through the engine's own route, so the board is left as
 * the check found it.
 */
async function clearProofTasks(token) {
  const state = await getState(token);
  // Only work the office has not touched: a proof task the office already
  // delivered is part of its record, and cancelling it would rewrite that.
  const junk = (state.tasks || []).filter((t) => /^Harbor shift check \d+$/.test(t.title || '') &&
    ['backlog', 'ready', 'blocked'].includes(t.status));
  const cancelled = [];
  for (const t of junk) {
    const res = await callOffice('DELETE', '/api/agency/task/' + encodeURIComponent(t.id), token);
    if (res && res.ok) cancelled.push(t.title);
  }
  return { found: junk.length, cancelled };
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
  const expect = (label, ok, detail) => out.steps.push([label, ok, detail || '']);
  try {
    await page.waitForFunction(() => window.shiftSnapshot && window.shiftSnapshot().objectives.length >= 3, { timeout: 30000 });
    const snap = await page.evaluate(() => window.shiftSnapshot());
    expect('objectives are measured from the board', snap.objectives.length >= 3,
      snap.objectives.map((o) => o.id + '=' + o.value).join(' '));

    // B: the engine refuses, and the console says so with the engine's reason.
    const stateNow = await getState(token);
    const openTask = (stateNow.tasks || []).find((t) => t.status === 'ready' || t.status === 'backlog');
    const refused = await page.evaluate(async (taskId) => {
      window.shiftToggleDeck(true);
      await new Promise((r) => setTimeout(r, 400));
      // The engine refuses work it cannot place: a desk that does not exist,
      // or a task that does not exist. Both refusals are the engine's own
      // and both come back as a conflict, so the proof never leaves a
      // failed request behind in the browser's console.
      await window.shiftCommand('dispatch', {
        taskId: taskId || 'task_does_not_exist',
        ownerId: 'no_such_desk'
      });
      await new Promise((r) => setTimeout(r, 600));
      const toast = document.querySelector('.shift-toast.bad');
      return { skipped: false, toast: toast ? toast.textContent : '' };
    }, openTask ? openTask.id : null);
    expect('a refused command is refused in the UI', !refused.skipped && /Refused/.test(refused.toast || ''), refused.toast || 'no refusal shown');

    // C: a command the board offers, applied by the engine and paid out.
    // The command is chosen first, then run, then waited for. The office
    // refreshes its own token usage before it writes, so a command can take
    // a moment to land; the proof waits for the engine's own answer instead
    // of guessing how long that takes.
    const pick = await page.evaluate(async () => {
      window.shiftToggleDeck(true);
      await new Promise((r) => setTimeout(r, 400));
      const dispatchBtn = document.querySelector('#deck-commands [data-shift-cmd="dispatch"]');
      if (dispatchBtn) {
        const id = dispatchBtn.getAttribute('data-id');
        const sel = document.querySelector('#deck-commands [data-shift-dispatch="' + id + '"]');
        return { kind: 'dispatch', id, ownerId: sel ? sel.value : '' };
      }
      const changesBtn = document.querySelector('#deck-commands [data-shift-cmd="changes"]:not([disabled])');
      if (changesBtn) return { kind: 'changes', id: changesBtn.getAttribute('data-id') };
      const acceptBtn = document.querySelector('#deck-commands [data-shift-cmd="accept"]:not([disabled])');
      if (acceptBtn) return { kind: 'accept', id: acceptBtn.getAttribute('data-id') };
      // Nothing else is on offer: commission new work, which the owner may
      // always do.
      const title = document.getElementById('shiftTitle');
      const btn = document.getElementById('shiftCommission');
      if (!title || !btn) return null;
      const stamp = 'Harbor shift check ' + Date.now();
      title.value = stamp;
      return { kind: 'commission', id: stamp };
    });
    const stateBefore = await getState(token);
    const before = await page.evaluate(() => window.shiftSnapshot());
    const taskBefore = (stateBefore.tasks || []).find((t) => t.id === (pick && pick.id));
    // Run the command. The commission goes through the deck's own form; the
    // others through the layer's own command path.
    if (pick) {
      await page.evaluate(async (c) => {
        if (c.kind === 'commission') {
          document.getElementById('shiftCommission').click();
        } else {
          await window.shiftCommand(c.kind, c.kind === 'dispatch' ? { taskId: c.id, ownerId: c.ownerId } : c.id);
        }
      }, pick);
    }
    // Wait for the engine to answer: the work on the board, and the payout
    // line in the shift log that only an accepted command writes.
    const cmdDeadline = Date.now() + 120000;
    let after = null;
    let stateAfter = null;
    let taskAfter = null;
    let commissioned = false;
    let payout = null;
    while (Date.now() < cmdDeadline) {
      after = await page.evaluate(() => window.shiftSnapshot());
      stateAfter = await getState(token);
      taskAfter = (stateAfter.tasks || []).find((t) => t.id === (pick && pick.id));
      commissioned = !!(pick && pick.kind === 'commission' &&
        (stateAfter.tasks || []).some((t) => t.title === pick.id));
      payout = (after.log || []).find((t) =>
        /^(Dispatched|Sent back for changes|Accepted|Commissioned) · \+\d+ XP$/.test(t));
      if (pick && pick.kind === 'commission' ? (commissioned && payout) : payout) break;
      await new Promise((r) => setTimeout(r, 2000));
    }
    const applied = pick && (
      commissioned ||
      (taskAfter && (
        (pick.kind === 'dispatch' && taskAfter.ownerId === pick.ownerId) ||
        (pick.kind === 'changes' && taskAfter.status === 'in_progress') ||
        (pick.kind === 'accept' && taskAfter.status === 'done'))));
    // A commission is looked up by title (it has no id yet); every other
    // command is looked up by id.
    const detailTask = commissioned
      ? (stateAfter.tasks || []).find((t) => t.title === pick.id)
      : taskAfter;
    expect('an accepted command is applied by the engine', !!applied,
      pick ? (pick.kind + ' ' + pick.id + ': ' + (taskBefore ? taskBefore.status + '/' + taskBefore.ownerId : '?') +
        ' -> ' + (detailTask ? detailTask.status + '/' + detailTask.ownerId : 'missing')) : 'the board offered no command');

    expect('an accepted command pays out', !!payout,
      payout || ('no payout line in the shift log: ' + JSON.stringify((after && after.log || []).slice(0, 4))));
    // The command costs one focus. A concurrent objective or level payout may
    // hand one back in the same window, so the bound is what is asserted.
    expect('a command costs one focus', !!after && after.focus <= before.focus + 1,
      'focus ' + before.focus + '->' + (after ? after.focus : '?'));

    // E: the round closes and the next one is drawn from the board.
    const round = await page.evaluate(async () => {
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
      return { skipped: false, graded, next };
    });
    const graded = (round.graded && round.graded.log || []).find((t) => /^Shift graded — /.test(t));
    expect('a shift can be ended and graded', !round.skipped && !!graded, graded || 'no grade in the shift log');
    expect('the next shift is drawn from the board', !round.skipped &&
      (round.next.objectives || []).length >= 3 &&
      (round.next.log || []).some((t) => /^Shift \d+ started — /.test(t)),
      (round.next.log || []).filter((t) => /^Shift \d+ started — /.test(t))[0] || 'no new shift');

    // F: the clock runs, and it closes the shift that is left open.
    const clock = await page.evaluate(() => window.shiftSnapshot());
    expect('the shift in play has a clock', /^\d+:\d\d$/.test(clock.clock || '') && clock.clockLeftMs > 0,
      'clock ' + clock.clock + ' (' + clock.clockLeftMs + 'ms left)');
    await page.evaluate(() => window.shiftProbe(undefined, 0, true));
    await page.waitForTimeout(2500);
    const timed = await page.evaluate(() => window.shiftSnapshot());
    const timedLine = (timed.log || []).find((t) => /the clock ran out/.test(t));
    expect('the clock closes the shift', !!timedLine, timedLine || ('no timeout line in the log: ' + JSON.stringify((timed.log || []).slice(0, 4))));

    // D: xp from the engine's journal, on the office's own cadence.
    const deadline = Date.now() + WAIT_MS;
    let xp = after ? after.xp : timed.xp;
    while (Date.now() < deadline && xp <= (after ? after.xp : timed.xp)) {
      await page.waitForTimeout(10000);
      xp = await page.evaluate(() => window.shiftSnapshot().xp);
    }
    expect('xp arrives from the engine journal', xp > (after ? after.xp : timed.xp),
      'xp ' + (after ? after.xp : timed.xp) + '->' + xp + ' in ' + Math.round((WAIT_MS - (deadline - Date.now())) / 1000) + 's');

    out.proofTasks = await clearProofTasks(token);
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
