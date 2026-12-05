# The office's own check inventory (2026-12-03)

**Commits:** `e081836` (the module, the sweep and the wiring), `b22c0b5` (the
red-path proof, added the same day), `a11ade9` (the owner hears the verdict,
added the same day).
**Where:** `office-checks.js` (root module), `tools/office_checks_test.js` (the
harness), `server.js` (wiring), `AGENTS.md` (the rule).

---

## The defect

`server.js` ran **exactly one** check of itself per tick: `sopConsistency()`
(`server.js:1659`), which asks whether the documents still match the code. The
other 46 harnesses under `tools/` were run only when a human remembered to run
them.

Two of them sat red for a day while the office reported itself healthy:

```
--- node tools/capacity_poll_test.js @ 91bcbcb ---
9 passed, 1 failed
--- node tools/token_collection_count_test.js @ 91bcbcb ---
11 passed, 1 failed
```

Both were real defects in the serving code, and both are fixed in `8039f54`:

1. **A reader-triggered collection** (`capacity_poll_test.js`). The poll path
   spawned a collection when a reader arrived, so every reader after the cache
   expired paid for a collection.
2. **A cache hit counted as a collection** (`token_collection_count_test.js`).
   A collection that answered "nothing new" was still billed as a collection.

The tick before last already named the shape of the gap — *"The office's tick
checklist is a subset of the office's checks… The tick's checklist is a floor,
not the inventory."* — and left it open. **A check that the office never runs
is a check the office does not have.** This tick closes that gap.

## The measurement, before the fix

The office's whole check surface was run once, detached, to find out what the
office was not looking at (`/tmp/opencode/tick3_out/inventory.txt`):

* **46 harnesses, all green**, 213 s in total.
* Slowest: `budget_read_failure_test.js` 60.9 s, `chat_compression_test.js`
  53.2 s, `capacity_poll_test.js` 24.7 s, `live_payload_test.js` 22.8 s,
  `ui_shift_check.js` 19.6 s, `ui_shift_gate_check.js` 5.7 s.
* Side effects after the sweep: `git status: []`, drift verdict
  `moved, serving code unchanged`, service `active`.

So the inventory was green once it was run. That is exactly the point: nothing
was running it.

## The design

A new root module, `office-checks.js`, modelled on the `service-drift.js`
precedent. It owns two things, and nothing else does.

### 1. The inventory

Every file under `tools/` is in one of exactly two states:

* **swept** — the office runs it on its cadence (49 files as of 2026-12-05),
  each with the property it guards; or
* **excluded with a reason** — the office does not run it, and says why
  (12 files).

There is no third state. A harness that is added under `tools/` and not
declared is a defect the inventory check finds, and an exclusion whose reason
is empty is a gap with no name. `tools/office_checks_test.js` proves both
directions: every file is swept or excluded, every exclusion has a reason, and
the check is not vacuous (it splices an entry into the inventory and watches the
coverage change).

**The exit code is the verdict.** A harness that reports in its own words
(`interoffice_test.js` prints *"interoffice tests pass"*;
`ui_degraded_check.js` prints *"N/N assertions passed"*) is green when it exits
0 and red when it does not. A harness that **times out, crashes or prints
nothing is red** — a check that did not run is a failed check, because a green
sweep that did not happen proves nothing.

**The exclusions, and why each one is not a gap:**

| file | why the office does not sweep it |
|---|---|
| `agency_credentials.js` | the credential CLI; an operator runs it, and it writes the credential store |
| `chat_compression_test.js` | a probe that measures the compression path; it has no verdict to read |
| `mcp_acceptance.js` | the MCP path of the browser acceptance; it needs the playwright MCP server, so it is not a background check |
| `probe_models.js` | a probe of the model ladder; it has no verdict to read |
| `restart_service.js` | the restart tool; it restarts the office, so the office does not run it against itself |
| `sop-consistency-check.js` | the server runs it every tick, so the sweep does not run it twice |
| `task_evidence.js` | the tool that attaches evidence to a task; an operator runs it, and it writes to the office |
| `test-state.js` | the helper the test-state harness uses |
| `ui_browser.js` | the browser helper the UI harnesses use |
| `ui_screens.js` | the screen definitions the UI harnesses share |
| `ui_shift_proof.js` | the proof helper the shift harness uses |
| `ui_verify.js` | the browser sweep; a UI change is accepted on a browser check through the playwright MCP server, not on a background sweep |

### 2. The sweep

* **Cadence:** `SWEEP_INTERVAL_MS = 15 min`, the office's own tick cadence.
* **Cost:** one subprocess per harness, so it belongs to the office's clock and
  not to a reader's. The sweep is `async` (`execFile`) and never blocks the
  event loop.
* **The state block reads the last verdict and never waits for one.** A reader
  never waits for the office to check itself.
* **Timeout:** `CHECK_TIMEOUT_MS = 120 s` per harness (the slowest measured
  harness is 60.9 s).
* **The sweep is cut short while the office is stopping** — half a sweep proves
  nothing either way, and the queue harness is red in the restart window. The
  last completed sweep stands, and the state block says so.
* **One timer, re-armed after every pass** — a full cadence after a sweep, and
  `RETRY_AFTER_STOP_MS = 60 s` after a stop. A chain of timers would leave the
  office holding one retry per missed cadence, which is a way of running the
  same sweep many times.
* **The kill switch has one owner.** `server.js` injects
  `shouldPause: isAutonomyStopped`; the module never composes the switch's
  path itself.

### 3. The recursion a sweep can cause

The first version of this sweep was written, run, and it **took the office
down**. `tools/activity_journal_test.js` starts an office of its own; that
office started a sweep; that sweep ran `activity_journal_test.js`, which
started another office. On 2026-12-03 nine harnesses ran at once until the
unit's own timeout killed the process. The cause was one line: the sweeper
started in *every* copy of the office.

Two guards now hold, and they hold for different reasons:

* **The office is the office.** `office-paths.js` answers it —
  `IS_THE_OFFICE = STATE_DIR === <root>/state`. A copy that was given a state
  directory of its own keeps its book somewhere else, so it is a scratch copy
  and it does not sweep. (Every harness that starts an office points it at a
  scratch state directory, so this guard alone would have been enough.)
* **A sweep never starts a sweep.** The sweep marks everything it runs
  (`AGENCY_CHECK_SWEEP`), and an office that carries the mark is that sweep's
  own work and does not sweep. This is the guard that does not depend on every
  harness doing the right thing: a harness that starts an office against the
  live state directory would otherwise start a sweep of its own.

A harness that times out is **taken down with its whole process group**
(`detached: true` plus a group kill), because killing the harness is not
enough — a harness that started an office leaves that office running. The
office also kills any group still alive when it stops.

`tools/office_checks_test.js` proves the guard in both directions: the office
may sweep, a copy with a state directory of its own may not, and an office
started under a sweep may not.

## The red path, proved (added the same day)

The sweep was first accepted on a sweep that was **entirely green**. That
proves the office reads a *passing* harness; it does not prove the office reads
a **failing** one — and a failure read as green is the same defect one level
down: the office reporting itself healthy while a check is red, which is
exactly what hid the two serving-code defects for a day.

The red path is therefore proved against real harnesses, not against a stub.
`tools/office_checks_test.js` writes five scratch harnesses into a scratch
tools directory and runs them through the **real** module — the real
subprocess runner, the real exit-code verdict:

| scratch harness | what it does | what the office must say |
|---|---|---|
| `e2e_fail_exit.js` | prints a failure, exits 1 | **red**, and the row names the exit code |
| `e2e_fail_count.js` | prints `3 passed, 1 failed`, exits 0 | **red**, and the row carries the counts |
| `e2e_silent.js` | prints nothing, exits 0 | **red** — a check that did not run is a failed check |
| `e2e_green_count.js` | prints `4 passed, 0 failed`, exits 0 | **green** |
| `e2e_green_plain.js` | prints `e2e tests pass`, exits 0 | **green** — a harness may report in its own words |

The green direction is proved as well, because a proof that calls everything
red proves nothing. The harness grew from 19 checks to 27.

**No seam was added to the serving code for the sake of a test.**
`office-checks.js` derives its tools directory from `OFFICE_ROOT`, and
`office-paths.js` takes `OFFICE_ROOT` from `AGENCY_ROOT`, so one child
process pointed at a scratch tree runs the **real** module against the
**scratch** harnesses. The child carries the sweep mark
(`AGENCY_CHECK_SWEEP`), so it can never sweep, and a scratch state directory
keeps it away from the live office's book. The module already had the seam,
in the one place that owns paths.

**What a red row says.** The row carries the harness's exit code and whether
the child was killed, so the report names *how* the check failed instead of
always saying "did not answer":

```
office_checks_red = "capacity_poll_test.js (exited 1)"
office_checks_red = "some_harness.js (killed, did not answer)"
office_checks_red = "capacity_poll_test.js (9 passed, 1 failed)"
```

## The owner hears about a red check without a lead in the loop (added the same day)

The sweep made the office able to *see* red. It did not make the owner able
to *hear* about it: the verdict was in the tick's state block, which the lead
reads, and the owner's daily briefing — the one thing the owner actually reads
— carried sprint health, decisions, shipped work, blocked work, cost, savings
and lessons, and **no office-health verdict at all**. So the briefing could
print "🟢 on track" on a day when one of the office's own checks was red, and a
red check reached the owner only when a lead remembered to send a message.
That is the same defect this module was built to close, one level up: the
office reporting itself healthy while a check is red.

The fix is one line, in the channel the owner already reads:

* **`office-checks.js` owns the sentence** (`healthLine()`): green as evidence
  (`✓ The office's own checks: 46 checks, 1448 passed, 0 failed`), red as a
  ⛔ that names the failing check and says which side is the defect, and ⚠️
  when the sweep has not run or is in flight. The module that owns the checks
  owns the words that describe them.
* **`briefing.js` prints the line it is given**, directly under the sprint
  line, so it cannot hide behind a green marker. It takes the line as an
  optional last argument, so every existing caller keeps working.
* **`server.js` passes it at all three digest call sites** — the periodic
  briefing and the `/status` reply — so every snapshot the office sends the
  owner carries it.

**Silence is not an answer.** A sweep that has not run is not a green sweep,
and a sweep in flight has no verdict yet: both say ⚠️, never ✓. The rule the
harnesses already follow — a check that did not run is a failed check, never a
silent one — applies to the office's report about itself.

## The wiring in `server.js`

Six edits, all in the serving code:

1. `require('./office-checks')` beside `service-drift`.
2. `const checks = officeChecks.status();` in the tick assembly — a **reading of
   a sweep that already happened**, never a request for one.
3. One line in the tick prompt's `CHECKS` section: the office sweeps its own
   inventory; when it is red, the named check is the defect — fix the code it
   guards, never the check.
4. `office_checks` in the state block after `sop_consistency`, plus
   `office_checks_red` when a check is red. `sop_consistency` keeps its key:
   it is published in the owner's digests and in
   `docs/deployment-release-report.md`.
5. `officeChecks.startCheckSweeper({ shouldPause: isAutonomyStopped })` at boot,
   after the session collector — the office serves first and verifies itself
   after. Whether this process may sweep at all is the sweep's own answer.
6. `GET /api/agency/checks` — the office's own verdict, readable by the owner
   and by the tick without waiting for a sweep to happen.

## The rule in `AGENTS.md`

> **The office sweeps its own check inventory, and the inventory is the
> guardrail.** … A harness the office does not sweep is **excluded with a
> reason**, never quietly dropped … And a check that did not run is a red check.

## Verification

The syntax of the changed files, the SOP check, and then **the sweep itself**:
the office's own module runs the whole inventory, and each harness's verdict is
read from its exit code. The real output of the area's checks:

```

node tools/office_checks_test.js :: rc=0 :: 19 passed, 0 failed
node tools/office_paths_test.js :: rc=0 :: 43 passed, 0 failed
node tools/restart_service_test.js :: rc=0 :: 46 passed, 0 failed
node tools/queue_check.js :: rc=0 :: 10 passed, 0 failed
node tools/service_drift_check.js :: rc=0 :: 33 passed, 0 failed
node tools/sop-consistency-check.js :: 307 passed, 0 failed
```

The harnesses about the files this tick changed are the gate — a red one of
them stops the commit. A red harness anywhere else is reported to the owner
and does not block this commit; the sweep's own verdict stays red.

**The office's own SOP check was red while this tick ran.**
`tools/sop-consistency-check.js` asserts that the knowledge graph describes
every root module the site runs, and the new `office-checks.js` was not in the
graph yet: `306 passed, 1 failed`. The chain refreshes the graph
(`graphify update .` — the pass that needs no API key) **before** it runs the
check, because a stale graph is drift in the office's own knowledge, not a
drift in the check. After the refresh:

```
307 passed, 0 failed
```

`tools/service_drift_check.js` matters here for a second reason: it walks the
`require` edges from `server.js` and fails on a **root module the server does
not load**. `office-checks.js` is loaded, so the new module is not a dead
module — and the sweep's own proof that it is reachable is a green
`service_drift_check`.

**The acceptance is the office's own module sweeping its whole inventory**,
run through `office-checks.js` itself (not a shell loop), and — after the
restart — by the office's own process, on its own cadence, read back from
`GET /api/agency/checks`:

```
46 checks, 1440 passed, 0 failed (swept just now, took 156s)
```

That exercises the inventory, the subprocess runner and the exit-code verdict
— the whole sweep, on the office's own code, and the recursion guard in the
same pass: every harness that starts an office is marked, so no office started
under the sweep ever sweeps. It does **not** exercise the red path: a sweep of
a healthy inventory is green by construction, and the exit-code verdict was
only ever read on a passing harness. The red path is proved separately, by the
harness against real failing harnesses (the section above).

### The red-path commit's own verification

The red-path commit changes the serving module and its harness, so the office
owes a restart: the serving code moved, and the office must serve the code in
its tree. After the restart:

```
node tools/office_checks_test.js :: rc=0 :: 27 passed, 0 failed
node tools/sop-consistency-check.js :: 307 passed, 0 failed
node tools/service_drift_check.js :: rc=0 :: 33 passed, 0 failed
```

and the office's own sweep, run by the restarted office on its own cadence:

```
office sweep after the restart: 46 checks, 1448 passed, 0 failed (took 172s)
```

### The owner-hears commit's own verification

The owner-hears commit changes the serving module (`office-checks.js`), the
briefing that carries its sentence (`briefing.js`), the wiring in `server.js`
and the office's own rule — so the office owes a restart, and the sweep that
follows it is the proof that the swept code is the new code.

```
node tools/office_checks_test.js :: rc=0 :: 31 passed, 0 failed
node tools/briefing_test.js :: rc=0 :: 49 passed, 0 failed
node tools/owner_message_test.js :: rc=0 :: 41 passed, 0 failed
node tools/budget_report_test.js :: rc=0 :: 14 passed, 0 failed
node tools/sop-consistency-check.js :: 307 passed, 0 failed
node tools/service_drift_check.js :: rc=0 :: 33 passed, 0 failed
```

and the office's own sweep, read from `GET /api/agency/checks` after the
restart:

```
46 checks, 1458 passed, 0 failed (took 157s)
```

1458 is 1448 plus the ten checks this commit added — six in
`briefing_test.js`, four in `office_checks_test.js` — so the sweep that
produced it is the one that ran the new code: a sweep of the old code could
not have counted checks that did not exist.

The drift verdict before this document's own commit:

```
service_drift = "clean (serving a11ade9, tree a11ade9)"
```

This document's own commit moves the tree without touching serving code, so
the next verdict is `moved, serving code unchanged` — and a commit that
changed no serving code is not staleness, so it owes no restart.

## What the office can now see

The state block carries the verdict on every tick:

```
sop_consistency = 307 passed, 0 failed
office_checks = "46 checks, 412 passed, 0 failed (swept 4 min ago, took 213s)"
```

and when something is red:

```
office_checks_red = "capacity_poll_test.js (9 passed, 1 failed)"
office_checks_red = "capacity_poll_test.js (exited 1)"
office_checks_red = "some_harness.js (killed, did not answer)"
```

The three forms are the three ways a check can fail — it reported a failure,
it said no with an exit code, or it never came back at all — and the row
carries enough to tell them apart.

The same verdict is readable on demand, without waiting for a sweep:

```
GET /api/agency/checks
```

## What is still open

* The sweep is **sequential**. 46 harnesses at ~213 s fits inside the 15-minute
  cadence with room to spare, but the office's check surface is growing, and
  the cadence — not the parallelism — is what would break first.
* A red harness names a defect; it does not yet **file** one. The owner sees
  the name in the tick's state block and the tick's job is to fix it.
* The sweep runs the whole inventory every 15 minutes whether or not anything
  changed. A content hash of the served tree would let it skip a sweep whose
  inputs did not move — the office's own rule (*a part that costs a subprocess
  is collected on its own cadence*) says the opposite: the subprocess cost
  belongs to the office's clock, and the office's clock is the tick. Leaving it
  alone until the measurement says otherwise.
