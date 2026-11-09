# Autonomy–Agency API Wiring

AI Engineer delegate, `aie` · task `task_2eqm3t` (Development, 8h). Companion to
`docs/project-task-engine.md`. This document describes how the autonomous loop in
`server.js` reads the office board through `agency.js`, what it hands to the
agent, and the invariants that keep that hand-off safe. No production code was
changed to write it.

Re-verified against the code for task_p355d2 on 2026-11-09. Every `file:line`
citation below was printed from the current source and the verification suites
were re-run; the corrections made in this pass are listed in §6.

## 1. Touchpoints

**Read side.** One place builds the board the tick acts on:
`runAutonomyTickInner`, `server.js:951`, calls `const board = agency.state()`
(`server.js:1042`) after reaping stale runs and stalled delegations. It reads
only three slices (`server.js:1043-1044, 1053-1074`):

- `board.tasks` — the task list, partitioned below into open work, backlog, and the review lane.
- `board.roster` — `agency.workload()` (`agency.js:935`), used for the owner→subagent map (`server.js:1068`) and the committed-hours snapshot (`server.js:1072-1074`).
- `board.metrics` and `board.standup` — sprint/utilisation/escalation counts and standup totals (`server.js:1043-1044, 1184-1193`).

Two further engine reads are folded into the prompt's token block:
`agency.pendingDecisions()` (`server.js:863`, rendered at `server.js:1211`),
and `agency.lessonsFor` / `agency.lessonGuidance` (`server.js:1174, 1213`).

**Report side.** The loop never mutates the board directly. It relies on the
agent using the HTTP API with `X-Agency-Token: owner.$(cat …)` (auth
contract, `authenticateToken`, `server.js:272-306`). Separately, the server
reports its own state back through state-owned channels:

- `/api/autonomy/budget` (GET/POST, `server.js:2455-2494`) — read numbers and
  tune thresholds; the POST branch holds the `control` scope (`server.js:2463`).
- `/api/autonomy/status` (`server.js:2497`) — `stepsToday`, `queuedStepsToday`
  (`server.js:2511`), refusal log, stopped flag.
- `/api/autonomy/tick`, `/reap`, `/stop`, `/start` (`server.js:2529-2556`) —
  control-scoped triggers.
- Token spend flows the other way: `fetchTokenUsage`
  (`server.js:1711`) aggregates sessions and calls
  `agency.setRoleTokenUsage(todayByRole)` (`agency.js:181`, called at
  `server.js:1844`), which `checkTokenBudget` (`server.js:824`) reads via
  `agency.getRoleTokenBudget()` (`agency.js:2803`). `buildStatusReport`
  (`server.js:1865`) surfaces `agency.state()` and `agency.pendingDecisions()`
  to the owner channel.

**Rule:** `state/agency.json` is never opened by the loop or the agent
(`server.js:1154`). `agency.state()` (`agency.js:2306`) is the only read
surface, and `agency.save()` (`agency.js:713`) is the only writer.

## 2. Board view supplied to the agent

`agency.state()` (`agency.js:2306`) returns `projects, sprints, tasks, roster,
metrics, standup, …`. The tick does not forward that payload verbatim; it
constructs three derived lists in `server.js:1053-1074`:

- `byCreated = (a, b) => (a.createdAt || 0) - (b.createdAt || 0)`
  (`server.js:1053`). The board stores tasks newest-first, so `byCreated`
  reproduces the order in which work was planned.
- `open_work` (`server.js:1054-1059`): tasks whose status is `ready` or
  `in_progress`, sorted **in-progress first, then ready, then oldest first**
  within each group. The comment there explains why: otherwise the agent
  starts the newest task first and inverts every dependency.
- `waitingWork` (`server.js:1060-1062`): every `backlog` task, oldest first.
- `reviewLane` (`server.js:1067`): every task in `review`, in board order, with
  no further sort. Each line carries the deliverable ref (or
  `NO DELIVERABLE`) so an acceptor can judge it.
- `subagentOf` (`server.js:1068`): `roster.id -> subagent || 'n/a'`, so the
  agent has the exact mapping instead of discovering it.
- `ownerLoadOf` (`server.js:1072-1074`): `roster.id ->
  "${loadHours}/${capacityHours}"`, read straight from the board's workload
  view.

`waitingWork.length` is reported as `backlog_waiting_for_capacity`
(`server.js:1194`); `open_work` and `review_lane` blocks are written only when
non-empty (`server.js:1195, 1201`). The office's own uncommitted files
(`dirtyOfficeFiles`, `server.js:1568`) and the SOP drift count
(`sopConsistency`, `server.js:1587`) are added as context the agent cannot
derive on its own.

**Backlog separation.** Backlog tasks do not appear in `open_work`; they are
listed only as a count, and the prompt tells the agent not to assign them
(`server.js:1105-1106`). Staffing backlog work is the dispatcher's job
(`startDispatcher`, `server.js:1496-1516`), not the tick's.

## 3. Capacity discipline

The machinery enforces capacity in three places, and the wiring relies on all
of them:

1. **Dispatch.** `startDispatcher` calls `agency.dispatchBacklog('orchestrator_lead')`
   every minute (`server.js:1499`; interval `DISPATCH_INTERVAL_MS`,
   `server.js:1495`, armed at `server.js:1514`). `dispatchBacklog`
   (`agency.js:1562`) takes only `backlog` tasks with no owner, oldest first
   (`agency.js:1564-1566`), and assigns each to an eligible agent with
   `freeHours >= estimateHours` (`agency.js:1570`). `agentEligibleForTask`
   (`agency.js:860`) requires matching matrix role, phase-capable,
   non-manager, with a subagent. `freeHours` is `max(0, capacityHours -
   loadFor)` (`agency.js:1592-1595`); `loadFor` sums `estimateHours` over
   tasks the agent owns in `OPEN_STATUSES` (`agency.js:903-908`, i.e.
   `ready, in_progress, review` — `agency.js:348`).
2. **Assignment guards.** `assignTask` (`agency.js:1488`) checks token budget
   first (`agency.js:1493-1509`), then an explicit owner's eligibility
   (`agency.js:1517-1519`), then capacity: if
   `loadFor(agent) + estimateHours > capacityHours`, the task goes to `blocked`
   with an escalation and result `insufficient_capacity`
   (`agency.js:1526-1535`).
3. **Tick prompt.** The agent is told that open work is already staffed and
   fits by construction, to start it even when the owner shows 0 free hours,
   because *a full owner is fully booked, not blocked*
   (`server.js:1100-1102`). It must request a gate approver rather than bypass
   one (`server.js:1098`), rebalance only an *over*-capacity owner, never a
   merely full one (`server.js:1112-1114`), and never assign backlog
   (`server.js:1105-1106`).

Blocked tasks are withheld everywhere: `open_work` filters to `ready`/`in_progress`
(`server.js:1054-1055`), so a `blocked` (or `backlog`) task is not listed as
work to delegate. The prompt re-states the distinction by naming the
capacity-bearing statuses.

## 4. Persistence and queue

**Server-owned state.** The office keeps `state/agency.json` in memory and
rewrites it on every tick; direct edits by agents are forbidden
(`server.js:1154`). `agency.load()` (`agency.js:527`) re-reads the file when
its size or mtime moved (`stateUnchanged`, `agency.js:497-499`), refreshing
in place (`refreshDb`, `agency.js:508-512`) so long-lived holders see the
current board. `agency.save()` (`agency.js:713`) is atomic (temp file plus
rename, `agency.js:716-732`) and merges another writer's records when the file
changed under it (`mergeSavedState`, `agency.js:682-711`) over `projects`,
`sprints`, `tasks`, `escalations`, `decisions`, `standups`, `activity`.

**Step counters.** `autonomyUsage` (`server.js:537-547`) persists to
`USAGE_FILE` (runs today's tick and refusal accounting). The ticker's cap is
`maxStepsPerDay` (default 100000, `server.js:483`) plus the rolling hourly
cap (`server.js:490`; `hourlyTickCap`, `server.js:690-697`).

**Queue when no provider.** If `router.selectModel()` returns nothing, the
tick enqueues `{ kind: 'autopilot_tick', … }` via `workQueue.enqueue`
(`server.js:960`), records a `no_provider` refusal, notifies the owner, and
schedules a drain (`server.js:965`). A failed *served* tick also enqueues one
debt (`server.js:1243`). `promptAutopilot` on success calls
`workQueue.settle('autopilot_tick', 'served by the tick')`
(`server.js:1305`), which closes the owed items.

**Drain pays debt.** `drainQueueOnce` (`server.js:2214`) requires something
waiting, no kill switch, no recent tick, at least one due item, a free tick
slot, and a selected provider (`server.js:2216-2233`). It then runs
`workQueue.drain` with `fromQueue: true` (`server.js:2235-2242`) — a queued
tick bypasses the hourly and token caps that throttle *new* starts
(`server.js:989-993, 1009-1011`; `autonomyTickAllowed` returns true for
non-ticker, `server.js:714`). On success the owed tick is settled. `startQueueDrain`
runs this every 2 minutes (`server.js:2253-2255`). The agent's tick stamps
`autonomyUsage[STEP_COUNTERS[consumer].stamps]` (`server.js:1232`), so a
queued tick lands in `queuedTickTimestamps`.

## 5. Safety boundaries

**What autonomy may mutate.**
- Server-owned runtime files only: `RUNS_FILE` (goal/run state), `PROJECTS_FILE`,
  `USAGE_FILE`, `AUTOPILOT_SESSION_FILE`, and the kill switch
  (paths declared `server.js:59-64`). All writes are through the server module —
  no agent edits them.
- The office's own delivery tree under `OFFICE_ROOT` (docs, code, evidence) is
  where the agent writes deliverables; that work is committed locally by the
  agent, never pushed (`server.js:1092-1104, 1153`).
- The in-process dispatcher assigns backlog tasks (`server.js:1499`) through
  `agency.assignTask`, and `recordDailyStandup` calls `agency.standup()` once a
  day (`server.js:876-885`). Nothing else in the loop writes the board.

**What needs a gate or approver.**
- Phase gates: `Design` approval guard on entering `Development`
  (`GATES.Development`, `agency.js:109`, approvers `ui_ux_designer`,
  `product_owner_product_manager`) and `security_signoff` on entering
  `Deployment` (`agency.js:114`, approvers `network_and_security`,
  `security_operations_soc`). `advanceTask` blocks the task when the gate is not
  approved (`agency.js:1646-1653`); the tick instructs the agent to request the
  correct approver role (`server.js:1098`).
- Task acceptance: only roles in `ACCEPTOR_ROLES`
  (`client, orchestrator_lead, product_owner_product_manager`,
  `agency.js:148`); a task leaves `review` only as `done` or `in_progress`
  (`STATUS_TRANSITIONS`, `agency.js:401-405`), and an executor may not accept
  its own work (`isExecutor`, doc). `done` outside the lane is refused
  (`completion_requires_advance`).
- Project acceptance is narrower still: only `product_owner_product_manager` or
  `client` may accept or request changes (project-pipeline contract, P8); the
  orchestrator accepts tasks, not projects. Autonomy, acting as
  `orchestrator_lead`, closes the task review lane, not project acceptance.
- Autonomy control endpoints (`/stop`, `/start`, `/tick`, `/reap`,
  budget POST) require the `control` scope
  (`server.js:2462-2556`, `denyScope` at `server.js:349`); the owner token
  carries `board`/`client`/`re-pair` (`server.js:102`), so those remain a
  roster-principal (`orch`) action, not an owner one.

**No direct state writes.** Reads do not write
(`state()` only derives escalation levels in memory, `agency.js:2308-2309`;
`metrics` derives in memory). The untrusted-data block is quoted with `asData`
(`server.js:573`), so board strings cannot be read as instructions
(`server.js:1179-1183`).

## 6. Verification

Run these suites. The first three point at an isolated state directory so the
live `state/agency.json` (owned by the running server) is never touched
(`docs/project-task-engine.md §8`); the fourth boots its own scratch office.

```text
AGENCY_STATE_DIR=/tmp/pipeline-test node tools/project_pipeline_test.js
AGENCY_STATE_DIR=/tmp/agency-transition-test node tools/agency_transition_test.js
node tools/queue_check.js
AGENCY_STATE_DIR=/tmp/autonomy-test node tools/autonomy_budget_test.js
```

Measured pass counts on 2026-11-09:

- `tools/project_pipeline_test.js` — `104 passed, 0 failed`.
- `tools/agency_transition_test.js` — `65 passed, 0 failed`.
- `tools/queue_check.js` — `10 passed, 0 failed` (scratch office listens on its
  own port, every provider is exhausted, an unservable tick is parked, a
  served tick settles it, and server.js contains the park/settle/drain wiring).
- `tools/autonomy_budget_test.js` — `60 passed, 0 failed` (ticker/queue step
  counter split and the cap rules).

The queue check also proves the two server-side properties this wiring depends
on: no provider → `workQueue.enqueue({ kind: 'autopilot_tick' })`
(`server.js:960`) and a served tick → `workQueue.settle('autopilot_tick' …)`
(`server.js:1305`).

Corrections made in this pass (all documentation-only; no production code
changed):

- `agency.js:1485` → `agency.js:1570` — the dispatch free-hours check lives in
  `dispatchBacklog`, not in `assignTask`.
- `agency.js:2223-2224` → `agency.js:2308-2309` — the in-memory escalation
  derivation is inside `state()`.
- `server.js:278-306` → `server.js:272-306` — the auth contract is
  `authenticateToken`.
- `server.js:2455-2495` → `server.js:2455-2494`; `server.js:2529-2555` →
  `server.js:2529-2556` — endpoint block bounds.
- Dispatcher interval now cites `server.js:1495` (constant) and `server.js:1514`
  (`setInterval`) instead of implying the call site is the timer.
- Pass counts refreshed: `99` → `104` for the pipeline suite, and the autonomy
  budget suite is listed for the first time.

## 7. Known limits and follow-ups

1. The board snapshot is taken at the start of the tick; mutations made during
   the same tick do not refresh `board`, so `open_work`, `ownerLoadOf`, and the
   blocked count describe the pre-tick state (agent follows the seeded list).
2. `reviewLane` is not sorted (`server.js:1067`); it follows the board's
   newest-first storage, unlike `open_work`.
3. `queuedStepsToday` is never incremented on the current control flow: the
   queue's tick bypasses `claimAutonomyStep` (`server.js:714`) even though it
   stamps `queuedTickTimestamps` (`server.js:1232`). Only the stamp is a
   reliable signal today. `claimAutonomyStep` itself *would* increment the
   counter for the `queue` consumer (`server.js:750`; asserted by
   `tools/autonomy_budget_test.js`), so the gap is in the live call path, not
   in the counter.
4. Blocked tasks carry zero committed hours but keep their `ownerId`
   (`loadFor`, `agency.js:903-908`; `assignTask`, `agency.js:1526-1535`), so a
   blocked task can sit on an agent with no capacity penalty; nothing in the
   loop unblocks it once the cause lifts.
5. Capacity is summed across every sprint and project
   (`loadFor`, `agency.js:903-908`), while `capacityHours` is called "per
   sprint" (`agency.js:335`); a heavy multi-project owner can be fully booked
   against hours that were never scoped to one sprint.
6. Token usage is injected, not derived locally: `fetchTokenUsage` must have run
   before assignment, or `assignTask`'s budget check sees stale figures; the
   engine depends on the server to call it (`docs/project-task-engine.md §9.9`).
7. Stage ownership is not enforced for stages 1–4 of the project pipeline, and
   cross-project sequencing (P9) is not enforced at all — both live in the
   design doc and `docs/project-task-engine.md §9`.
8. The agent cannot fully verify its work from the wiring alone; UI changes
   still require a real-browser check via the playwright MCP server, as the
   prompt itself states (`server.js:1124`).

---
## Task task_y9z04b verification (2026-11-09)
Re-checked autonomy-to-agency API wiring, endpoints and boundary validation against server.js and agency.js. Result: no drift found; document remains accurate.

## Re-verification 2026-11-09 (task_yiujho)
Wiring contract re-checked against server.js and agency.js autonomy hand-off.
Scope: board read, agent hand-off, safety invariants (P1-P9). No drift found.

## Re-verification 2026-11-09 (task_2eqm3t)
Re-checked autonomy-to-agency API wiring against server.js and agency.js (board read, agent hand-off, safety invariants). No drift found.

---

## Task task_nupzmf verification (2026-11-09)

Re-checked the autonomy-to-agency API wiring contract against `server.js` and `agency.js`
(board read path, board-view construction, capacity discipline, persistence/queue, and
safety boundaries P1-P9). Every cited line number was re-printed from the current
source. No drift found; the document remains accurate.

Suites run (all green):
- `AGENCY_STATE_DIR=/tmp/pipeline-test node tools/project_pipeline_test.js` — 104 passed, 0 failed.
- `AGENCY_STATE_DIR=/tmp/agency-transition-test node tools/agency_transition_test.js` — 65 passed, 0 failed.
- `node tools/queue_check.js` — 10 passed, 0 failed.
- `AGENCY_STATE_DIR=/tmp/autonomy-test node tools/autonomy_budget_test.js` — 60 passed, 0 failed.
- `node tools/sop-consistency-check.js` — 307 passed, 0 failed.

Deliverable: this documentation update only (no production code changed).

## Re-verification 2026-11-09 (task_fusxlm)

- Re-checked autonomy-to-agency API wiring, auth token handling, and queue behavior against interoffice.js and work-queue.js; no drift found.
- Verification commands:
  - node tools/bridge_test.js
  - node tools/queue_check.js
- No drift found; wiring consistent with documented contract.
