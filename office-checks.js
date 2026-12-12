'use strict';
/**
 * office-checks.js — the office's own check inventory, swept on its cadence.
 *
 * The defect this guards: the office ran exactly ONE check of itself per tick
 * — sop-consistency-check.js, which asks whether the documents still match the
 * code. The other forty-five harnesses under tools/ were run only when a
 * human remembered to run them, and two of them sat red for a day while the
 * office reported itself healthy:
 *
 *   FAIL  five capacity polls collect the session list at most once
 *   FAIL  a cache hit is not counted as a collection
 *
 * Both were real defects in the serving code — the session list was collected
 * on the reader's cadence, and a cache hit was counted as a collection. The
 * office's board said nothing was wrong, because the office's health was one
 * check.
 *
 * This module is the office's answer. It owns two things:
 *
 *   - the INVENTORY: every file under tools/ is either swept by the office or
 *     excluded with a reason. There is no third state, so a harness that is
 *     added and not declared is a defect the inventory check finds.
 *   - the sweep: the inventory runs on the office's own cadence, not on a
 *     reader's. A sweep costs a subprocess per harness, so it belongs to the
 *     office's clock; the state block reads the last sweep's verdict and
 *     never waits for one.
 *
 * Two rules follow from the office's own:
 *
 *   - A check that did not run is a red check, never an unrun one. A harness
 *     that times out, crashes or cannot start is reported as failed.
 *   - The inventory is the guardrail, so it may not rot: tools/office_checks_test.js
 *     holds both directions — a file under tools/ that is neither swept nor
 *     excluded, and a file that is both.
 *
 * The sweep runs one harness at a time and never blocks the office's event
 * loop: the office answers a reader while it is verifying itself.
 */

const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
// The office has one owner of its paths.
const { OFFICE_ROOT, STATE_DIR, IS_THE_OFFICE } = require('./office-paths');

const TOOLS_DIR = path.join(OFFICE_ROOT, 'tools');

/**
 * The file that says a sweep is running, and which process is running it.
 *
 * Two sweeps at once are worse than no sweep: the harnesses share their
 * scratch directories, so the second sweep's harness writes over the first
 * one's evidence and reports a red that is not a defect. The office has seen
 * exactly that — `activity_journal_test.js` came back red while a second
 * sweep was running the same harness on the same scratch directory, and green
 * on its own. A false red is worse than a missing check, because the office
 * would go and fix a harness that was never broken.
 *
 * So the sweep is taken under a lock: the first sweep takes it, the second
 * one does not run. A lock whose holder is gone (a sweep that was killed) is
 * taken over, because the check the office owes is the one that runs.
 */
const LOCK_FILE = path.join(STATE_DIR, 'check-sweep.lock');

/**
 * Is a process still running?
 *
 * A pid that cannot be signalled is gone — unless the refusal was EPERM,
 * which says the process is there and belongs to somebody else. Treating
 * EPERM as "gone" would let a second sweep stomp a running one, which is
 * the failure this lock exists to prevent.
 */
function isAlive(pid) {
  if (!pid || pid === process.pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === 'EPERM';
  }
}

/**
 * Take the sweep lock, or say that somebody else holds it.
 *
 * Returns true when the lock is ours. A lock file left behind by a dead
 * sweep is taken over — the check the office owes is the one that runs.
 */
function acquireSweepLock() {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      fs.writeFileSync(LOCK_FILE, String(process.pid), { flag: 'wx' });
      return true;
    } catch (e) {
      if (e.code !== 'EEXIST') return true; // the lock cannot be written: the sweep runs unguarded
      let held = 0;
      try {
        held = Number(fs.readFileSync(LOCK_FILE, 'utf8').trim());
      } catch (_) {
        held = 0;
      }
      if (isAlive(held)) return false;
      // The holder is gone: the lock is stale and may be taken.
      try {
        fs.unlinkSync(LOCK_FILE);
      } catch (_) {
        /* another sweep took it first */
      }
    }
  }
  return false;
}

/** Give the lock back, so the next sweep may run. */
function releaseSweepLock() {
  try {
    if (Number(fs.readFileSync(LOCK_FILE, 'utf8').trim()) === process.pid) fs.unlinkSync(LOCK_FILE);
  } catch (e) {
    /* the lock is already gone */
  }
}

/** How often the office sweeps its own checks. */
const SWEEP_INTERVAL_MS = 15 * 60 * 1000;
/** How long one harness may take before the sweep calls it a failure. */
const CHECK_TIMEOUT_MS = 120000;
/** How long the office waits before a sweep that a stop held up. */
const RETRY_AFTER_STOP_MS = 60000;

/**
 * The mark a sweep leaves on everything it runs.
 *
 * A harness may start an office of its own. If that office were the office,
 * it would sweep the checks, and one of those harnesses would start an
 * office, and the recursion would not end: on 2026-12-03 it ran nine
 * harnesses at once until the unit's own timeout killed it. The mark says
 * "this process tree belongs to a sweep", so an office started under a sweep
 * never starts one. It is set here and read here, and nothing else has to
 * know about it.
 */
const SWEEP_MARK = 'AGENCY_CHECK_SWEEP';

/**
 * Whether this process may sweep the office's checks.
 *
 * Two answers, and both are needed. The office keeps its book in
 * `<root>/state`; a copy that was given a state directory of its own is a
 * scratch copy, not the office. And a process that was started under a sweep
 * is that sweep's own work, whatever state directory it was given.
 */
function maySweep() {
  return IS_THE_OFFICE && !process.env[SWEEP_MARK];
}

/**
 * Every harness the office runs on itself, and what each one guards.
 *
 * The office sweeps these on its cadence. A harness that is not here is
 * either in EXCLUDED, with a reason, or it is a defect the inventory check
 * reports.
 */
const INVENTORY = [
  { file: 'acceptance_authority_test.js', guards: 'the acceptance path names its own verifier' },
  { file: 'activity_journal_test.js', guards: 'the permanent journal is appended, never rewritten' },
  { file: 'agency_isolation_test.js', guards: "one office's sessions are not another's" },
  { file: 'agency_rules_test.js', guards: 'the board rules' },
  { file: 'agency_state_merge_test.js', guards: 'the board state merges without loss' },
  { file: 'agency_state_test.js', guards: 'the board state' },
  { file: 'agency_transition_test.js', guards: 'the status lanes' },
  { file: 'api_trust_boundary_test.js', guards: 'a refused triage writes nothing and a decision is attributed to the caller' },
  { file: 'autonomy_api_test.js', guards: 'the autonomy API surface' },
  { file: 'autonomy_budget_test.js', guards: 'the step budget of a tick' },
  { file: 'body_cap_test.js', guards: 'the request body cap' },
  { file: 'bridge_test.js', guards: 'the interoffice bridge over a scratch exchange' },
  { file: 'briefing_test.js', guards: "the owner's briefing" },
  { file: 'budget_read_failure_test.js', guards: 'a read that fails says so' },
  { file: 'budget_report_test.js', guards: 'the budget report' },
  { file: 'capacity_poll_test.js', guards: 'a poll does not spawn a collection' },
  { file: 'client_channel_test.js', guards: 'the owner channel' },
  { file: 'comm_orchestrator_test.js', guards: 'the comm orchestrator governs conversations, turns and caps' },
  { file: 'criteria_authority_test.js', guards: 'the acceptance checklist is written by the roles that may accept' },
  { file: 'daily_watch_test.js', guards: 'the daily watch' },
  { file: 'decision_task_test.js', guards: 'a task carries the decision that changed it' },
  { file: 'deliverable_ref_check.js', guards: 'a deliverable ref resolves' },
  { file: 'e2e_ecosystem_test.js', guards: 'the employee ecosystem end to end over fakes' },
  { file: 'ecosystem_test.js', guards: 'the ecosystem communication layer over fakes' },
  { file: 'interoffice_test.js', guards: 'the interoffice leg this office owns' },
  { file: 'live_payload_test.js', guards: 'the live payload the console reads' },
  { file: 'meetings_test.js', guards: 'the meetings workflow over fakes' },
  { file: 'memory_store_test.js', guards: 'the memory store enforces namespace ownership and audit' },
  { file: 'metrics_scope_test.js', guards: 'the metrics route answers about the project it was asked for' },
  { file: 'model_router_test.js', guards: 'the model ladder' },
  { file: 'office_checks_test.js', guards: 'the inventory accounts for every file under tools/' },
  { file: 'office_context_test.js', guards: 'the office context names this office and its peers' },
  { file: 'office_paths_test.js', guards: 'the office has one owner of its paths' },
  { file: 'opencode_bridge_test.js', guards: "a new employee session is filed in the office's own tree" },
  { file: 'owner_message_test.js', guards: "the owner's message reaches the office" },
  { file: 'own_session_tree_test.js', guards: 'the office observes only its own tree' },
  { file: 'phase_role_test.js', guards: 'the phase roles' },
  { file: 'project_pipeline_test.js', guards: 'the project pipeline' },
  { file: 'provider_availability_test.js', guards: "the provider's availability" },
  { file: 'provider_verdict_test.js', guards: "the provider's verdict" },
  { file: 'queue_check.js', guards: 'a tick no provider can serve is parked as owed work' },
  { file: 'read_path_purity_test.js', guards: 'a read does not write' },
  { file: 'restart_service_test.js', guards: 'the restart tool' },
  { file: 'role_attribution_test.js', guards: "a role's spend is attributed to it" },
  { file: 'role_spend_day_boundary_test.js', guards: "the day's spend boundary" },
  { file: 'service_drift_check.js', guards: 'the office serves the code in its tree' },
  { file: 'site_profile_test.js', guards: 'the site profile' },
  { file: 'stalled_delegation_test.js', guards: 'the liveness check acts once' },
  { file: 'state_migration_test.js', guards: 'a legacy board on disk is migrated once and never rewritten' },
  { file: 'static_files_test.js', guards: 'the console serves its own assets and nothing else' },
  { file: 'task_attachment_test.js', guards: "a task's attachment" },
  { file: 'task_authority_test.js', guards: 'the task write path consults its caller' },
  { file: 'task_citation_check.js', guards: 'a document cites no task id the board cannot resolve' },
  { file: 'task_id_test.js', guards: 'the same work mints the same task id' },
  { file: 'test_state_test.js', guards: 'the test state' },
  { file: 'tick_board_view_test.js', guards: 'the board a tick reads: the gate a phase holds, and the reason a delivery came back' },
  { file: 'trello_sync_test.js', guards: 'the Trello mirror reconciles idempotently' },
  { file: 'token_collection_count_test.js', guards: 'a cache hit is not a collection' },
  { file: 'token_savings_test.js', guards: 'the savings report' },
  { file: 'tool_auth_test.js', guards: "a tool's authorisation" },
  { file: 'ui_degraded_check.js', guards: 'the degraded console' },
  { file: 'ui_shift_gate_check.js', guards: 'the objective gate' },
  { file: 'ui_shift_check.js', guards: 'the shift layer' },
  { file: 'vocabulary_test.js', guards: 'the vocabulary' },
];

/**
 * The files under tools/ the office does not sweep, and why.
 *
 * An exclusion without a reason is a gap with no name, so a reason is
 * required: the inventory check reports one that is missing.
 */
const EXCLUDED = [
  { file: 'agency_credentials.js', reason: 'the credential CLI; an operator runs it, and it writes the credential store' },
  { file: 'chat_compression_test.js', reason: 'a probe that measures the compression path; it has no verdict to read' },
  { file: 'mcp_acceptance.js', reason: 'the MCP path of the browser acceptance; it needs the playwright MCP server, so it is not a background check' },
  { file: 'permission_stuck_check.js', reason: 'a read-only probe against a live opencode server; an operator runs it, and it has no self-contained verdict' },
  { file: 'reap-orphan-mcp.js', reason: 'the orphan-MCP watchdog/reaper; it can signal processes with --apply, so the office does not run it against itself' },
  { file: 'slack.js', reason: 'a Slack helper for office agents; it posts messages and reads channel history, but it is not a check' },
  { file: 'trello_sync.js', reason: 'the Trello sync CLI; an operator runs it, and it writes to Trello' },
  { file: 'task_evidence.js', reason: 'the tool that attaches evidence to a task; an operator runs it, and it writes to the office' },
  { file: 'probe_models.js', reason: 'a probe of the model ladder; it has no verdict to read' },
  { file: 'restart_service.js', reason: 'the restart tool; it restarts the office, so the office does not run it against itself' },
  { file: 'sop-consistency-check.js', reason: 'the server runs it every tick, so the sweep does not run it twice' },
  { file: 'test-state.js', reason: 'the helper the test-state harness uses' },
  { file: 'ui_browser.js', reason: 'the browser helper the UI harnesses use' },
  { file: 'ui_screens.js', reason: 'the screen definitions the UI harnesses share' },
  { file: 'ui_shift_proof.js', reason: 'the proof helper the shift harness uses' },
  { file: 'ui_verify.js', reason: 'the browser sweep; a UI change is accepted on a browser check through the playwright MCP server, not on a background sweep' },
];

/** The last completed sweep, and the sweep in flight. */
let last = null;
let sweeping = false;
let sweepStartedAt = 0;
let cutShort = false;

/**
 * The process groups the sweep has started, and how to take one down.
 *
 * A harness runs in a group of its own, so a timeout can kill the office the
 * harness started and not only the harness. The groups that are still alive
 * are remembered here, because the office may be stopped while a check is in
 * flight: a check that outlives the office it was run by is an orphan.
 */
const liveGroups = new Set();

function killGroup(pid, signal) {
  if (!pid) return;
  try {
    process.kill(-pid, signal);
  } catch (e) {
    // The group is gone already: there is nothing left to kill.
  }
}

process.on('exit', () => {
  for (const pid of liveGroups) killGroup(pid, 'SIGKILL');
  liveGroups.clear();
});

/**
 * Run one harness and read its verdict.
 *
 * The exit code is the verdict: a harness that reports in its own words
 * (interoffice_test.js prints "interoffice tests pass") is green when it
 * exits 0 and red when it does not. A harness that answers in the office's
 * own words also says how many assertions it passed, and that count is
 * carried in the report.
 *
 * The harness runs in a process group of its own, because a harness that
 * times out is a red check but killing the harness is not enough: a harness
 * that started an office of its own leaves that office running. The group is
 * taken down whole, so a timed-out check leaves nothing behind.
 */
function runOne(entry) {
  return new Promise((resolve) => {
    const file = path.join(TOOLS_DIR, entry.file);
    const started = Date.now();
    const child = execFile('node', [file], {
      cwd: OFFICE_ROOT,
      encoding: 'utf8',
      timeout: CHECK_TIMEOUT_MS,
      maxBuffer: 16 * 1024 * 1024,
      detached: true,
      // The harness carries the sweep's mark, so an office the harness starts
      // is the sweep's own work and never starts a sweep of its own.
      env: { ...process.env, [SWEEP_MARK]: '1' },
    }, (err, stdout, stderr) => {
      // A harness that died takes its tree with it. A harness that exited
      // cleanly is left alone: it cleaned up after itself, and a group id
      // that has just been released may already belong to somebody else.
      if (err) killGroup(child.pid, 'SIGKILL');
      liveGroups.delete(child.pid);
      const out = `${stdout || ''}${stderr || ''}`;
      let code = 0;
      if (err) {
        code = typeof err.code === 'number' ? err.code : 1;
        if (err.killed || err.signal) code = 1;
      }
      const m = out.match(/(\d+) passed, (\d+) failed/);
      const passed = m ? Number(m[1]) : null;
      const failed = m ? Number(m[2]) : null;
      // A harness that did not answer is a red check, never an unrun one: a
      // timeout, a crash and an empty answer are all failures.
      const red = code !== 0 || (failed !== null && failed > 0) || (passed === null && !out.trim());
      // The row says HOW the check failed, so a reader of the report is not
      // left to guess: the exit code is the harness's own verdict, and the
      // kill flag says the child never came back at all.
      resolve({
        check: entry.file,
        guards: entry.guards,
        passed,
        failed,
        code,
        killed: Boolean(err && err.killed),
        status: red ? 'red' : 'green',
        ms: Date.now() - started,
      });
    });
    if (child.pid) liveGroups.add(child.pid);
  });
}

/**
 * Sweep the inventory.
 *
 * The sweep is cut short when the office is stopping: the queue harness is
 * red in the restart window, and half a sweep proves nothing either way.
 */
async function sweep(run = runOne, shouldPause = () => false, onRow = null) {
  const started = Date.now();
  const rows = [];
  for (const entry of INVENTORY) {
    if (shouldPause()) return { interrupted: true, at: started, ms: 0, checks: 0, passed: 0, failed: 0, red: [], rows: [] };
    const row = await run(entry);
    rows.push(row);
    // The row is reported as it lands, so a sweep that is interrupted still
    // says what it found up to the interruption.
    if (typeof onRow === 'function') onRow(row);
  }
  const red = rows.filter((r) => r.status === 'red');
  const passed = rows.reduce((a, r) => a + (r.passed === null ? 0 : r.passed), 0);
  const failed = rows.reduce((a, r) => a + (r.failed === null ? (r.status === 'red' ? 1 : 0) : r.failed), 0);
  return {
    interrupted: false,
    at: Date.now(),
    ms: Date.now() - started,
    checks: rows.length,
    passed,
    failed,
    red,
    rows,
  };
}

/** Every file under tools/ — the office's whole check surface. */
function toolFiles() {
  try {
    return fs.readdirSync(TOOLS_DIR).filter((f) => f.endsWith('.js')).sort();
  } catch (e) {
    return [];
  }
}

/**
 * What the inventory accounts for, and what it does not.
 *
 * `neither` is a file the office neither sweeps nor explains, and `both` is
 * a file it sweeps and excludes at the same time. Both are defects in the
 * guardrail, not in the code under it.
 */
function coverage() {
  const files = toolFiles();
  const swept = new Set(INVENTORY.map((e) => e.file));
  const excluded = new Set(EXCLUDED.map((e) => e.file));
  return {
    files,
    neither: files.filter((f) => !swept.has(f) && !excluded.has(f)),
    both: files.filter((f) => swept.has(f) && excluded.has(f)),
    unknownSwept: INVENTORY.map((e) => e.file).filter((f) => !files.includes(f)),
    unknownExcluded: EXCLUDED.map((e) => e.file).filter((f) => !files.includes(f)),
    reasonless: EXCLUDED.filter((e) => !e.reason || !String(e.reason).trim()).map((e) => e.file),
  };
}

/** The verdict the state block reads: the last sweep, and the sweep in flight. */
function status() {
  if (sweeping) return { phase: 'sweeping', startedAt: sweepStartedAt, checks: INVENTORY.length };
  if (last) return { ...last, phase: cutShort ? 'cut short' : 'swept' };
  return { phase: 'not run' };
}

/** One line for the tick's state block: what the office's own checks say. */
function verdictLine(v = status()) {
  if (!v || v.phase === 'not run') return 'not run yet (the office has not swept its checks)';
  if (v.phase === 'sweeping') return `sweeping (started ${ageText(v.startedAt)}; the verdict is not in yet)`;
  if (v.phase === 'cut short') return 'the last completed sweep stands (a sweep was cut short by a stop)';
  return `${v.checks} checks, ${v.passed} passed, ${v.failed} failed (swept ${ageText(v.at)}, took ${Math.round(v.ms / 1000)}s)`;
}

/** The red rows, one line, so a tick can see which check to fix. */
function redLine(v = status()) {
  if (!v || !v.red || !v.red.length) return null;
  return v.red
    .map((r) => {
      if (r.passed !== null) return `${r.check} (${r.passed} passed, ${r.failed} failed)`;
      // A check that did not answer still failed in a way worth naming: it
      // was killed, or it said no with an exit code, or it said nothing.
      if (r.killed) return `${r.check} (killed, did not answer)`;
      if (r.code) return `${r.check} (exited ${r.code})`;
      return `${r.check} (did not answer)`;
    })
    .join(' | ');
}

/**
 * One line for the owner: the office's own health, in the office's words.
 *
 * The owner reads the daily briefing, not the tick's state block, so this is
 * how a red check reaches them. The module that owns the checks owns the
 * words that describe them: the briefing only prints this line.
 *
 * A sweep that has not run is not a green sweep, and a sweep in flight has
 * no verdict yet. Both say so, because a check that did not run is a failed
 * check, never a silent one.
 */
function healthLine(v = status()) {
  const red = redLine(v);
  if (red) {
    return `⛔ The office's own check is red: ${red} — the named check is the defect; the office fixes the code it guards, never the check.`;
  }
  const phase = (v && v.phase) || 'not run';
  const marker = (phase === 'swept' || phase === 'cut short') ? '✓' : '⚠️';
  return `${marker} The office's own checks: ${verdictLine(v)}`;
}

function ageText(at) {
  const mins = Math.floor((Date.now() - at) / 60000);
  if (mins <= 0) return 'just now';
  return `${mins} min ago`;
}

/**
 * One sweep pass, taken under the lock.
 *
 * The lock is taken here and given back here, so every caller of a sweep —
 * the office's own cadence and the operator's command — behaves the same way
 * and no caller can hold the lock without sweeping.
 *
 * Returns `{ skipped: true }` when another sweep holds the lock, and
 * `{ skipped: false, verdict }` when this process ran the sweep.
 */
async function sweepPass(runOne, shouldPause) {
  if (!acquireSweepLock()) return { skipped: true };
  try {
    const verdict = await sweep(runOne, shouldPause);
    return { skipped: false, verdict };
  } finally {
    releaseSweepLock();
  }
}

/**
 * Start the sweep on the office's cadence.
 *
 * `shouldPause` is the office's own answer to "is the office stopping?" — the
 * module does not know where the kill switch lives, because the switch has
 * one owner.
 *
 * One timer, re-armed after every pass: a sweep that a stop held up is
 * retried shortly, and a sweep that ran is followed by a whole cadence of
 * quiet. A chain of timers would leave the office holding one retry per
 * missed cadence, which is a way of running the same sweep many times.
 */
function startCheckSweeper(opts) {
  // Only the office sweeps its own checks. A scratch copy of the office keeps
  // its book somewhere else, and a process that was started under a sweep is
  // the sweep's own work. Either way, a sweep started there would start
  // harnesses, and one of those harnesses starts an office, and that office
  // would sweep the checks: the recursion does not end.
  if (!maySweep()) return null;
  const shouldPause = (opts && opts.shouldPause) || (() => false);
  const tick = makeSweepTick(setTimeout, runOne, shouldPause);
  // The office serves first and verifies itself after: a reader never waits
  // for the office to check itself.
  setTimeout(tick, 1000);
  return tick;
}

/**
 * The sweep cadence, with the timer as a seam.
 *
 * `schedule` is the timer the cadence arms, and it is a seam so a test can ask
 * whether the next pass is armed without waiting a whole cadence for it. The
 * cadence arms the next pass on every path — a pass that ran, a pass that was
 * skipped because another sweep holds the lock, a pass that was cut short —
 * because a cadence that returns early stops the office sweeping for the rest
 * of the process's life.
 */
function makeSweepTick(schedule, run, shouldPause) {
  const tick = async () => {
    let wait = SWEEP_INTERVAL_MS;
    if (sweeping) {
      wait = RETRY_AFTER_STOP_MS;
    } else if (shouldPause()) {
      // The office is stopping: the last completed sweep stands, and the
      // sweep tries again shortly rather than once a whole cadence.
      wait = RETRY_AFTER_STOP_MS;
    } else {
      sweeping = true;
      sweepStartedAt = Date.now();
      try {
        // The office's own sweep and an operator's sweep must not run at the
        // same time: they share the harnesses' scratch directories, and the
        // second one reports reds that are not defects. The lock is the same
        // one the operator command takes.
        const pass = await sweepPass(run, shouldPause);
        if (pass.skipped) {
          // Another sweep holds the lock. This pass is skipped and the next
          // one is armed shortly: a sweep that could not take the lock must
          // not stop the office sweeping altogether.
          wait = RETRY_AFTER_STOP_MS;
        } else if (pass.verdict.interrupted) {
          cutShort = true;
        } else {
          last = pass.verdict;
          cutShort = false;
        }
      } catch (e) {
        last = {
          at: Date.now(), ms: 0, checks: INVENTORY.length, passed: 0, failed: INVENTORY.length,
          red: [{ check: 'the sweep itself', guards: '', passed: null, failed: null, status: 'red' }],
          rows: [],
        };
        cutShort = false;
      } finally {
        sweeping = false;
      }
    }
    schedule(tick, wait);
  };
  return tick;
}

/**
 * Sweep the inventory once, from the shell, and say what it found.
 *
 * The office sweeps on its own cadence inside the server, and the state block
 * reads the last sweep's verdict. That cadence is not a command an operator
 * can run, so a tick that needed the verdict could not have one — the office
 * reported "not run yet" and nothing could be done about it until the next
 * sweep came round on its own.
 *
 * This is that command:
 *
 *   AGENCY_STATE_DIR=<office state dir> node office-checks.js
 *
 * It runs the same sweep the timer runs, prints the verdict and the red rows,
 * and exits non-zero when a check is red — so it is usable as a gate as well
 * as a report. It refuses to run anywhere but the office itself, and it
 * refuses under a sweep: a sweep that started another sweep would never end.
 */
async function sweepOnce() {
  if (!maySweep()) {
    const why = process.env[SWEEP_MARK]
      ? 'this process is a sweep; a sweep does not start a sweep'
      : 'this is not the office (the state directory is not the office\'s own)';
    process.stderr.write(`refusing to sweep: ${why}.\n`);
    process.exitCode = 2;
    return;
  }
  const pass = await sweepPass(runOne, () => false, (row) => {
    const mark = row.status === 'red' ? 'RED ' : 'ok  ';
    console.log(`  ${mark}${row.check} | ${row.passed} passed, ${row.failed} failed | ${row.guards}`);
  });
  if (pass.skipped) {
    process.stderr.write('refusing to sweep: another sweep is running. Two sweeps at once share the harnesses\' scratch directories and report reds that are not defects.\n');
    process.exitCode = 2;
    return;
  }
  const v = pass.verdict;
  last = v;
  console.log(verdictLine(v));
  const red = redLine(v);
  if (red) console.log(`\nred: ${red}`);
  process.exitCode = v.red.length ? 1 : 0;
}

if (require.main === module) {
  sweepOnce().catch((e) => {
    console.error(`the sweep failed: ${e && e.message}`);
    process.exitCode = 1;
  });
}

module.exports = {
  OFFICE_ROOT,
  TOOLS_DIR,
  SWEEP_INTERVAL_MS,
  RETRY_AFTER_STOP_MS,
  CHECK_TIMEOUT_MS,
  SWEEP_MARK,
  INVENTORY,
  EXCLUDED,
  maySweep,
  runOne,
  sweep,
  sweepPass,
  makeSweepTick,
  acquireSweepLock,
  releaseSweepLock,
  sweepOnce,
  coverage,
  status,
  verdictLine,
  redLine,
  healthLine,
  startCheckSweeper,
};
