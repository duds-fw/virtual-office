# QA verification — role spend day boundary (proj_94v0vr)

Role: QA, Virtual Office. Date: 2026-11-27. Repo: `/home/opencode/virtual-office`.
I ran nothing. The Orchestrator ran the checks and supplied the run output quoted below; the per-script output on file is `/tmp/opencode/checkset.txt`.

The script's own labels are not the project's criteria. The mapping is stated per section.

## ac_1 — roleTokenState reports used 0 for a spend recorded on an earlier day — **met**

Assertions in `tools/role_spend_day_boundary_test.js`:
- `'another day's spend is not reported as that day's spend'` (L77-78): `other.used === 0` — the direct read of `agency.roleTokenState(ROLE, EARLIER)` for a figure stored on TODAY.
- `'the workload reports no spend for today from another day's figure'` (L145-146): `staleRole.tokenToday === 0` — the criterion's own direction (recorded on EARLIER, asked for TODAY), read through `roleTokenState`'s one exposed caller.
- supporting: `'another day's spend still names the day it was measured on'` (L79-80), `'another day's spend is stale'` (L81-82), `'another day's spend does not exhaust the cap'` (L83-84); and the fail-safe direction `'an undated figure is not reported as today's spend'` (L91-92), `'no named day means no spend is read against a cap'` (L103-104).

Implementation: `agency.js:210-226` — `roleTokenState(matrixRole, today)` computes `sameDay = hasFigure && !!today && measuredDay === today` (L215) and returns `used = sameDay ? Number(byRole[matrixRole] || 0) : 0` (L216). The day travels with the figure because `setRoleTokenUsage(map, day)` stores it (`agency.js:189-196`); `measuredDay` and `stale` are read from that store (L213, L223-224). `exhausted` follows the same equality (L221).

Non-vacuity: not tautological — the assertion compares a value the implementation produced against the figure the test stored, and it fails when the day is ignored. Not satisfiable by an absent check — the harness counts every check and exits non-zero on any failure (L47-50, L254-255); the run on file shows `39 passed, 0 failed` for this file, so no check was dropped. The file runs against an isolated state directory (L33-41), so it read the office's own engine and not a fixture. Pre-fix measurement: the same file against the pre-fix tree (`041199a`) reports **14 passed / 25 failed**, and the failure for this assertion is `another day's spend is not reported as that day's spend :: used 1000, expected 0` — the pre-fix code returned the whole 1,000 of the other day's figure as that day's spend.

Limit: the direct assertion plays the two days in the opposite order from the criterion (stored TODAY, read EARLIER); the criterion's direction is proved by the workload assertion above and by the same equality in the implementation, not by a second direct call to `roleTokenState`.

## ac_2 — assignTask gives the work when the spend over the cap belongs to an earlier day — **met**

Assertions in `tools/role_spend_day_boundary_test.js`:
- `'a role over its cap on an earlier day is given the work'` (L161-162): `assigned.ok === true` — the figure is `OVER_CAP = CAP + 1` (L57-59), recorded on EARLIER, and `assignTask(task.id, undefined, null, { today: TODAY })` must assign rather than refuse.
- `'the task is not blocked'` (L165-166) and `'no escalation is raised for the stale spend'` (L167-169): the refusal's other two effects are absent.
- the counter-case, so a weakened cap cannot satisfy the criterion: `'a role over its cap today is refused the work'` (L177-179) with reason `role_token_budget_exhausted`, `'the task is blocked with a reason'` (L182-184), `'the refusal escalates to the owner'` (L185-187).

Implementation: `agency.js:1869-1892` — `assignTask` reads `roleTokenState(t.role, opts && opts.today)` (L1877) and blocks only `if (tokenState.exhausted)` (L1878), returning `reason: 'role_token_budget_exhausted'` at L1891. `exhausted` is true only for a same-day figure (`agency.js:221`), so a figure from an earlier day leaves it false and the task continues down the staffing path. The day reaches the call: `server.js:3029` and `server.js:3014` pass `{ today: localDate() }`, the dispatcher passes it at `server.js:1502` (`dispatchBacklog` forwards `opts` to `assignTask`, `agency.js:1955`), and the watch assigns against the day it already computes (`daily-watch.js:183`).

Non-vacuity: not tautological — `assigned.ok`, the board's `status`/`blockedReason` and the escalation list are the engine's own verdict and state, read back from the board. Pre-fix measurement: the same file at `041199a` reports 14 passed / 25 failed, and the failure for this assertion is `a role over its cap on an earlier day is given the work :: {"ok":false,"reason":"role_token_budget_exhausted"...}` — the defect itself, the exact behaviour the criterion names.

## ac_3 — the workload reports each role's measurement day and whether it is stale — **met**

Assertions in `tools/role_spend_day_boundary_test.js`:
- `'the workload names the day the figure was measured on'` (L129-130): `role.tokenDay === TODAY`.
- `'the workload marks another day's figure as stale'` (L141-142): `staleRole.tokenStale === true`.
- `'the workload names the day of a stale figure'` (L143-144): `staleRole.tokenDay === EARLIER`.
- supporting cases: `'the workload says a same-day figure is not stale'` (L131-132), `'the workload reports no spend for today from another day's figure'` (L145-146), `'the workload does not call a stale figure exhausted'` (L147-148), `'the workload leaves a role with no figure alone'` (L150-153).

Implementation: `agency.js:1314-1341` — `workload(today)` reads `roleTokenState(a.matrixRole, today)` per role (L1320) and publishes `tokenDay: tokens.measuredDay` (L1332) and `tokenStale: tokens.stale` (L1333) beside `tokenToday` (L1328), `tokenCapacity` (L1329) and `tokenExhausted` (L1331); `measuredDay` and `stale` are computed at `agency.js:213, 223-224`.

Non-vacuity: not tautological — the fields are read off the roster the office returns and compared with the day the test stored. The pre-fix roster carried no `tokenDay`/`tokenStale` at all (the finding record lists them as part of the contract this file fixes, `docs/role-spend-day-boundary-2026-11-27.md:57-58`), so those comparisons could not have passed on the old tree; the workload assertions are part of the pre-fix failing set (14 passed / 25 failed). The Orchestrator's quoted excerpt carries the `roleTokenState`, `assignTask` and server-wiring failures verbatim; it does not carry a line from the workload block, so I cite the failure count and the reason rather than quote a line I do not have.

## ac_4 — the check set over tools/ runs every script to exit 0, the new file included — **met**

The run on file (`/tmp/opencode/checkset.txt`): 43 scripts, each header `=== tools/<script> (exit 0) ===`, and 1291 counted assertions passed — the 37 scripts that print a count all read `N passed, 0 failed`, and I summed those counts to 1291. `tools/role_spend_day_boundary_test.js` is one of them: `=== tools/role_spend_day_boundary_test.js (exit 0) ===` (L1351) and `39 passed, 0 failed` (L1399).

Scope: the 43 are every `*_test.js` and `*_check.js` in `tools/` (36 + 6) plus `agency_check.py`, a status reporter — the same set the previous QA verification recorded, now one script larger because the new file joined it. The six scripts that print no count (`chat_compression_test.js`, `interoffice_test.js`, `ui_degraded_check.js`, `ui_shift_check.js`, `ui_shift_gate_check.js`, `agency_check.py`) each state their verdict in their own words and exited 0 (`shift layer verified`, `objective gate verified`, `6/6 assertions passed`, `projects=54 sprints=56 tasks=207 roster=17`).

Limit: two scripts in `tools/` sit outside this set — `sop-consistency-check.js` (the office's per-tick SOP gate, `server.js:1592`) and the browser path (`ui_verify.js`, `mcp_acceptance.js`) — so "every script" here means every script the office's check set is. A separate run of the SOP checker is on file at `/tmp/opencode/sop-consistency-check.out` with `307 passed, 0 failed`; it carries the guard `no harness under tools/ reports a skipped check` (L317), which sweeps every `tools/*.js` — including the new file — and passes. Nothing on file dates that run to the fix, so I do not claim it as part of the 43.

## Evidence

The evidence is the Orchestrator's run output for the whole set (`/tmp/opencode/checkset.txt`: 43 scripts, every one exit 0, 1291 counted assertions) and for the new file alone (39 passed, 0 failed), plus the same file run against the pre-fix tree at `041199a` (14 passed, 25 failed, the failures being the defect itself). I read the implementation in `agency.js`, `server.js` and `daily-watch.js` and cited the lines that make each assertion true; the per-role budget section of the pre-existing suite (`tools/agency_rules_test.js:119-168`) was rewritten against the same day-stamped contract and passes. What the evidence does not carry, and what I do not claim: the office has no clock seam, so the day-rollover behaviour is proved by reading the code and by the day arguments the check file names (`TODAY = '2026-03-05'`, `EARLIER = '2026-03-04'`, L55-56), not by an observed midnight; and for ac_3 the pre-fix failure is cited as a count, not as a quoted line.

Verdict: 4 of 4 criteria met. The delivery may be accepted.
