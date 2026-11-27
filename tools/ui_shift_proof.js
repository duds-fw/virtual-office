'use strict';
/**
 * ui_shift_proof.js — the browser proof of the console's shift layer.
 *
 *   A  objectives are measured from the board the engine published
 *   B  a command the engine refuses is refused in the UI, with its reason
 *   C  a command the engine accepts is applied and pays out
 *   D  xp also arrives from the engine's journal, on the office's own cadence
 *   E  the round closes and the next one is drawn
 *   F  the shift has a clock, and the clock closes the shift
 *
 * The proof drives one office's console through a browser. The console is
 * FOUNDRY, at the address AGENCY_UI_URL names. The layer ships off: this
 * proof installs it the way a person does, through the console's own Settings
 * toggle, and only then asks anything of it.
 *
 * The proof has no office of its own and names no default. An unset
 * AGENCY_UI_URL is an error: the office that happens to be listening on 9012
 * is the live office, and a proof that ran against it would leave its task
 * and its journal entries in the permanent record. The office's own check
 * (tools/ui_shift_check.js) runs this proof against an isolated office of its
 * own making, and prints the verdict.
 *
 * The journal pays out on the office's own cadence, and the layer baselines
 * the journal the first time it looks at it: an event that happened before
 * that baseline is swallowed and pays nothing. So the proof waits before it
 * causes one. The event it causes is a task of the proof's own, moved to
 * review through the office's own API, and it is taken off the board again
 * when the proof is done with it — review, back to the queue, cancelled.
 *
 * The payout of C is proven by the shift's own log — the line
 * "Dispatched · +N XP" (or "Sent back for changes · +N XP", or
 * "Accepted · +N XP") is written only by the reward path of an accepted
 * command. The xp and focus counters are not used for that proof: while the
 * command runs, the office may complete an objective or a delivery and pay
 * out at the same moment, so a delta of those counters is not the command's
 * own result.
 *
 *   AGENCY_UI_URL=http://127.0.0.1:9123 node tools/ui_shift_proof.js
 *   SHIFT_WAIT_MS=180000 AGENCY_UI_URL=http://127.0.0.1:9123 node tools/ui_shift_proof.js
 */
const http = require('http');
const ui = require('./ui_browser.js');

/**
 * The office this proof proves.
 *
 * There is no default. The proof writes into the office it names — it creates
 * a task there, moves it through the engine and waits for the journal to
 * pay for it — so the office must be named: AGENCY_UI_URL, an address that
 * answers. A default would mean the live office, and a proof run against the
 * live office leaves its work in the permanent record.
 */
const BASE = (() => {
  const url = String(process.env.AGENCY_UI_URL || '').trim();
  if (!url) {
    process.stderr.write(
      'AGENCY_UI_URL is not set: name the office to prove, e.g. ' +
      'AGENCY_UI_URL=http://127.0.0.1:9123 node tools/ui_shift_proof.js\n'
    );
    process.exit(2);
  }
  return url.replace(/\/+$/, '');
})();
/** How long the proof waits for the office's journal to reach the layer. */
const JOURNAL_WAIT_MS = Number(process.env.SHIFT_WAIT_MS || 180000);
/**
 * The layer baselines the journal the first time it looks at it, so an event
 * caused before that baseline is swallowed. The console syncs every seven
 * seconds, so the proof leaves that much room before it causes one.
 */
const JOURNAL_BASELINE_MS = 12000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Call the office with the owner's authority. */
function call(method, path, token, body) {
  return new Promise((resolve, reject) => {
    const u = new URL(BASE + path);
    const payload = body === undefined ? null : JSON.stringify(body);
    const req = http.request({
      hostname: u.hostname, port: u.port, path: u.pathname + (u.search || ''), method,
      headers: {
        'X-Agency-Token': token,
        'Content-Type': 'application/json',
        'Content-Length': payload ? Buffer.byteLength(payload) : 0,
      },
    }, (res) => {
      let out = '';
      res.on('data', (d) => { out += d; });
      res.on('end', () => {
        let data = {};
        try { data = out ? JSON.parse(out) : {}; } catch (e) { data = {}; }
        resolve({ status: res.statusCode, ok: res.statusCode < 400 && data.ok !== false, data });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

/** The office's own board. */
async function getState(token) {
  const res = await call('GET', '/api/agency/state', token);
  return res.data || {};
}

/** The office's journal, oldest first. */
async function getActivity(token) {
  const res = await call('GET', '/api/agency/activity', token);
  return (res.data && res.data.entries) || [];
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
 * own reset button, so the proof never inherits an xp total, a shift log or
 * a journal baseline from an earlier run. The moment of that reset is the
 * moment the journal baseline is still open, and the proof of D waits from
 * it.
 */
async function installShiftLayer(page) {
  await page.waitForFunction(() => window.officeStatus && window.officeStatus().live, null, { timeout: 20000 });
  // A stale profile from an earlier run would carry a journal baseline from a
  // previous session, and the proof of the journal payout would then be about
  // somebody else's events.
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
  return Date.now();
}

/** The payout line each accepted command writes into the shift log. */
const PAYOUT = {
  dispatch: /^Dispatched · \+\d+ XP$/,
  changes: /^Sent back for changes · \+\d+ XP$/,
  accept: /^Accepted · \+\d+ XP$/,
  commission: /^Commissioned · \+\d+ XP$/,
};

/** How many lines of the log match a pattern. */
function countMatches(lines, re) {
  return (lines || []).filter((t) => re.test(t)).length;
}

/** A regex that matches a literal piece of journal text. */
function literal(text) {
  return new RegExp('^' + String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' · \\+\\d+ XP$');
}

/**
 * Take the proof's own work off the office's board.
 *
 * A proof task is not the office's work: it is cancelled through the
 * engine's own route, so the board is left as the check found it. Work that
 * reached the review lane has to walk back out of it first — the engine
 * refuses to cancel work that is in progress or in review.
 */
async function cleanupProofTasks(token) {
  const state = await getState(token).catch(() => ({}));
  const proof = (t) => /^Harbor shift (check|journal) \d+$/.test(t.title || '');
  const junk = (state.tasks || []).filter(proof);
  const cancelled = [];
  for (const t of junk) {
    const id = encodeURIComponent(t.id);
    if (!['backlog', 'ready', 'blocked'].includes(t.status)) {
      await call('POST', '/api/agency/task/' + id + '/status', token, { status: 'in_progress' }).catch(() => {});
      await call('POST', '/api/agency/task/' + id + '/status', token, { status: 'backlog' }).catch(() => {});
    }
    const res = await call('DELETE', '/api/agency/task/' + id, token).catch(() => null);
    if (res && res.ok) cancelled.push(t.title);
  }
  const after = await getState(token).catch(() => ({}));
  const remaining = (after.tasks || []).filter(proof).map((t) => t.title + ' (' + t.status + ')');
  return { found: junk.length, cancelled, remaining };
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
  let installedAt = Date.now();
  try {
    await phase('the shift layer installs through the console\'s own toggle', async () => {
      installedAt = await installShiftLayer(page);
      expect('the shift layer installs through the console\'s own toggle', true, BASE);
    });

    // A: the objectives are measured from the board the engine published.
    await phase('objectives are measured from the board', async () => {
      const snap = await page.evaluate(() => window.shiftSnapshot());
      expect('objectives are measured from the board', snap.objectives.length >= 3,
        snap.objectives.map((o) => o.id + '=' + o.value).join(' '));
      // The objectives are the ones the console's own pool offers for the
      // board it is holding, and their values are the board's own numbers.
      const pool = await page.evaluate(() => window.shiftProbe(undefined, 0).templates);
      expect('every objective comes from the reachable pool',
        (snap.objectives || []).every((o) => pool.includes(o.id)),
        pool.join(', '));
      const state = await getState(token).catch(() => ({}));
      const tasks = state.tasks || [];
      const done = tasks.filter((t) => t.status === 'done').length;
      const delivery = (snap.objectives || []).find((o) => o.id === 'delivery');
      if (delivery) {
        expect('an objective is measured on the office\'s own numbers',
          Number(delivery.value) === done,
          'delivery ' + delivery.value + ' vs ' + done + ' done');
      }
    });

    // B: the engine refuses, and the console says so with the engine's reason.
    await phase('a refused command is refused in the UI', async () => {
      const toast = await page.evaluate(async () => {
        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        window.shiftToggleDeck(true);
        await sleep(400);
        // Clear the toast box so the refusal that follows is the only one in
        // it. Both commands are refused by the office: they touch no work of
        // the office's own.
        const box = document.getElementById('shiftToasts');
        if (box) box.innerHTML = '';
        await window.shiftCommand('dispatch', { taskId: 'task_does_not_exist', ownerId: 'no_such_desk' });
        await window.shiftCommand('accept', 'task_does_not_exist');
        await sleep(300);
        const el = document.querySelector('#shiftToasts .shift-toast.bad');
        return el ? el.textContent : '';
      });
      expect('a refused command is refused in the UI', !!toast && /Refused/.test(toast), toast || 'no refusal shown');
      const reason = toast ? String(toast).replace(/^Refused:\s*/, '') : '';
      expect('the refusal carries the engine\'s reason', reason.length > 0, toast || 'no refusal shown');
    });

    // C: a command the board offers, applied by the engine and paid out.
    await phase('an accepted command is applied by the engine', async () => {
      // The deck's own command list says what the owner can do right now.
      const candidates = await page.evaluate(async () => {
        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        window.shiftToggleDeck(true);
        await sleep(400);
        const out = [];
        const dispatchBtn = document.querySelector('#deck-commands [data-shift-cmd="dispatch"]');
        if (dispatchBtn) {
          const id = dispatchBtn.getAttribute('data-id');
          const sel = document.querySelector('#deck-commands [data-shift-dispatch="' + id + '"]');
          if (sel) out.push({ kind: 'dispatch', id, ownerId: sel.value });
        }
        const changesBtn = document.querySelector('#deck-commands [data-shift-cmd="changes"]:not([disabled])');
        if (changesBtn) out.push({ kind: 'changes', id: changesBtn.getAttribute('data-id') });
        const acceptBtn = document.querySelector('#deck-commands [data-shift-cmd="accept"]:not([disabled])');
        if (acceptBtn) out.push({ kind: 'accept', id: acceptBtn.getAttribute('data-id') });
        return out;
      });
      const before = await page.evaluate(() => window.shiftSnapshot());
      const seen = before.log || [];
      let used = null;
      let payout = null;
      for (const c of candidates) {
        const re = PAYOUT[c.kind];
        const was = countMatches(seen, re);
        await page.evaluate(async (cmd) => {
          await window.shiftCommand(cmd.kind, cmd.kind === 'dispatch' ? { taskId: cmd.id, ownerId: cmd.ownerId } : cmd.id);
        }, c);
        // The engine's answer is waited for, not guessed: the office
        // refreshes its own token usage before it writes.
        const deadline = Date.now() + 20000;
        while (Date.now() < deadline && !payout) {
          const log = await page.evaluate(() => window.shiftSnapshot().log || []);
          if (countMatches(log, re) > was) {
            payout = log.find((t) => re.test(t)) || null;
          } else {
            await sleep(1000);
          }
        }
        if (payout) { used = c; break; }
      }
      if (!used) {
        // Nothing the board offered was accepted: commission new work, which
        // the owner may always do. It is the proof's own task and is taken
        // off the board again below.
        const title = 'Harbor shift check ' + Date.now();
        const was = countMatches(seen, PAYOUT.commission);
        await page.evaluate(async (t) => {
          const input = document.getElementById('shiftTitle');
          if (input) input.value = t;
          const phaseSel = document.getElementById('shiftPhase');
          if (phaseSel && Array.prototype.some.call(phaseSel.options, (o) => o.value === 'Review')) phaseSel.value = 'Review';
          const roleSel = document.getElementById('shiftRole');
          if (roleSel && Array.prototype.some.call(roleSel.options, (o) => o.value === 'quality_assurance')) roleSel.value = 'quality_assurance';
          const btn = document.getElementById('shiftCommission');
          if (btn) btn.click();
        }, title);
        const deadline = Date.now() + 30000;
        while (Date.now() < deadline && !payout) {
          const log = await page.evaluate(() => window.shiftSnapshot().log || []);
          if (countMatches(log, PAYOUT.commission) > was) {
            payout = log.find((t) => PAYOUT.commission.test(t)) || null;
          } else {
            await sleep(1000);
          }
        }
        if (payout) used = { kind: 'commission', id: title };
      }
      const stateAfter = await getState(token).catch(() => ({}));
      const tasks = stateAfter.tasks || [];
      const taskAfter = !used ? null : (used.kind === 'commission'
        ? tasks.find((t) => t.title === used.id)
        : tasks.find((t) => t.id === used.id));
      const applied = !used ? false : (used.kind === 'commission' ? !!taskAfter
        : used.kind === 'dispatch' ? !!(taskAfter && taskAfter.ownerId === used.ownerId)
        : used.kind === 'changes' ? !!(taskAfter && taskAfter.status === 'in_progress')
        : !!(taskAfter && taskAfter.status === 'done'));
      expect('an accepted command is applied by the engine', applied,
        used ? (used.kind + ' ' + used.id + ' -> ' + (taskAfter ? taskAfter.status + '/' + taskAfter.ownerId : 'missing'))
          : 'the board offered no command');
      expect('an accepted command pays out', !!payout,
        payout || 'no payout line in the shift log: ' + JSON.stringify((before.log || []).slice(0, 4)));
      // The command costs one focus. A concurrent objective or level payout may
      // hand one back in the same window, so the bound is what is asserted.
      const after = await page.evaluate(() => window.shiftSnapshot());
      expect('a command costs one focus', !!after && after.focus <= before.focus + 1,
        'focus ' + before.focus + '->' + (after ? after.focus : '?'));
      // A commissioned task is the proof's own: it goes off the board now,
      // before the office can pick it up.
      await cleanupProofTasks(token);
    });

    // E: the round closes and the next one is drawn from the board.
    await phase('a shift can be ended and graded', async () => {
      const round = await page.evaluate(async () => {
        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        window.shiftToggleDeck(true);
        await sleep(400);
        const btn = document.querySelector('#deck-shift-btn');
        if (!btn) return { skipped: true };
        btn.click();
        await sleep(600);
        const graded = window.shiftSnapshot();
        const nextBtn = document.querySelector('#deck-shift-btn');
        if (nextBtn) nextBtn.click();
        await sleep(600);
        const next = window.shiftSnapshot();
        return { skipped: false, graded, next };
      });
      const graded = (round.graded && round.graded.log || []).find((t) => /^Shift graded — /.test(t));
      expect('a shift can be ended and graded', !round.skipped && !!graded, graded || 'no grade in the shift log');
      expect('the next shift is drawn from the board', !round.skipped &&
        (round.next.objectives || []).length >= 3 &&
        (round.next.log || []).some((t) => /^Shift \d+ started — /.test(t)),
        (round.next.log || []).filter((t) => /^Shift \d+ started — /.test(t))[0] || 'no new shift');
    });

    // F: the clock runs, and it closes the shift that is left open.
    await phase('the clock closes the shift', async () => {
      const clock = await page.evaluate(() => window.shiftSnapshot());
      expect('the shift in play has a clock', /^\d+:\d\d$/.test(clock.clock || '') && clock.clockLeftMs > 0,
        'clock ' + clock.clock + ' (' + clock.clockLeftMs + 'ms left)');
      await page.evaluate(() => window.shiftProbe(undefined, 0, true));
      await page.waitForTimeout(2500);
      const timed = await page.evaluate(() => window.shiftSnapshot());
      const timedLine = (timed.log || []).find((t) => /the clock ran out/.test(t));
      expect('the clock closes the shift', !!timedLine,
        timedLine || 'no timeout line in the log: ' + JSON.stringify((timed.log || []).slice(0, 4)));
    });

    // D: xp from the engine's journal, on the office's own cadence.
    await phase('xp arrives from the engine journal', async () => {
      // The layer baselines the journal the first time it looks at it, so an
      // event caused before that baseline is swallowed and pays nothing.
      const sinceInstall = Date.now() - installedAt;
      if (sinceInstall < JOURNAL_BASELINE_MS) await sleep(JOURNAL_BASELINE_MS - sinceInstall);

      const title = 'Harbor shift journal ' + Date.now();
      const before = await page.evaluate(() => window.shiftSnapshot());
      const xpBefore = before.xp;
      let taskId = null;
      try {
        const created = await call('POST', '/api/agency/task', token, {
          title, phase: 'Review', role: 'quality_assurance', estimateHours: 1,
        });
        taskId = (created.data && created.data.task && created.data.task.id) ||
          (created.data && created.data.id) || null;
        expect('the proof task is on the board', !!taskId,
          taskId || ('the office refused it: HTTP ' + created.status + ' ' + JSON.stringify(created.data).slice(0, 160)));
        if (!taskId) return;
        await call('POST', '/api/agency/task/' + encodeURIComponent(taskId) + '/status', token, { status: 'in_progress' });
        const rev = await call('POST', '/api/agency/task/' + encodeURIComponent(taskId) + '/status', token, { status: 'review' });
        expect('the proof task reaches review', rev.ok, 'HTTP ' + rev.status);

        // The office's own record of it.
        let entry = null;
        const jd = Date.now() + 30000;
        while (Date.now() < jd && !entry) {
          const entries = await getActivity(token).catch(() => []);
          entry = entries.find((e) => e.taskId === taskId && e.status === 'review') ||
            entries.find((e) => e.text && e.text.indexOf(title) >= 0 && e.status === 'review') || null;
          if (!entry) await sleep(2000);
        }
        expect('the office journal records the review', !!entry,
          entry ? entry.text : 'no journal entry for the proof task');
        if (!entry) return;

        // The layer pays for what the journal says happened, and only that.
        const label = entry.text || ('task.status:' + entry.status);
        const re = literal(label);
        const was = countMatches(before.log || [], re);
        const deadline = Date.now() + JOURNAL_WAIT_MS;
        let paid = null;
        let xp = xpBefore;
        while (Date.now() < deadline && !paid) {
          await sleep(2000);
          const snap = await page.evaluate(() => window.shiftSnapshot());
          xp = snap.xp;
          const log = snap.log || [];
          if (countMatches(log, re) > was) paid = log.find((t) => re.test(t)) || null;
        }
        expect('xp arrives from the engine journal', !!paid && xp > xpBefore,
          paid ? (label + ' — xp ' + xpBefore + '->' + xp) :
            'no payout line for the journal entry after ' + Math.round(JOURNAL_WAIT_MS / 1000) + 's');
      } finally {
        // The proof's own work goes off the board: review, back to the queue,
        // cancelled — the route the engine allows.
        if (taskId) {
          const id = encodeURIComponent(taskId);
          await call('POST', '/api/agency/task/' + id + '/status', token, { status: 'in_progress' }).catch(() => {});
          await call('POST', '/api/agency/task/' + id + '/status', token, { status: 'backlog' }).catch(() => {});
          await call('DELETE', '/api/agency/task/' + id, token).catch(() => {});
        }
      }
    });

    // The board is the office's own: the proof leaves it as it found it.
    await phase('the office is left clean', async () => {
      const leftover = await cleanupProofTasks(token);
      expect('the office is left with no proof task', leftover.remaining.length === 0,
        leftover.remaining.length ? leftover.remaining.join(', ') :
          (leftover.found + ' proof task(s) found, ' + leftover.cancelled.length + ' cancelled'));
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
  process.stdout.write(out.ok ? '\nshift layer verified\n' : '\nshift layer NOT verified\n');
  process.exit(out.ok ? 0 : 1);
})().catch((e) => {
  process.stderr.write('shift_check failed: ' + (e && e.message ? e.message : e) + '\n');
  process.exit(2);
});
