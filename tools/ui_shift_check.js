'use strict';
/**
 * ui_shift_check.js — the office's proof of the console's shift layer, run
 * against an isolated office.
 *
 * What it proves:
 *
 *   1  the console's shift layer really works — the browser proof of
 *      tools/ui_shift_proof.js passes
 *   2  the proof writes into an office of its own making and into no other:
 *      the live board is exactly as it was, and the live journal carries no
 *      entry of the proof's own
 *
 * The proof creates a task, moves it to review, waits for the journal to pay
 * for it and takes the task off the board again. Run against the live office,
 * every run of it left its task and its journal entries in the permanent
 * record (state/activity.jsonl), forever: the journal is append-only and the
 * record is the office's own memory of what it did.
 *
 * So this check never points the proof at the live office. It starts an
 * office of its own — its own empty state directory, its own port, its own
 * owner credential, and provider binaries that do nothing at all — and runs
 * the proof there. The isolated office carries no owner channel credential and no
 * autopilot identity: it cannot message the owner, and it is not the live
 * autopilot.
 *
 * The live office is only read. The board's task count is taken before the
 * run and again after it, and the two must match; the journal is asked
 * whether it gained an entry about the proof's own task. A check that was
 * not run is a failed check: a missing prerequisite is reported as a
 * failure, never as a pass.
 *
 *   node tools/ui_shift_check.js
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const net = require('net');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const ui = require('./ui_browser.js');
const { isolatedStateEnv } = require('./test-state.js');

/** The live office: the one this checkout is running. */
const LIVE_BASE = 'http://127.0.0.1:' + (process.env.PORT || 9012);
/** How long the proof may take before it is killed and reported as failed. */
const PROOF_TIMEOUT_MS = 10 * 60 * 1000;
/** The title the proof gives its own task; the journal entry carries it. */
const PROOF_TITLE = 'Harbor shift journal';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const results = [];
/**
 * One assertion, one line.
 *
 *   PASS  <label>  - <detail>
 *   FAIL  <label>  - <detail>
 */
function check(label, ok, detail) {
  const passed = !!ok;
  results.push({ label, ok: passed });
  const text = detail ? '  - ' + detail : '';
  process.stdout.write(`  ${passed ? 'PASS' : 'FAIL'}  ${label}${text}\n`);
}

/** A GET, as it came off the wire: the status and the parsed body. */
function request(url, timeoutMs = 5000, headers = null) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (r) => { if (!settled) { settled = true; resolve(r); } };
    const req = http.get(url, { timeout: timeoutMs, headers: headers || undefined }, (res) => {
      let body = '';
      res.on('data', (c) => { body += c; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(body); } catch (e) { json = null; }
        done({ status: res.statusCode, json, bytes: Buffer.byteLength(body), error: '' });
      });
    });
    req.on('error', (e) => done({ status: 0, json: null, bytes: 0, error: String(e.message) }));
    req.on('timeout', () => { req.destroy(); done({ status: 0, json: null, bytes: 0, error: 'timeout' }); });
  });
}

/** A port nothing is listening on. */
function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.unref();
    probe.on('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

/** The header the office's API wants the credential in. */
function ownerHeaders(token) {
  return token ? { 'X-Agency-Token': token } : null;
}

/** The journal entries that mention the proof's own task. */
function proofEntries(entries) {
  if (!Array.isArray(entries)) return null;
  return entries.filter((e) => e && typeof e.text === 'string' && e.text.indexOf(PROOF_TITLE) >= 0);
}

/**
 * The live office, read: the board's task count and the journal's entries.
 *
 * A read that fails is a null count, not a zero: a zero would look like an
 * unchanged board.
 */
async function measureLive(token) {
  const headers = ownerHeaders(token);
  const state = await request(LIVE_BASE + '/api/agency/state', 30000, headers);
  const board = state.json || {};
  const journal = await request(LIVE_BASE + '/api/agency/activity', 30000, headers);
  const entries = journal.json && Array.isArray(journal.json.entries) ? journal.json.entries : null;
  return {
    tasks: Array.isArray(board.tasks) ? board.tasks.length : null,
    entries,
    stateStatus: state.status,
    journalStatus: journal.status,
    error: state.error || journal.error || '',
  };
}

/** The isolated office's journal, read with the isolated credential. */
async function measureIsolated(baseUrl, token) {
  const res = await request(baseUrl + '/api/agency/activity', 30000, ownerHeaders(token));
  const entries = res.json && Array.isArray(res.json.entries) ? res.json.entries : null;
  return { entries, status: res.status, error: res.error || '' };
}

/**
 * The stub provider binaries.
 *
 * The isolated office reaches no provider: the OpenCode CLI and the MMX CLI
 * are scripts that do nothing and say so. This proof is about the console's
 * shift layer, not about the office's model routing.
 */
function writeStubs(dir) {
  const body = '#!/bin/sh\n# a stub provider: the isolated office must reach no provider\nexit 0\n';
  const opencode = path.join(dir, 'opencode-stub');
  const mmx = path.join(dir, 'mmx-stub');
  fs.writeFileSync(opencode, body, { mode: 0o755 });
  fs.writeFileSync(mmx, body, { mode: 0o755 });
  return { opencode, mmx };
}

/**
 * The isolated office's own owner credential.
 *
 * The office writes its own owner secret on first start; the API wants the
 * full token form `<principalId>.<secret>`. The secret is never printed.
 * The path to it comes from the isolated environment, never from a path
 * composed here.
 */
function isolatedOwnerToken(secretFile) {
  let secret = '';
  try {
    secret = fs.readFileSync(secretFile, 'utf8').trim();
  } catch (e) {
    return '';
  }
  if (!secret) return '';
  return secret.indexOf('.') > 0 ? secret : 'owner.' + secret;
}

/**
 * The proof, run against the isolated office.
 *
 * Its own output and its exit code are collected whole: the check reads the
 * verdict out of the proof's own mouth rather than deciding for it.
 *
 * The proof runs in the isolated environment, so it is pointed at the
 * isolated office's own credential and state directory — this file composes
 * no office path for it.
 */
function runProof(baseUrl, isolatedEnv) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(ROOT, 'tools', 'ui_shift_proof.js')], {
      cwd: ROOT,
      env: {
        ...isolatedEnv,
        AGENCY_UI_URL: baseUrl,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    child.stdout.on('data', (c) => { stdout += c; });
    child.stderr.on('data', (c) => { stderr += c; });
    const timer = setTimeout(() => {
      timedOut = true;
      try { child.kill('SIGKILL'); } catch (e) { /* already gone */ }
    }, PROOF_TIMEOUT_MS);
    child.on('error', (e) => {
      clearTimeout(timer);
      resolve({ code: null, stdout, stderr: stderr + String(e.message), timedOut });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr, timedOut });
    });
  });
}

/** Stop the isolated office: a request to stop, then a kill. */
function stopOffice(child) {
  return new Promise((resolve) => {
    if (!child || child.exitCode !== null || child.signalCode !== null) return resolve();
    let done = false;
    let timer = null;
    const finish = () => {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
      resolve();
    };
    child.once('exit', finish);
    try { child.kill('SIGTERM'); } catch (e) { return finish(); }
    timer = setTimeout(() => {
      try { child.kill('SIGKILL'); } catch (e) { /* already gone */ }
      finish();
    }, 3000);
  });
}

/** The count, or a question mark when the number could not be read. */
function countText(n) {
  return n === null || n === undefined ? '?' : String(n);
}

(async () => {
  let scratch = null;
  let child = null;
  try {
    // ---------------------------------------------------------- the live office
    const liveToken = ui.ownerToken();
    const liveBefore = await measureLive(liveToken);

    // ------------------------------------------------------ the isolated office
    const wanted = path.join(os.tmpdir(), 'agency-shift-isolated-' + process.pid);
    const prepared = isolatedStateEnv(wanted, process.env, { copyLiveState: false });
    scratch = prepared.dir;
    // The isolated office holds no bridge secret: the interoffice bridge is
    // the live office's, and this office must not be able to speak for it.
    delete prepared.env.INTEROFFICE_BRIDGE_SECRET;
    // The isolated office carries no owner channel credential and no autopilot
    // identity: it cannot message the owner, and it is not the live autopilot.
    for (const name of ['client.json', 'autopilot_session.json']) {
      fs.rmSync(path.join(scratch, name), { force: true });
    }
    const stubs = writeStubs(scratch);
    const port = await freePort();
    const baseUrl = 'http://127.0.0.1:' + port;
    child = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
      cwd: ROOT,
      env: {
        ...prepared.env,
        PORT: String(port),
        HOST: '127.0.0.1',
        VIRTUAL_OFFICE_TEST_ALLOW_BIN_OVERRIDE: '1',
         OPENCODE_BIN: stubs.opencode,
        MMX_BIN: stubs.mmx,
        // No owner channel: the isolated office has no way to message anyone.
        TELEGRAM_BOT_TOKEN: '',
        TELEGRAM_CHAT_ID: '',
      },
      stdio: 'ignore',
    });

    let cameUp = false;
    for (let i = 0; i < 40 && !cameUp; i++) {
      await sleep(250);
      const up = await request(baseUrl + '/', 1500);
      if (up.status === 200) cameUp = true;
    }
    check('the isolated office came up', cameUp,
      cameUp ? baseUrl : 'no answer on / after 40 tries');

    // The credential the isolated office wrote for itself.
    let isoToken = '';
    for (let i = 0; i < 20 && !isoToken; i++) {
      isoToken = isolatedOwnerToken(prepared.env.AGENCY_OWNER_SECRET_FILE);
      if (!isoToken) await sleep(250);
    }
    check('the isolated office has an owner credential', !!isoToken,
      isoToken ? 'the isolated office wrote its own owner secret' :
        'no owner secret in the isolated state directory');

    // The isolated journal before the proof: what the proof added is measured
    // against this, not against a copied record of the live one.
    const isoBefore = cameUp ? await measureIsolated(baseUrl, isoToken) : { entries: null };
    const isoProofBefore = proofEntries(isoBefore.entries);

    // ------------------------------------------------------------- the proof
    let run = null;
    if (cameUp) {
      run = await runProof(baseUrl, prepared.env);
      check('the proof process exited 0', run.code === 0,
        run.timedOut ? 'killed after ' + Math.round(PROOF_TIMEOUT_MS / 60000) + ' minutes' :
          'exit code ' + countText(run.code));
      check("the proof's own output contains 'shift layer verified'",
        /shift layer verified/.test(run.stdout),
        run.stdout.indexOf('shift layer verified') >= 0 ? 'the proof printed its verdict' :
          'the proof printed no verdict line');
      check("the proof's own output contains a PASS line for 'xp arrives from the engine journal'",
        /^\s*PASS\s+xp arrives from the engine journal\b/m.test(run.stdout),
        /^\s*PASS\s+xp arrives from the engine journal\b/m.test(run.stdout) ?
          'the proof proved the journal payout' :
          'the proof printed no PASS line for the journal payout');
      // The proof's own payout line is printed here, so the run's output is the
      // evidence for it and nobody has to take the verdict on trust.
      const payoutLine = (run.stdout.match(/^\s*PASS\s+xp arrives from the engine journal.*$/m) || [''])[0].trim();
      if (payoutLine) process.stdout.write('  proof: ' + payoutLine + '\n');
    } else {
      // The office the proof needs is not there. A check that was not run is
      // a failed check.
      check('the proof process exited 0', false, 'the isolated office never came up');
      check("the proof's own output contains 'shift layer verified'", false,
        'the isolated office never came up');
      check("the proof's own output contains a PASS line for 'xp arrives from the engine journal'",
        false, 'the isolated office never came up');
    }

    // -------------------------------------------------- the offices, measured again
    const liveAfter = await measureLive(liveToken);
    const isoAfter = cameUp ? await measureIsolated(baseUrl, isoToken) : { entries: null };
    const isoProofAfter = proofEntries(isoAfter.entries);
    const liveProofBefore = proofEntries(liveBefore.entries);
    const liveProofAfter = proofEntries(liveAfter.entries);

    check('the live board task count is unchanged',
      liveBefore.tasks !== null && liveAfter.tasks !== null && liveBefore.tasks === liveAfter.tasks,
      countText(liveBefore.tasks) + ' -> ' + countText(liveAfter.tasks));

    // The live journal grows on its own — the office's own tick traffic adds
    // entries to it — so its total entry count is not a stable measure. What
    // must hold is that the proof left nothing of itself in it.
    const liveGained = liveProofBefore === null || liveProofAfter === null ? null :
      liveProofAfter.length - liveProofBefore.length;
    check("the live journal gained no entry mentioning '" + PROOF_TITLE + "'",
      liveGained !== null && liveGained <= 0,
      liveGained === null ? 'the live journal could not be read' :
        liveGained + ' new entries mentioning it');

    const isoGained = isoProofBefore === null || isoProofAfter === null ? null :
      isoProofAfter.length - isoProofBefore.length;
    check("the isolated journal gained an entry mentioning '" + PROOF_TITLE + "'",
      isoGained !== null && isoGained > 0,
      isoGained === null ? 'the isolated journal could not be read' :
        isoGained + ' new entr' + (isoGained === 1 ? 'y' : 'ies') + ' mentioning it');

    process.stdout.write('  live journal entries: ' +
      countText(liveAfter.entries ? liveAfter.entries.length : null) +
      '; isolated journal entries: ' +
      countText(isoAfter.entries ? isoAfter.entries.length : null) + '\n');
  } finally {
    // The office under test goes away, and its book with it.
    await stopOffice(child);
    if (scratch) {
      try { fs.rmSync(scratch, { recursive: true, force: true }); } catch (e) { /* scratch stays */ }
    }
  }
  const failed = results.filter((r) => !r.ok);
  process.stdout.write(failed.length ? '\nshift layer NOT verified\n' : '\nshift layer verified\n');
  process.exit(failed.length ? 1 : 0);
})().catch((e) => {
  process.stderr.write('ui_shift_check failed: ' + (e && e.message ? e.message : e) + '\n');
  process.exit(2);
});
