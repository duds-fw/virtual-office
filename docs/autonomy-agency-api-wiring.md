# Autonomy–Agency API Wiring

AI Engineer delegate, `aie` · first written for task `task_2eqm3t` (Development, 8h), re-verified under
task `task_invygk` (Wire autonomy to agency API, `aie`, Development phase). Companion to
`docs/project-sprint-task-engine.md`. This document describes how the autonomous
loop in `server.js` reads the office board through `agency.js`, what it hands to the agent, and the
invariants that keep that hand-off safe. No production code was changed to write it.

Every `file:line` citation below was printed from the current source; the corrections made in the latest
pass are listed in §8 and in the re-verification section at the end.

## 1. Touchpoints

**Read side.** One place builds the board the tick acts on: `runAutonomyTickInner`, `server.js:951`, calls
`const board = agency.state()` (`server.js:1042`) after reaping stale runs and stalled delegations
(`server.js:1012, 1038-1041`). It reads only three slices (`server.js:1043-1044, 1053-1074`):

- `board.tasks` — the task list, partitioned into open work, backlog and the review lane.
- `board.roster` — `agency.workload()` (`agency.js:935`), used for the owner→subagent map (`server.js:1068`)
  and the committed-hours snapshot (`server.js:1072-1074`).
- `board.metrics` and `board.standup` — sprint/utilisation/escalation counts and standup totals
  (`server.js:1043-1044, 1184-1193`).

Two further engine reads are folded into the prompt's token block: `agency.pendingDecisions()`
(`server.js:863`, rendered at `server.js:1211`), and `agency.lessonsFor` / `agency.lessonGuidance`
(`server.js:1174, 1213`).

**Write side.** The tick loop itself never writes the board. The *agent* does, over HTTP, with the owner
credential: start work, record the deliverable, submit for review, accept or request changes, advance a
phase. The commands the prompt hands it are `server.js:1141-1148`; the routes behind them are §3.

**Auth.** Every call carries `X-Agency-Token: owner.$(cat …)` (`server.js:1090-1091`, secret file 0600,
never printed, never written into a report). `authenticateRequest` (`server.js:326-342`) is the one guard: a
presented header must validate — a bad header never falls back to the console cookie; without the header
the console cookie is used; without either the request is refused `401 unauthorized`. `authenticateToken`
(`server.js:272-306`) splits `principal.secret`, rejects unknown, revoked or malformed records, and
compares the secret as a sha256 digest with `timingSafeEqual` (`server.js:295-301`); only the digest is
stored (`server.js:80-82`). `resolvePrincipal` (`server.js:259-270`) maps the principal to a scope set: the
owner token carries `board`/`client`/`re-pair` (`server.js:102`), a roster agent gets `board` plus its
matrix-role scopes (`server.js:268`, `server.js:93-100`).

**Report side.** The server reports its own state back through state-owned channels:

- `/api/autonomy/budget` (GET/POST, `server.js:2455-2495`) — read numbers and tune thresholds; the POST
  branch holds the `control` scope (`server.js:2463`).
- `/api/autonomy/status` (`server.js:2497`) — `stepsToday` (`server.js:2508`), `queuedStepsToday`
  (`server.js:2511`), refusal log, stopped flag.
- `/api/autonomy/tick`, `/reap`, `/stop`, `/start` (`server.js:2529-2556`) — control-scoped triggers.
- Token spend flows the other way: `fetchTokenUsage` (`server.js:1711`) aggregates sessions and calls
  `agency.setRoleTokenUsage(todayByRole)` (`agency.js:181`, called at `server.js:1844`), which
  `checkTokenBudget` (`server.js:824`) reads via `agency.getRoleTokenBudget()` (`agency.js:2803`).
  `buildStatusReport` (`server.js:1865`) surfaces `agency.state()` and `agency.pendingDecisions()` to the
  owner channel.

**Rule:** `state/agency.json` is never opened by the loop or the agent (`server.js:1154`). `agency.state()`
(`agency.js:2306`) is the only read surface, and `agency.save()` (`agency.js:713`) is the only writer.

## 2. Board view supplied to the agent

`agency.state()` (`agency.js:2306`) returns `projects, sprints, tasks, roster, metrics, standup, …`. The tick
does not forward that payload verbatim; it constructs three derived lists in `server.js:1053-1074`:

- `byCreated = (a, b) => (a.createdAt || 0) - (b.createdAt || 0)` (`server.js:1053`). The board stores tasks
  newest-first (`agency.js:1478` unshifts), so `byCreated` reproduces the order in which work was planned.
- `open_work` (`server.js:1054-1059`): tasks whose status is `ready` or `in_progress`, sorted **in-progress
  first, then ready, then oldest first** within each group. The comment there explains why: otherwise the
  agent starts the newest task first and inverts every dependency.
- `waitingWork` (`server.js:1060-1062`): every `backlog` task, oldest first.
- `reviewLane` (`server.js:1067`): every task in `review`, in board order, no further sort. Each line
  carries the deliverable ref (or `NO DELIVERABLE`) so an acceptor can judge it.
- `subagentOf` (`server.js:1068`): `roster.id -> subagent || 'n/a'`.
- `ownerLoadOf` (`server.js:1072-1074`): `roster.id -> "${loadHours}/${capacityHours}"`, read from the
  board's workload view.

`waitingWork.length` is reported as `backlog_waiting_for_capacity` (`server.js:1194`); `open_work` and
`review_lane` blocks are written only when non-empty (`server.js:1195, 1201`). The office's own uncommitted
files (`dirtyOfficeFiles`, `server.js:1568`) and the SOP drift count (`sopConsistency`, `server.js:1587`) are
added as context the agent cannot derive on its own.

**Backlog separation.** Backlog tasks do not appear in `open_work`; they are listed only as a count, and the
prompt tells the agent not to assign them (`server.js:1105-1106`). Staffing backlog work is the
dispatcher's job (`startDispatcher`, `server.js:1496-1516`), not the tick's.

## 3. How a delegated task is started and how the result is recorded

The prompt hands the agent exact calls (`server.js:1141-1148`); each maps to one route and one engine rule.

| Step | Call | Route | Engine rule |
|---|---|---|---|
| Start | `POST /api/agency/task/:id/status {"status":"in_progress"}` | `server.js:2865-2883` | `agency.setTaskStatus` (`agency.js:1876`) → `checkStatusTransition` (`agency.js:1767-1850`) |
| Record output | `PATCH /api/agency/task/:id {"deliverable":{…}}` | `server.js:2846-2862` | `agency.updateTask` (`agency.js:2330`) — a rejected patch changes nothing (`agency.js:2337`) |
| Submit | `POST /api/agency/task/:id/status {"status":"review"}` | `server.js:2865-2883` | `executor_submits` (`agency.js:1840-1848`): only the owner or an acceptor may submit |
| Accept | `POST /api/agency/task/:id/status {"status":"done"}` | `server.js:2865-2883` | `acceptor_accepts` (`agency.js:1769-1817`): acceptor only, not the executor, deliverable required, phase gate signed off |
| Request changes | `POST /api/agency/task/:id/status {"status":"in_progress"}` from `review` | `server.js:2865-2883` | `changes_requested` (`agency.js:1819-1838`) |
| Advance | `POST /api/agency/advance {"taskId":…}` | `server.js:2762-2776` | `agency.advanceTask` (`agency.js:1602`): walks the phases, honours the gates |

The lane has two exits and no others (`STATUS_TRANSITIONS`, `agency.js:401-405`). A `done` write outside the
review lane is refused with `completion_requires_advance` (`agency.js:1769-1778`). An executor may not
accept its own work: `isExecutor` (`agency.js:1756`) is checked on both exits (`agency.js:1786, 1835`).

**Who the tick acts as.** The agent's board calls carry the owner credential (`server.js:1090`), so the
acting principal is the owner — `kind: 'owner'`, `matrixRole: 'client'` (`server.js:264`) — not
`orchestrator_lead`. That principal may accept task work: `ACCEPTOR_KINDS` includes `owner` (`agency.js:149`)
and `ACCEPTOR_ROLES` includes `client` (`agency.js:148`). It is not the executor of the delegated task (the
executor is the roster agent that owns it, `agency.js:1756-1758`), so the self-acceptance guard does not
fire. `orchestrator_lead` appears only as the *caller* of the in-process dispatcher (`server.js:1499`).

## 4. Capacity discipline

The machinery enforces capacity in three places, and the wiring relies on all of them:

1. **Dispatch.** `startDispatcher` calls `agency.dispatchBacklog('orchestrator_lead')` every minute
   (`server.js:1499`; interval `DISPATCH_INTERVAL_MS`, `server.js:1495`, armed at `server.js:1514`).
   `dispatchBacklog` (`agency.js:1562`) takes only `backlog` tasks with no owner, oldest first
   (`agency.js:1564-1566`), and assigns each to an eligible agent with `freeHours >= estimateHours`
   (`agency.js:1570`). `agentEligibleForTask` (`agency.js:860`) requires matching matrix role, phase-capable,
   non-manager, with a subagent. `freeHours` is `max(0, capacityHours - loadFor)` (`agency.js:1592-1595`);
   `loadFor` sums `estimateHours` over tasks the agent owns in `OPEN_STATUSES` (`agency.js:903-908`, i.e.
   `ready, in_progress, review` — `agency.js:348`).
2. **Assignment guards.** `assignTask` (`agency.js:1488`) checks token budget first
   (`agency.js:1493-1509`), then an explicit owner's eligibility (`agency.js:1517-1519`), then capacity: if
   `loadFor(agent) + estimateHours > capacityHours`, the task goes to `blocked` with an escalation and
   result `insufficient_capacity` (`agency.js:1526-1535`).
3. **Tick prompt.** The agent is told that open work is already staffed and fits by construction, to start
   it even when the owner shows 0 free hours, because *a full owner is fully booked, not blocked*
   (`server.js:1100-1102`). It must request a gate approver rather than bypass one (`server.js:1098`),
   rebalance only an *over*-capacity owner, never a merely full one (`server.js:1112-1114`), and never assign
   backlog (`server.js:1105-1106`).

Blocked tasks are withheld everywhere: `open_work` filters to `ready`/`in_progress` (`server.js:1054-1055`), so
a `blocked` (or `backlog`) task is not listed as work to delegate. The prompt re-states the distinction by
naming the capacity-bearing statuses.

## 5. Persistence and queue

**Server-owned state.** The office keeps `state/agency.json` in memory and rewrites it on every tick;
direct edits by agents are forbidden (`server.js:1154`). `agency.load()` (`agency.js:527`) re-reads the file
when its size or mtime moved (`stateUnchanged`, `agency.js:497-499`), refreshing in place (`refreshDb`,
`agency.js:508-512`) so long-lived holders see the current board. `agency.save()` (`agency.js:713`) is atomic
(temp file plus rename, `agency.js:716-732`) and merges another writer's records when the file changed
under it (`mergeSavedState`, `agency.js:682-711`) over `projects, sprints, tasks, escalations, decisions,
standups, activity`.

**Step counters.** `autonomyUsage` (`server.js:537-547`) persists to `USAGE_FILE` (runs today's tick and
refusal accounting). The ticker's cap is `maxStepsPerDay` (default 100000, `server.js:483`) plus the rolling
hourly cap (`server.js:490`; `hourlyTickCap`, `server.js:690-697`).

**Queue when no provider.** If `router.selectModel()` returns nothing, the tick enqueues
`{ kind: 'autopilot_tick', … }` via `workQueue.enqueue` (`server.js:960`), records a `no_provider` refusal,
notifies the owner, and schedules a drain (`server.js:965`). A served tick that fails also enqueues one debt
(`server.js:1240-1243`; the ticker path owns the retry, and the queue keeps one waiting item of this kind).
`promptAutopilot` on success calls `workQueue.settle('autopilot_tick', 'served by the tick')`
(`server.js:1305`), which closes the owed items.

**The queue file.** `work-queue.js` owns it: the file is `state/work-queue.json` (`work-queue.js:14-16`). One
waiting item per kind is enough — a second enqueue of the same kind updates the reason and the timestamp
instead of growing the queue (`work-queue.js:91-119`), and duplicates already on disk are collapsed on load
(`work-queue.js:38-56`). `settle` closes every waiting item of that kind (`work-queue.js:73-85`). `drain` tries
at most `max` items, respects `minIntervalMs` between attempts of the same item, and leaves a failed item
waiting with its reason (`work-queue.js:133-167`).

**Drain pays debt.** `drainQueueOnce` (`server.js:2214`) requires something waiting, no kill switch, no recent
tick, at least one due item, a free tick slot, and a selected provider (`server.js:2216-2233`). It then runs
`workQueue.drain` with `fromQueue: true` (`server.js:2235-2242`) — a queued tick bypasses the caps that
throttle *new* starts: the hourly rate cap and the daily step claim are skipped for any non-ticker consumer
(`autonomyTickAllowed`, `server.js:714`), and the daily token budget and the concurrency cap are skipped when
`fromQueue` is set (`server.js:993, 1013`). The drain still demands a free hourly slot before it spends a
provider probe (`autonomyTickSlotAvailable`, `server.js:1473-1477`, called at `server.js:2231`).
`startQueueDrain` runs this every 2 minutes (`server.js:2253-2255`). The agent's tick stamps
`autonomyUsage[STEP_COUNTERS[consumer].stamps]` (`server.js:1232`), so a queued tick lands in
`queuedTickTimestamps`.

## 6. Safety boundaries

**What autonomy may mutate.**
- Server-owned runtime files only: `RUNS_FILE` (goal/run state), `PROJECTS_FILE`, `USAGE_FILE`,
  `AUTOPILOT_SESSION_FILE`, and the kill switch (paths declared `server.js:59-64`). All writes are through
  the server module — no agent edits them.
- The office's own delivery tree under `OFFICE_ROOT` (docs, code, evidence) is where the agent writes
  deliverables; that work is committed locally by the agent, never pushed (`server.js:1092-1104, 1152-1153`).
- The in-process dispatcher assigns backlog tasks (`server.js:1499`) through `agency.assignTask`, and
  `recordDailyStandup` calls `agency.standup()` once a day (`server.js:876-885`). Nothing else in the loop
  writes the board.

**What needs a gate or approver.**
- Phase gates: `Design` approval guard on entering `Development` (`GATES.Development`, `agency.js:109`,
  approvers `ui_ux_designer`, `product_owner_product_manager`) and `security_signoff` on entering
  `Deployment` (`agency.js:114`, approvers `network_and_security`, `security_operations_soc`). `advanceTask`
  blocks the task when the gate is not approved (`agency.js:1646-1653`); the tick instructs the agent to
  request the correct approver role (`server.js:1098`).
- Task acceptance: only roles in `ACCEPTOR_ROLES` (`client, orchestrator_lead,
  product_owner_product_manager`, `agency.js:148`) or kinds in `ACCEPTOR_KINDS` (`owner, console`,
  `agency.js:149`); a task leaves `review` only as `done` or `in_progress` (`STATUS_TRANSITIONS`,
  `agency.js:401-405`), and an executor may not accept its own work (`isExecutor`, `agency.js:1756`). `done`
  outside the lane is refused (`completion_requires_advance`, `agency.js:1769-1778`).
- Project acceptance is narrower still: only `product_owner_product_manager` or `client` may accept or
  request changes (`project-pipeline.js:58`, enforced at `project-pipeline.js:285-288, 306-309, 328-331`),
  and the accepting role may not have produced the evidence (P7, `project-pipeline.js:181-186`). The
  orchestrator accepts tasks, not projects.
- Autonomy control endpoints (`/stop`, `/start`, `/tick`, `/reap`, budget POST) require the `control` scope
  (`server.js:2462-2556`, `denyScope` at `server.js:349`); the owner token carries
  `board`/`client`/`re-pair` (`server.js:102`) and no `control`, so those remain a roster-principal
  (`orchestrator_lead`, `devops_sre`) action, not an owner one.

**No direct state writes.** Reads do not write (`state()` only derives escalation levels in memory,
`agency.js:2308-2309`; `metrics` derives in memory). The untrusted-data block is quoted with `asData`
(`server.js:573`), so board strings cannot be read as instructions (`server.js:1179-1183`).

## 7. The interoffice bridge is not on the tick's path

The tick's board wiring does not touch the interoffice exchange. The bridge is a signed file protocol in its
own right: `io/1`, two offices (`harbor`, `foundry`), a fixed set of message kinds (`interoffice.js:10-23`),
HMAC-SHA256 signing and verification with `timingSafeEqual` (`interoffice.js:42-62`), atomic envelope writes
(`interoffice.js:83-87, 112-115`), signature-checked reads (`interoffice.js:118-137`) and a `processed`
ledger for what has been handled (`interoffice.js:139-149`). The exchange directory is
`/home/shared/interoffice-exchange` unless overridden (`interoffice.js:7-8`).

The office's own leg is wired into the server process only when `INTEROFFICE_BRIDGE_SECRET` is set
(`server.js:1531-1547`), and the bridge runs on its own cadence (`server.js:1538-1543`). It creates work on
the board through the same authenticated HTTP API, never by writing `state/`.

## 8. Verification

Run these suites. The first, second and fourth point at an isolated state directory so the live
`state/agency.json` (owned by the running server) is never touched (`docs/project-task-engine.md §8`); the
queue check and the bridge check boot their own scratch office.

```text
AGENCY_STATE_DIR=/tmp/pipeline-test node tools/project_pipeline_test.js
AGENCY_STATE_DIR=/tmp/agency-transition-test node tools/agency_transition_test.js
node tools/queue_check.js
AGENCY_STATE_DIR=/tmp/autonomy-test node tools/autonomy_budget_test.js
node tools/bridge_test.js
node tools/agency_rules_test.js
node tools/sop-consistency-check.js
```

The queue check also proves the two server-side properties this wiring depends on: no provider →
`workQueue.enqueue({ kind: 'autopilot_tick' })` (`server.js:960`) and a served tick →
`workQueue.settle('autopilot_tick' …)` (`server.js:1305`).

Corrections made in the latest pass (all documentation-only; no production code changed):

- `/api/autonomy/status` counters cited `server.js:2511` for both; `stepsToday` is `server.js:2508`,
  `queuedStepsToday` is `server.js:2511`.
- The queued-tick cap bypass cited `server.js:989-993, 1009-1011`; the enforcement is `server.js:714`
  (non-ticker consumer), `server.js:993` (daily token budget) and `server.js:1013` (concurrency cap) — the
  old range pointed at a comment.
- The acting principal of the tick was described as `orchestrator_lead`; the agent calls the board with the
  owner credential, so it acts as `owner`/`client` (`server.js:264`, `agency.js:149`).
- `/api/autonomy/budget` block bound corrected to `server.js:2455-2495`.
- Added the missing `file:line` citations for `completion_requires_advance` and `isExecutor`, the write
  path (§3), the queue file semantics (`work-queue.js`), and the interoffice boundary (§7).

## 9. Known limits and follow-ups

1. The board snapshot is taken at the start of the tick; mutations made during the same tick do not refresh
   `board`, so `open_work`, `ownerLoadOf`, and the blocked count describe the pre-tick state (agent follows
   the seeded list).
2. `reviewLane` is not sorted (`server.js:1067`); it follows the board's newest-first storage, unlike
   `open_work`.
3. `queuedStepsToday` is never incremented on the current control flow: the queue's tick bypasses
   `claimAutonomyStep` (`server.js:714`) even though it stamps `queuedTickTimestamps` (`server.js:1232`).
   Only the stamp is a reliable signal today. `claimAutonomyStep` itself *would* increment the counter for
   the `queue` consumer (`server.js:750`; asserted by `tools/autonomy_budget_test.js`), so the gap is in the
   live call path, not in the counter.
4. Blocked tasks carry zero committed hours but keep their `ownerId` (`loadFor`, `agency.js:903-908`;
   `assignTask`, `agency.js:1526-1535`), so a blocked task can sit on an agent with no capacity penalty;
   nothing in the loop unblocks it once the cause lifts.
5. Capacity is summed across every sprint and project (`loadFor`, `agency.js:903-908`), while
   `capacityHours` is called "per sprint" (`agency.js:335`); a heavy multi-project owner can be fully booked
   against hours that were never scoped to one sprint.
6. Token usage is injected, not derived locally: `fetchTokenUsage` must have run before assignment, or
   `assignTask`'s budget check sees stale figures; the engine depends on the server to call it
   (`docs/project-task-engine.md §9.9`).
7. Stage ownership is not enforced for stages 1–4 of the project pipeline, and cross-project sequencing
   (P9) is not enforced at all — both live in the design doc and `docs/project-task-engine.md §9`.
8. The agent cannot fully verify its work from the wiring alone; UI changes still require a real-browser
   check via the playwright MCP server, as the prompt itself states (`server.js:1124`).
9. The tick acts with the owner credential, so the office's own acceptance lane is closed by the owner
   principal rather than by a separate acceptor role; the self-acceptance guard (`agency.js:1756`) does not
   catch that, because the executor is the roster agent and the caller is the owner.

## 10. Earlier re-verifications

- task `task_y9z04b`, `task_yiujho`, `task_2eqm3t` (2026-11-09): no drift found.
- task `task_nupzmf` (2026-11-09): no drift found; suites then green — `project_pipeline_test.js` 104 passed,
  `agency_transition_test.js` 65 passed, `queue_check.js` 10 passed, `autonomy_budget_test.js` 60 passed,
  `sop-consistency-check.js` 307 passed.
- task `task_fusxlm` (2026-11-09): no drift found; `bridge_test.js` and `queue_check.js` green.

## Re-verification 2026-11-09 (task_usykp5)

- Tick loop and board read: re-checked `runAutonomyTickInner` (`server.js:951`), the `agency.state()`
  snapshot (`server.js:1042`) and the three board slices (`server.js:1043-1044, 1053-1074`) against the
  current source — accurate, citation for `board.roster`/`agency.workload()` (`agency.js:935`) confirmed.
- Auth and owner credential: re-checked `authenticateRequest` (`server.js:326-342`), `authenticateToken`
  (`server.js:272-306`), `resolvePrincipal` (`server.js:259-270`) and the scope table (`server.js:93-103`) —
  behaviour matches; the doc previously cited only `authenticateToken`, so the one-guard rule was added.
- Open work vs review lane vs backlog partition: re-checked `openWork` (`server.js:1054-1059`),
  `waitingWork` (`server.js:1060-1062`) and `reviewLane` (`server.js:1067`) — sorting and filtering match
  the code; the backlog separation rule (`server.js:1105-1106`) confirmed.
- Delegated task start and result recording: re-checked the status route (`server.js:2865-2883`), the PATCH
  route (`server.js:2846-2862`), the advance route (`server.js:2762-2776`) and the engine rules
  (`agency.js:1767-1850, 1876, 2330, 1602`) — this path was absent from the document; it is now §3.
- Capacity discipline: re-checked `dispatchBacklog` (`agency.js:1562-1590`), `assignTask`
  (`agency.js:1488-1541`), `loadFor`/`freeHours` (`agency.js:903-908, 1592-1595`) and the prompt rules
  (`server.js:1098-1114`) — no drift.
- Queue and persistence: re-checked `work-queue.js` (one waiting item per kind, `settle`, `drain`), the
  enqueue/settle/drain wiring in `server.js` (`server.js:960, 1240-1243, 1305, 2214-2255`) and
  `agency.load`/`save` (`agency.js:497-527, 682-733`) — the cap-bypass citations were stale and have been
  corrected; queue file semantics added.
- Safety boundaries: re-checked the gates (`agency.js:108-119`), acceptance rules
  (`agency.js:148-149, 401-405, 1756, 1769-1817`), project acceptance (`project-pipeline.js:58, 285-331`) and
  the control scope (`server.js:2462-2556, 349`) — the acting principal of the tick was mis-stated and has
  been corrected.
- Interoffice boundary: re-checked `interoffice.js` — it is a signed, file-based protocol with no board
  access; the office's leg is wired only under `INTEROFFICE_BRIDGE_SECRET` (`server.js:1531-1547`). Now §7.
- Verification commands:
    node tools/bridge_test.js — 44 passed, 0 failed
    node tools/queue_check.js — 10 passed, 0 failed
    node tools/agency_rules_test.js — 88 passed, 0 failed
    node tools/sop-consistency-check.js — 307 passed, 0 failed
- Drift found and corrected: five stale or wrong statements (§8 lists them exactly): the
  `/api/autonomy/status` counter citations, the queued-tick cap-bypass citations, the tick's acting
  principal, the `/api/autonomy/budget` block bound, and the missing citations for
  `completion_requires_advance` and `isExecutor`. The write path (§3), the queue file semantics (§5) and the
  interoffice boundary (§7) were missing behaviour and have been added.
