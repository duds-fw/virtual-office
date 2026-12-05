# Autonomy–Agency API Wiring
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

AI Engineer delegate, `aie` · written for the office's own backlog item *"Wire autonomy to agency API"*
(Development phase, AI Engineer, 8h — seeded at `agency.js:711`) and re-verified on 2026-12-05.
Companion to `docs/project-sprint-task-engine.md`. This document describes how the autonomous loop in
`server.js` reads the office board through `agency.js`, what it hands to the agent, and the invariants
that keep that hand-off safe. No production code was changed to write it.

**Provenance note (2026-12-05).** This document answers the office's Sprint 1 backlog item *"Wire
autonomy to agency API"* (Development phase, AI Engineer, 8h — the seed is `agency.js:711`; in the
board instance before the last re-seed the item was `task_u0zy75`,
`docs/sprint-2-retrospective.md:15`). **A task id is not a stable identifier in this office, because
the board is re-seeded.** The office records that itself: "the board was re-seeded several times, so
earlier ids no longer exist" (`docs/state-persistence.md:3`), "the office board has since been re-seeded,
so this revision re-binds every identifier to the code as it stands today"
(`docs/design-office-board-workload-panels.md:11`), "the board was re-seeded on 2026-11-09"
(`docs/agency-data-model.md:692`). The ids earlier editions of this header cited (`task_2eqm3t`,
`task_invygk`, `task_4nn6z5`) therefore resolve to nothing: the current board holds 222 tasks spanning
2026-10-26..2026-12-05, none of them carries one of those ids, and a search of the whole state payload
(`phases, gates, escalationPath, projects, sprints, tasks, roster, escalations, activity, metrics,
standup`) finds neither one of them nor any task titled *"Wire autonomy to agency API"*. The work was
done; its citation is therefore by title and role, not by an id the board cannot produce.

Every `file:line` citation below was printed from the current source; the corrections made in the latest
pass are listed in §8 and in the re-verification section at the end.

**Correction (2026-12-05).** The note above says a task id is not a stable identifier because the
board is re-seeded. That was true of every id minted before today: the id was drawn at random at mint
time. Since 2026-12-05 an id is derived from the work it names — the project's name, the task's title,
its phase and its role — so the same work mints the same id on any board, and the ids this document
keeps for the record are still the ids of the board instances that held them. The record is
`docs/task-id-determinism-2026-12-05.md`.

## 1. Touchpoints

**Read side.** One place builds the board the tick acts on: `runAutonomyTickInner`, `server.js:1099`, calls
`const board = agency.state()` (`server.js:1190`) after reaping stale runs and stalled delegations
(`server.js:1160, 1186-1189`). It reads only three slices (`server.js:1191-1192, 1201-1222`):

- `board.tasks` — the task list, partitioned into open work, backlog and the review lane.
- `board.roster` — `agency.workload()` (`agency.js:1318-1345`), which the board serves as `roster`
  (`agency.js:2821`); it is used for the owner→subagent map (`server.js:1216`) and the committed-hours
  snapshot (`server.js:1220-1222`).
- `board.metrics` and `board.standup` — sprint/utilisation/escalation counts and standup totals
  (`server.js:1191-1192`).

Two further engine reads are folded into the prompt's token block: `agency.pendingDecisions()`
(`server.js:1003`, rendered at `server.js:1376`), and `agency.lessonGuidance` / `agency.lessonsFor`
(`server.js:1335-1336, 1378`).

**Write side.** The tick loop itself never writes the board. The *agent* does, over HTTP, with the owner
credential: start work, record the deliverable, submit for review, accept or request changes, advance a
phase. The commands the prompt hands it are `server.js:1302-1309`; the routes behind them are §3.

**Auth.** Every call carries `X-Agency-Token: owner.$(cat …)` (`server.js:1243-1244`, secret file 0600,
never printed, never written into a report). `authenticateRequest` (`server.js:283-299`) is the one guard: a
presented header must validate — a bad header never falls back to the console cookie; without the header
the console cookie is used; without either the request is refused `401 unauthorized`. `authenticateToken`
(`server.js:233-264`) splits `principal.secret`, rejects unknown, revoked or malformed records, and
compares the secret as a sha256 digest with `timingSafeEqual` (`server.js:256` → `credential-store.js:42-50`);
only the digest is stored (`server.js:100-102`). `resolvePrincipal` (`server.js:220-231`) maps the principal
to a scope set: the owner token carries `board`/`client`/`re-pair` (`server.js:122`), a roster agent gets
`board` plus its matrix-role scopes (`server.js:229`, table at `server.js:113-120`).

**Report side.** The server reports its own state back through state-owned channels:

- `/api/autonomy/budget` (GET/POST, `server.js:3134-3174`) — read numbers and tune thresholds; the POST
  branch holds the `control` scope (`server.js:3142`).
- `/api/autonomy/status` (`server.js:3176`) — `stepsToday` (`server.js:3187`), `queuedStepsToday`
  (`server.js:3190`), refusal log (`server.js:3201`), stopped flag (`server.js:3203`).
- `/api/autonomy/tick`, `/reap`, `/stop`, `/start` (`server.js:3208-3235`) — control-scoped triggers.
- Token spend flows the other way: `fetchTokenUsage` (`server.js:2243`) aggregates sessions and calls
  `agency.setRoleTokenUsage(todayByRole)` (`agency.js:191`, called at `server.js:2374`), which
  `checkTokenBudget` (`server.js:948`) reads via `agency.getRoleTokenBudget()` (`agency.js:3327`).
  `buildStatusReport` (`server.js:2399`) surfaces `agency.state()` and `agency.pendingDecisions()` to the
  owner channel.

**Rule:** `state/agency.json` is never opened by the loop or the agent (`server.js:1315`). `agency.state()`
(`agency.js:2810-2831`) is the only read surface, and `agency.save()` (`agency.js:1080-1111`) is the only
writer.

## 2. Board view supplied to the agent

`agency.state()` (`agency.js:2810-2831`) returns `projects, sprints, tasks, roster, metrics, standup, …`. The
tick does not forward that payload verbatim; it constructs three derived lists in `server.js:1201-1222`:

- `byCreated = (a, b) => (a.createdAt || 0) - (b.createdAt || 0)` (`server.js:1201`). The board stores tasks
  newest-first (`agency.js:1898` unshifts), so `byCreated` reproduces the order in which work was planned.
- `open_work` (`server.js:1202-1207`): tasks whose status is `ready` or `in_progress`, sorted **in-progress
  first, then ready, then oldest first** within each group. The comment there explains why: otherwise the
  agent starts the newest task first and inverts every dependency.
- `waitingWork` (`server.js:1208-1210`): every `backlog` task, oldest first.
- `reviewLane` (`server.js:1215`): every task in `review`, in board order, no further sort. Each line
  carries the deliverable ref (or `NO DELIVERABLE`) so an acceptor can judge it.
- `subagentOf` (`server.js:1216`): `roster.id -> subagent || 'n/a'`.
- `ownerLoadOf` (`server.js:1220-1222`): `roster.id -> "${loadHours}/${capacityHours}"`, read from the
  board's workload view.

`waitingWork.length` is reported as `backlog_waiting_for_capacity` (`server.js:1358`); `open_work` and
`review_lane` blocks are written only when non-empty (`server.js:1359-1364, 1365-1370`). The office's own
uncommitted files (`dirtyOfficeFiles`, `server.js:1749`) and the SOP drift count (`sopConsistency`,
`server.js:1763`) are added as context the agent cannot derive on its own.

**Backlog separation.** Backlog tasks do not appear in `open_work`; they are listed only as a count, and the
prompt tells the agent not to assign them (`server.js:1264-1266`). Staffing backlog work is the
dispatcher's job (`startDispatcher`, `server.js:1665-1685`), not the tick's.

## 3. How a delegated task is started and how the result is recorded

The prompt hands the agent exact calls (`server.js:1302-1309`); each maps to one route and one engine rule.

| Step | Call | Route | Engine rule |
|---|---|---|---|
| Start | `POST /api/agency/task/:id/status {"status":"in_progress"}` | `server.js:3602-3620` | `agency.setTaskStatus` (`agency.js:2328-2336`) → `checkStatusTransition` (`agency.js:2200-2288`) |
| Record output | `PATCH /api/agency/task/:id {"deliverable":{…}}` | `server.js:3583-3600` | `agency.updateTask` (`agency.js:2834`) — a rejected patch changes nothing (`agency.js:2841-2845`) |
| Submit | `POST /api/agency/task/:id/status {"status":"review"}` | `server.js:3602-3620` | `executor_submits` (`agency.js:2278-2285`): only the owner or an acceptor may submit |
| Accept | `POST /api/agency/task/:id/status {"status":"done"}` | `server.js:3602-3620` | `acceptor_accepts` (`agency.js:2212-2255`): acceptor only, not the executor, deliverable required, phase gate signed off |
| Request changes | `POST /api/agency/task/:id/status {"status":"in_progress"}` from `review` | `server.js:3602-3620` | `changes_requested` (`agency.js:2257-2276`) |
| Advance | `POST /api/agency/advance {"taskId":…}` | `server.js:3499-3513` | `agency.advanceTask` (`agency.js:2024-2097`): walks the phases, honours the gates |

The lane has two exits and no others (`STATUS_TRANSITIONS`, `agency.js:428-432`). A `done` write outside the
review lane is refused with `completion_requires_advance` (`agency.js:2202-2211`). An executor may not
accept its own work: `isExecutor` (`agency.js:2189-2191`) is checked on both exits (`agency.js:2219,
2273`).

**Who the tick acts as.** The agent's board calls carry the owner credential (`server.js:1243`), so the
acting principal is the owner — `kind: 'owner'`, `matrixRole: 'client'` (`server.js:225`) — not
`orchestrator_lead`. That principal may accept task work: `ACCEPTOR_KINDS` includes `owner` (`agency.js:152`)
and `ACCEPTOR_ROLES` includes `client` (`agency.js:151`). It is not the executor of the delegated task (the
executor is the roster agent that owns it, `agency.js:2189-2191`), so the self-acceptance guard does not
fire. `orchestrator_lead` appears only as the *caller* of the in-process dispatcher (`server.js:1668`).

## 4. Capacity discipline

The machinery enforces capacity in three places, and the wiring relies on all of them:

1. **Dispatch.** `startDispatcher` calls `agency.dispatchBacklog('orchestrator_lead')` every minute
   (`server.js:1668`; interval `DISPATCH_INTERVAL_MS`, `server.js:1664`, armed at `server.js:1683`).
   `dispatchBacklog` (`agency.js:1984-2012`) takes only `backlog` tasks with no owner, oldest first
   (`agency.js:1986-1988`), and assigns each to an eligible agent with `freeHours >= estimateHours`
   (`agency.js:1992`). `agentEligibleForTask` (`agency.js:1232-1240`) requires matching matrix role,
   phase-capable, non-manager, with a subagent. `freeHours` is `max(0, capacityHours - loadFor)`
   (`agency.js:2014-2018`); `loadFor` sums `estimateHours` over tasks the agent owns in `OPEN_STATUSES`
   (`agency.js:1279-1284`, i.e. `ready, in_progress, review` — `agency.js:375`).
2. **Assignment guards.** `assignTask` (`agency.js:1908-1970`) checks token budget first
   (`agency.js:1916-1931`), then an explicit owner's eligibility (`agency.js:1937-1941`), then capacity: if
   `loadFor(agent) + estimateHours > capacityHours`, the task goes to `blocked` with an escalation and
   result `insufficient_capacity` (`agency.js:1948-1957`).
3. **Tick prompt.** The agent is told that open work is already staffed and fits by construction, to start
   it even when the owner shows 0 free hours, because *a full owner is fully booked, not blocked*
   (`server.js:1258-1262`). It must request a gate approver rather than bypass one (`server.js:1257`),
   rebalance only an *over*-capacity owner, never a merely full one (`server.js:1271-1273`), and never assign
   backlog (`server.js:1264-1266`).

Blocked tasks are withheld everywhere: `open_work` filters to `ready`/`in_progress` (`server.js:1202-1203`),
so a `blocked` (or `backlog`) task is not listed as work to delegate. The prompt re-states the distinction
by naming the capacity-bearing statuses.

## 5. Persistence and queue

**Server-owned state.** The office keeps `state/agency.json` in memory (`agency.js:447`) and rewrites it
whenever the board changes; the tick's own write of that file is the daily standup it records
(`server.js:1018-1026`), not the tick loop. Direct edits by agents are forbidden (`server.js:1315`).
`agency.load()` (`agency.js:577-625`) re-reads the file when its size or mtime moved (`stateUnchanged`,
`agency.js:543-545`), refreshing in place (`refreshDb`, `agency.js:554-558`) so long-lived holders see the
current board. `agency.save()` (`agency.js:1080-1111`) is atomic (temp file plus rename,
`agency.js:1096-1099`).

**The merge is three-way and field-level.** `save()` first notices whether another writer changed the file
since this process last read or wrote it (`agency.js:1086-1095`); if so it merges that copy in instead of
overwriting it (`mergeSavedState`, `agency.js:903-910`). The merge resolves every record against a *base* —
the snapshot of the state the two writers last agreed on (`baseState`, `agency.js:478`, refreshed after every
read and every write: `agency.js:598, 1104`; built by `snapshotBase`, `agency.js:798-809`). Per record, per
field (`mergeRecord`, `agency.js:852-871`): a field this process did not change belongs to the other writer,
and the other writer's value is kept; a field this process changed is kept, even when the other writer
changed *other* fields of the same record at the same time. A removal is resolved the same way and wins over
a modification of the same record, so a cancelled task does not come back as open work.

**Merge scope.** `MERGE_TARGETS` (`agency.js:775-785`) is the one list of what is merged: eight collections —
`projects, sprints, tasks, escalations, decisions, standups, activity, lessons` — and one map,
`agentSessions`, resolved key by key (`mergeMap`, `agency.js:1016-1048`) rather than record by record. A
collection is merged record by record against the base (`mergeCollection`, `agency.js:934-990`); a
top-level key the disk copy carries and this process does not is adopted rather than dropped
(`adoptUnknownKeys`, `agency.js:1058-1065`).

**Step counters.** `autonomyUsage` (`server.js:506-517`) persists to `USAGE_FILE` (`server.js:82`, written by
`saveUsage`, `server.js:609`) — the day's tick count and refusal accounting. The ticker's cap is
`maxStepsPerDay` (default 100000, `server.js:449`) plus the rolling hourly cap (`maxTicksPerHour`,
`server.js:456`; `hourlyTickCap`, `server.js:768-775`).

**Queue when no provider.** If `router.selectModel()` returns nothing, the tick enqueues
`{ kind: 'autopilot_tick', … }` via `workQueue.enqueue` (`server.js:1108`), records a `no_provider` refusal
(`server.js:1109`), notifies the owner (`server.js:1112`), and schedules a drain (`server.js:1113`). A served
tick that fails also enqueues one debt (`server.js:1409-1412`; the ticker path owns the retry, and the
queue keeps one waiting item of this kind). `promptAutopilot` on success calls
`workQueue.settle('autopilot_tick', 'served by the tick')` (`server.js:1474`), which closes the owed items.

**The queue file.** `work-queue.js` owns it: the file is `state/work-queue.json` (`work-queue.js:17`). One
waiting item per kind is enough — a second enqueue of the same kind updates the reason and the timestamp
instead of growing the queue (`work-queue.js:93-121`), and duplicates already on disk are collapsed on load
(`work-queue.js:40-58`). `settle` closes every waiting item of that kind (`work-queue.js:75-87`). `drain` tries
at most `max` items, respects `minIntervalMs` between attempts of the same item, and leaves a failed item
waiting with its reason (`work-queue.js:135-169`).

**Drain pays debt.** `drainQueueOnce` (`server.js:2789`) requires something waiting, no kill switch, no
recent tick, at least one due item, a free tick slot, and a selected provider (`server.js:2790-2808`). It
then runs `workQueue.drain` with `fromQueue: true` (`server.js:2810-2817`) — a queued tick bypasses the caps
that throttle *new* starts: the hourly rate cap and the daily step claim are skipped for any non-ticker
consumer (`autonomyTickAllowed`, `server.js:792`), and the daily token budget and the concurrency cap are
skipped when `fromQueue` is set (`server.js:1141, 1161`). The drain still demands a free hourly slot before
it spends a provider probe (`autonomyTickSlotAvailable`, `server.js:1642-1646`, called at `server.js:2806`).
`startQueueDrain` runs this every 2 minutes (`server.js:2828-2830`). The agent's tick stamps
`autonomyUsage[STEP_COUNTERS[consumer].stamps]` (`server.js:1401`), so a queued tick lands in
`queuedTickTimestamps`.

## 6. Safety boundaries

**What autonomy may mutate.**
- Server-owned runtime files only: `RUNS_FILE` (goal/run state), `PROJECTS_FILE`, `USAGE_FILE`,
  `AUTOPILOT_SESSION_FILE`, and the kill switch (paths declared `server.js:79-83`). All writes are through
  the server module — no agent edits them.
- The office's own delivery tree under `OFFICE_ROOT` (docs, code, evidence) is where the agent writes
  deliverables; that work is committed locally by the agent, never pushed (`server.js:1245-1256, 1313-1314`).
- The in-process dispatcher assigns backlog tasks (`server.js:1668`) through `agency.assignTask`, and
  `recordDailyStandup` calls `agency.standup()` once a day (`server.js:1018-1026`). Nothing else in the loop
  writes the board.

**What needs a gate or approver.**
- Phase gates: `Design` approval guard on entering `Development` (`GATES.Development`, `agency.js:112-116`,
  approvers `ui_ux_designer`, `product_owner_product_manager`) and `security_signoff` on entering
  `Deployment` (`agency.js:117-121`, approvers `network_and_security`, `security_operations_soc`).
  `advanceTask` blocks the task when the gate is not approved (`agency.js:2078-2086`); the tick instructs the
  agent to request the correct approver role (`server.js:1257`).
- Task acceptance: only roles in `ACCEPTOR_ROLES` (`client, orchestrator_lead,
  product_owner_product_manager`, `agency.js:151`) or kinds in `ACCEPTOR_KINDS` (`owner, console`,
  `agency.js:152`); a task leaves `review` only as `done` or `in_progress` (`STATUS_TRANSITIONS`,
  `agency.js:428-432`), and an executor may not accept its own work (`isExecutor`, `agency.js:2189-2191`).
  `done` outside the lane is refused (`completion_requires_advance`, `agency.js:2202-2211`).
- Project acceptance is narrower still: only `product_owner_product_manager` or `client` may accept or
  request changes (`project-pipeline.js:58`, enforced at `project-pipeline.js:285-288, 306-309, 328-331`),
  and the accepting role may not have produced the evidence (P7, `project-pipeline.js:181-185`). The
  orchestrator accepts tasks, not projects.
- Autonomy control endpoints (`/stop`, `/start`, `/tick`, `/reap`, budget POST) require the `control` scope
  (`server.js:3134-3235`, `denyScope` at `server.js:306`); the owner token carries
  `board`/`client`/`re-pair` (`server.js:122`) and no `control`, so those remain a roster-principal
  (`orchestrator_lead`, `devops_sre`) action, not an owner one.

**No direct state writes.** Reads do not write (`state()` only derives escalation levels in memory,
`agency.js:2812-2813`; `metrics` derives in memory, `agency.js:2624-2628`). The untrusted-data block is
quoted with `asData` (`server.js:543`), so board strings cannot be read as instructions
(`server.js:1340-1343`).

## 7. The interoffice bridge is not on the tick's path

The tick's board wiring does not touch the interoffice exchange. The bridge is a signed file protocol in its
own right: `io/1`, two offices (`harbor`, `foundry`), a fixed set of message kinds (`interoffice.js:10-23`),
HMAC-SHA256 signing and verification with `timingSafeEqual` (`interoffice.js:42-62`), atomic envelope writes
(`interoffice.js:83-87, 112-115`), signature-checked reads (`interoffice.js:118-137`) and a `processed`
ledger for what has been handled (`interoffice.js:139-149`). The exchange directory is
`/home/shared/interoffice-exchange` unless overridden (`interoffice.js:7-8`).

The office's own leg is wired into the server process only when `INTEROFFICE_BRIDGE_SECRET` is set
(`server.js:1712-1728`), and the bridge runs on its own cadence (`server.js:1723-1724`). It creates work on
the board through the same authenticated HTTP API (`foundry-inbox.js:100, 150`), never by writing `state/`.

## 8. Verification

Run these suites. Each harness prepares its own scratch state directory through `tools/test-state.js`
(`prepareState`), so the live `state/agency.json` — owned by the running server — is never touched; the
rule is stated in `docs/project-task-engine.md §8`. A harness that inherits `AGENCY_STATE_DIR` treats that
variable as the office's live book and refuses to destroy it, falling back to a private scratch directory
with a warning: the environment variable is not what isolates a run.

```text
node tools/project_pipeline_test.js
node tools/agency_transition_test.js
node tools/queue_check.js
node tools/autonomy_budget_test.js
node tools/bridge_test.js
node tools/agency_rules_test.js
node tools/sop-consistency-check.js
```

The queue check also proves the two server-side properties this wiring depends on: no provider →
`workQueue.enqueue({ kind: 'autopilot_tick' })` (`server.js:1108`) and a served tick →
`workQueue.settle('autopilot_tick' …)` (`server.js:1474`).

Corrections made in the latest pass (all documentation-only; no production code changed):

- Every `file:line` citation was re-checked against the current tree and repointed at the symbol it names.
  No symbol had gone away — the line numbers had moved.
- §1 and §5 described `mergeSavedState` as a union merge over seven collections. The code does a **three-way,
  field-level** merge against a base snapshot, over `MERGE_TARGETS` (`agency.js:775-785`): eight collections
  — the seven plus `lessons` — and the map `agentSessions`. §5 now describes the base, the per-field
  resolution and the removal rule.
- §5 named `agency.load()` and `agency.save()` at line numbers that no longer held and listed the obsolete
  merge scope; both are repointed (`agency.js:577-625`, `agency.js:1080-1111`).
- The `/api/autonomy/*` block was cited at `server.js:2455-2556`; the routes now live at
  `server.js:3134-3235`.
- §8's `AGENCY_STATE_DIR=` prefixes were stale and were removed — each harness isolates itself.

## 9. Known limits and follow-ups

1. The board snapshot is taken at the start of the tick; mutations made during the same tick do not refresh
   `board`, so `open_work`, `ownerLoadOf`, and the blocked count describe the pre-tick state (agent follows
   the seeded list).
2. `reviewLane` is not sorted (`server.js:1215`); it follows the board's newest-first storage, unlike
   `open_work`.
3. `queuedStepsToday` is never incremented on the current control flow: the queue's tick bypasses
   `claimAutonomyStep` (`server.js:792`) even though it stamps `queuedTickTimestamps` (`server.js:1401`).
   Only the stamp is a reliable signal today. `claimAutonomyStep` itself *would* increment the counter for
   the `queue` consumer (`server.js:831`; asserted by `tools/autonomy_budget_test.js:57`), so the gap is in
   the live call path, not in the counter.
4. Blocked tasks carry zero committed hours but keep their `ownerId` (`loadFor`, `agency.js:1279-1284`;
   `assignTask`, `agency.js:1948-1957`), so a blocked task can sit on an agent with no capacity penalty;
   nothing in the loop unblocks it once the cause lifts.
5. Capacity is summed across every sprint and project (`loadFor`, `agency.js:1279-1284`), while
   `capacityHours` is called "per sprint" (`agency.js:362`); a heavy multi-project owner can be fully booked
   against hours that were never scoped to one sprint.
6. Token usage is injected, not derived locally: `fetchTokenUsage` must have run before assignment, or
   `assignTask`'s budget check sees stale figures; the engine depends on the server to call it
   (`docs/project-task-engine.md §9`, item 8).
7. Stage ownership is not enforced for stages 1–4 of the project pipeline, and cross-project sequencing
   (P9) is not enforced at all — both live in the design doc and `docs/project-task-engine.md §9`.
8. The agent cannot fully verify its work from the wiring alone; UI changes still require a real-browser
   check via the playwright MCP server, as the prompt itself states (`server.js:1284`).
9. The tick acts with the owner credential, so the office's own acceptance lane is closed by the owner
   principal rather than by a separate acceptor role; the self-acceptance guard (`agency.js:2189-2191`) does
   not catch that, because the executor is the roster agent and the caller is the owner.
10. The merge base narrows the write race; it does not close it. Two writers that change the *same field* of
    the same record inside one base window still resolve to whichever side wrote last (`mergeRecord`,
    `agency.js:852-871`); only changes to different fields of one record are guaranteed to both survive.

## 10. Earlier re-verifications

- 2026-11-09 pass: no drift found.
- 2026-11-09 pass: no drift found; suites then green — `project_pipeline_test.js` 104 passed,
  `agency_transition_test.js` 65 passed, `queue_check.js` 10 passed, `autonomy_budget_test.js` 60 passed,
  `sop-consistency-check.js` 307 passed.
- 2026-11-09 pass: no drift found; `bridge_test.js` and `queue_check.js` green.

The task ids these earlier passes carried (`task_y9z04b`, `task_yiujho`, `task_2eqm3t`, `task_nupzmf`,
`task_fusxlm`, `task_usykp5`) are not in the board's record either — every one of them is absent from the
whole state payload, for the reason given in the provenance note at the head of this document — so the
passes are cited by their date. The findings of each pass are unchanged.

## Re-verification 2026-11-09

- Tick loop and board read: re-checked `runAutonomyTickInner` (`server.js:1099`), the `agency.state()`
  snapshot (`server.js:1190`) and the three board slices (`server.js:1191-1192, 1201-1222`) against the
  current source — accurate, citation for `board.roster`/`agency.workload()` (`agency.js:1318-1345`)
  confirmed.
- Auth and owner credential: re-checked `authenticateRequest` (`server.js:283-299`), `authenticateToken`
  (`server.js:233-264`), `resolvePrincipal` (`server.js:220-231`) and the scope table (`server.js:113-123`) —
  behaviour matches; the doc previously cited only `authenticateToken`, so the one-guard rule was added.
- Open work vs review lane vs backlog partition: re-checked `openWork` (`server.js:1202-1207`),
  `waitingWork` (`server.js:1208-1210`) and `reviewLane` (`server.js:1215`) — sorting and filtering match
  the code; the backlog separation rule (`server.js:1264-1266`) confirmed.
- Delegated task start and result recording: re-checked the status route (`server.js:3602-3620`), the PATCH
  route (`server.js:3583-3600`), the advance route (`server.js:3499-3513`) and the engine rules
  (`agency.js:2024-2097, 2200-2288, 2328-2336, 2834`) — this path was absent from the document; it is now §3.
- Capacity discipline: re-checked `dispatchBacklog` (`agency.js:1984-2012`), `assignTask`
  (`agency.js:1908-1970`), `loadFor`/`freeHours` (`agency.js:1279-1284, 2014-2018`) and the prompt rules
  (`server.js:1257-1273`) — no drift.
- Queue and persistence: re-checked `work-queue.js` (one waiting item per kind, `settle`, `drain`), the
  enqueue/settle/drain wiring in `server.js` (`server.js:1108, 1409-1412, 1474, 2789-2830`) and
  `agency.load`/`save` (`agency.js:577-625, 1080-1111`) — the cap-bypass citations were stale and have been
  corrected; queue file semantics added.
- Safety boundaries: re-checked the gates (`agency.js:111-122`), acceptance rules
  (`agency.js:151-152, 428-432, 2189-2191, 2212-2255`), project acceptance (`project-pipeline.js:58, 285-331`)
  and the control scope (`server.js:3134-3235, 306`) — the acting principal of the tick was mis-stated and
  has been corrected.
- Interoffice boundary: re-checked `interoffice.js` — it is a signed, file-based protocol with no board
  access; the office's leg is wired only under `INTEROFFICE_BRIDGE_SECRET` (`server.js:1712-1728`). Now §7.
- Verification commands:
    node tools/bridge_test.js — 44 passed, 0 failed
    node tools/queue_check.js — 10 passed, 0 failed
    node tools/agency_rules_test.js — 88 passed, 0 failed
    node tools/sop-consistency-check.js — 307 passed, 0 failed
- Drift found and corrected: five stale or wrong statements — the `/api/autonomy/status` counter citations,
  the queued-tick cap-bypass citations, the tick's acting principal, the `/api/autonomy/budget` block bound,
  and the missing citations for `completion_requires_advance` and `isExecutor`. The write path (§3), the queue
  file semantics (§5) and the interoffice boundary (§7) were missing behaviour and have been added.

## Re-verification 2026-12-05

- Citations: all 207 `file:line` citations in this document were opened and compared with what the document
  says each one is — 126 to `server.js`, 62 to `agency.js`, 5 to `work-queue.js` (193), plus 7 to
  `interoffice.js` and 7 to `project-pipeline.js` (14). Every symbol the document names still exists; the
  line numbers had moved, so 193 were repointed and 14 were already right. No citation was dropped, and the
  earlier history entries were repointed with them, because this document's rule is that every citation
  points at current source.
- Persistence: `agency.load()` and `agency.save()` are at `agency.js:577-625` and `agency.js:1080-1111`. The
  merge is no longer a union: it is a three-way, field-level merge against a base snapshot (`baseState`,
  `agency.js:478`) over `MERGE_TARGETS` (`agency.js:775-785`) — eight collections (`projects, sprints, tasks,
  escalations, decisions, standups, activity, lessons`) and the map `agentSessions`. §1 and §5 now say so;
  the seven-collection union description was wrong and has been replaced.
- Tick loop and board read: re-checked `runAutonomyTickInner` (`server.js:1099`), the `agency.state()`
  snapshot (`server.js:1190`), the reap and recovery calls (`server.js:1160, 1186-1189`) and the three board
  slices (`server.js:1191-1192, 1201-1222`).
- Auth and the acting principal: re-checked `authenticateRequest` (`server.js:283-299`), `authenticateToken`
  (`server.js:233-264`), `resolvePrincipal` (`server.js:220-231`), the scope table (`server.js:113-123`) and
  the owner's principal (`server.js:225`). The tick still acts as `owner`/`client`.
- Report side: the `/api/autonomy/*` routes moved to `server.js:3134-3235`; `fetchTokenUsage` is at
  `server.js:2243` and calls `agency.setRoleTokenUsage` at `server.js:2374`; `buildStatusReport` is at
  `server.js:2399`.
- Write path (§3) and capacity discipline (§4): the routes are at `server.js:3499-3513, 3583-3600,
  3602-3620` and the engine rules at `agency.js:2024-2097, 2200-2288, 2328-2336, 2834`; the dispatcher and its
  guards at `agency.js:1908-1970, 1984-2012`.
- Queue: `drainQueueOnce` is at `server.js:2789`, `startQueueDrain` at `server.js:2828-2830`; the
  enqueue/settle wiring at `server.js:1108, 1409-1412, 1474`.
- Verification (§8): all seven suites named still exist in `tools/` and still exercise what they claim. The
  `AGENCY_STATE_DIR=` prefixes were removed — each harness prepares its own scratch state directory through
  `tools/test-state.js`, and the environment variable is now read as the office's live book and refused.
- Suites: the checks for the areas this document describes were executed in this pass, not only cited.
  `sop-consistency-check.js` 307 passed, 0 failed; `agency_rules_test.js` 146 passed, 0 failed;
  `agency_transition_test.js` 99 passed, 0 failed; `service_drift_check.js` 33 passed, 0 failed, drift
  verdict `clean (serving 5fe84a7, tree 5fe84a7)`. The earlier statement that the suites were not
  executed is withdrawn: it was true of that delegate's pass — it could not run a shell command — and it
  left the pass without counts. The counts above are this pass's.

**Correction (2026-12-05).** As of 2026-12-05 an id is derived from the work
it names — the project's name, the task's title, its phase and its role — by
the new owner `task-id.js`, so the statement above describes the state before
that change. The tasks already on the board keep the random ids they were
minted with; there was no migration, and this document's provenance note about
the ids its earlier passes carried still stands. The record is
`docs/task-id-determinism-2026-12-05.md`.
