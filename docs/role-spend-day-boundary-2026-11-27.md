<!-- office:board-history-record -->
# Role spend day boundary — 2026-11-27

**Project:** `proj_94v0vr` — *A day's per-role token spend must belong to the day it was measured on.*
**Task:** `task_j9pi3h` — Operations, role `devops_sre` (owner `dso`), 4 h.
**Repo:** `/home/opencode/virtual-office`.

## The claim

The office records what each role has spent in a map that carries no day stamp, so a
figure measured yesterday is read as today's.

**Source (the tree before the fix):** `agency.js` `roleTokenUsage` / `setRoleTokenUsage`
(L182-186) and `roleTokenState` (L192-203) keep the per-role figures and know nothing
about the day they were measured on. `workload()` (L1283-1300) and `assignTask()`
(L1836-1855) consume that state; `revision()` (L2717) fingerprints it. The server
records the figures from a successful collection (`server.js:1992`) and never says which
day they belong to. `localDate()` (`server.js:513`) is the office's only owner of the
local day.

**The failure:** after local midnight the map still holds yesterday's spend, until the
first successful collection of the new day. In that window `roleTokenState` reports
yesterday's spend as today's, the per-role cap reads exhausted, and `assignTask` blocks
the role's work with reason `role_token_budget_exhausted`, raises an escalation to the
owner (`recordEscalation`, `agency.js:2427`) and leaves the task `blocked`. The window is
the length of the gap to the next successful collection — and if the collections keep
failing, it is unbounded. The office's own budget guard already refuses to let a failed
read lower a role's spend (Finding 14, `docs/office-service-restart-2026-11-27.md`); the
day boundary is the same shape one step further out, in the over-strict direction: a
figure that is kept as a floor must not also be kept as *today's*.

**Expected effect:** a figure is enforced against a cap only when it names the day the
cap is for. Yesterday's spend is reported as yesterday's spend, marked stale, and does
not block today's work. Today's spend still blocks today's work, exactly as before.

**Risk:** the per-role cap is a cost control, and a control that stops enforcing is a
control that has been weakened. The mitigation is that enforcement cannot happen
without a named day: a caller that names no day reads no figure against a cap, so the
failure mode of a forgotten day is "the cap is not enforced", not "yesterday's spend is
enforced today". The wiring that names the day is part of the proof, not a comment.

**Not established:** how often the window actually occurred on this host — the office
does not count the collections that failed (an observation already on record in
`docs/office-service-restart-2026-11-27.md`, Finding 14). Not established: whether a
role was actually blocked in that window. The defect is read from the code, and the
code admits no reading in which the figure could not be yesterday's.

## The contract

`tools/role_spend_day_boundary_test.js` is the contract, and it was written **before**
the implementation. It fixes:

1. `setRoleTokenUsage(map, day)` stores the day the measurement was made on.
2. `roleTokenState(role, today)` reports `used` for `today` only, and adds
   `measuredDay` (the day the stored figure was measured on) and `stale` (whether that
   figure is demonstrably today's).
3. `exhausted` is true only for a figure that belongs to `today`.
4. `workload(today)` names the measurement's day (`tokenDay`) and its staleness
   (`tokenStale`) for every role.
5. `assignTask(taskId, agentId, caller, { today })` enforces only a same-day
   measurement.
6. `server.js` names the day it measured on and passes that day to every read and to
   every assignment — a source contract, because the office has no clock seam and a
   runtime day-rollover test would have to move the clock.

The rule the contract enforces is already the office's standing rule: *a measurement
names its period* (`AGENTS.md`). The code did not follow it.

## Division of labour (disclosed)

The Orchestrator wrote the check file and ran every check; the `devops` delegate wrote
the implementation edits, with the check file as its specification and no shell
command of its own (a shell command needs an approval that never comes in an
unattended tick). The delegate was told not to edit the check file, so the proof is
the contract the implementation was written against and not a file adjusted until it
passed.

## The proof

**`tools/role_spend_day_boundary_test.js` — 39 passed, 0 failed.** The contract file,
run against the office's own engine in an isolated state directory.

**Proved non-vacuous.** The same file run against the pre-fix tree (`agency.js`,
`server.js` at `041199a`) reports **14 passed, 25 failed** — the failures are the
defect itself, and the output is on file at `/tmp/opencode/prefix-role-spend.txt`:

- `another day's spend is not reported as that day's spend :: used 1000, expected 0`
- `a role over its cap on an earlier day is given the work :: {"ok":false,"reason":"role_token_budget_exhausted"...}`
- `the task is not blocked :: blocked :: role token budget exhausted: software_engineer used 4,000,001 of 4,000,000`
- `no escalation is raised for the stale spend :: [{"id":"esc_t2u4ia",...,"reason":"Token budget exhausted for software_engineer"...}]`
- `the workload names the day the figure was measured on :: tokenDay undefined`
- `the server assigns work against a named day :: ["task.id, body.ownerId, req.agencyCaller","body.taskId, body.ownerId, req.agencyCaller"]`

The counter-case is in the same file and holds in both runs: a role over its cap **on
today's** figure is still refused the work with `role_token_budget_exhausted`, the task
is still blocked with a reason, and the refusal still escalates to the owner. A
weakened cap cannot satisfy the contract.

**The whole check set — 44 scripts, every one exit 0.** One pass over `tools/`: every
`*_test.js` and `*_check.js`, `agency_check.py`, and `sop-consistency-check.js`. The
counted assertions total **1598** (`sop-consistency-check.js` 307, the rest 1291). The
per-script output is on file at `/tmp/opencode/checkset.txt`, the SOP checker's alone at
`/tmp/opencode/sop-consistency-check.out`. The pre-existing per-role budget section
(`tools/agency_rules_test.js:119-168`) was rewritten against the same day-stamped
contract and passes (99/0).

**Live.** The office was restarted onto the committed code with the kill switch armed
(the new process's startup tick cannot start a second tick), and the kill switch was
removed afterwards:

- boot record `state/service.json`: `2caef5b0d21f8a831baf644c0a65f919e9e9595e`, pid
  3548041, `NRestarts=0`;
- `service_drift` reads **clean (serving 2caef5b, tree 2caef5b)** and
  `tools/service_drift_check.js` is **24 passed, 0 failed**;
- the board survived the restart: 207 tasks, the same ids, no task lost;
- the live `GET /api/agency/workload` answers `tokenDay 2026-11-27`, `tokenStale false`
  for the roles measured today, with today's figures — the day now travels with the
  measurement the office serves.

**QA.** `docs/qa-verification-role-spend-day-boundary-2026-11-27.md` — 4 of 4 criteria
met, with the limits stated: the office has no clock seam, so the rollover is proved by
the code and by the day arguments the check file names, not by an observed midnight.

**The commit.** `2caef5b` — `fix(tokens): stamp the per-role spend with the day it was
measured on` (five files: `agency.js`, `server.js`, `daily-watch.js`,
`tools/agency_rules_test.js`, `tools/role_spend_day_boundary_test.js`).

**What the change does not prove.** The live office cannot be made to hold a stale
figure from outside its own collection, so the stale path is proved in the contract
file and in the code, not in the running process. The office still cannot say how often
a collection failed — that measurement does not exist (an observation on record, and a
separate piece of work).

## What the office should not do

- **Do not enforce a figure against a cap that does not name its day.** The office's
  own rule already says it — *a measurement names its period* — and the per-role spend
  broke it. A figure kept as a floor (Finding 14) must not be read as today's figure
  after the day turns over.
- **Do not let a caller that names no day read a figure against a cap.** The cap is
  enforced against a named day or not at all; a day that is not named is not a day the
  figure can be shown to belong to.
