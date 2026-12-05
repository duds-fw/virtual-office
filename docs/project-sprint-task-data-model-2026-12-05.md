# Project, Sprint and Task — Data Model

**Owner:** Product Owner (`po`) · **Date:** 2026-12-05 · **Board task:** *Define project & sprint data model*

Sources: `agency.js`, `project-pipeline.js`, `office-paths.js`, `deliverable-ref.js`, `capacity.js`, `server.js`, `docs/design-project-pipeline.md`, and `docs/agency-data-model.md` (the long-form companion, cited as such).

---

## 1. Purpose and scope

**What this decides.** The shape of the three records the board is built from — `projects[]`, `sprints[]`, `tasks[]` — as the engine actually writes them: which fields exist, who writes each, and which invariant holds. Also the relations between the three, the capacity model, the status vocabularies and their transitions, and where the board is persisted.

**What this does not decide.** The obligations. What a project owes its client, what a sprint must contain, what a task must produce — those live in `docs/agency-requirements.md`; the stage order they hang on lives in `docs/design-project-pipeline.md`. Where the code enforces a rule, this names the function that enforces it. Where a rule is written but not enforced, this says so and the question goes to §8.

**Companion.** `docs/agency-data-model.md` covers the same three entities plus standup, activity, escalation, decision and agent session, and keeps a running list of where code and documents disagree. This document does not repeat it; it cites it.

**Precedence.** The code wins. `agency.js` is the mechanism, `project-pipeline.js` owns the stage rules, `docs/agency-decisions.md` is the authority.

**Verification.** Every table below names the code that owns it, and §7 names the owner of each entity. The `file:line` citations were read against the working tree on 2026-12-05.

---

## 2. The three entities

Each table gives field | type | required | written by | invariant | evidence.

### 2.1 Project — `projects[]`

Created by `createProject` (`agency.js:1475-1511`); moved by `transitionProject` (`agency.js:1524-1582`); stage rules in `project-pipeline.js`.

| field | type | required | written by | invariant | evidence |
|---|---|---|---|---|---|
| `id` | string | yes | `createProject` | `proj_` + 6 base36 chars; the collection's key | `agency.js:1478` |
| `name` | string | yes | `createProject` | free text; defaults to `Untitled project` | `agency.js:1479` |
| `goal` | string | yes | `createProject` | free text; defaults to `''`; a goal is not a criterion | `agency.js:1480` |
| `client` | string | yes | `createProject` | free text; defaults to `internal` | `agency.js:1481` |
| `status` | enum(7) | yes | `createProject`, `transitionProject`, `defaultDb` | `registered, triaged, planning, delivering, acceptance, done, cancelled`; `active` is derived, never stored | `agency.js:1482`; `project-pipeline.js:18-26, 29, 69-71` |
| `acceptanceCriteria` | object[] | yes (may be empty) | `createProject`, `writeAcceptanceCriteria`, `setAcceptanceCriteria`, `mergeAcceptanceCriteria`, `verifyCriterion` | each criterion is `{id, text, met, metBy[], evidence, verifiedBy[], verifiedRole}`, plus `verifiedAt` once it is verified; the verdict fields are never taken from the caller, and the verifier is the caller the office authenticated; the checklist is written only by a caller whose role may accept the project (`product_owner_product_manager` or `client`) and a write that says nothing about merging merges when the project already carries a verified criterion | `agency.js:1485, 1588-1598, 1614-1629, 1679-1750, 1642-1715`; `project-pipeline.js:165-173, 194` |
| `delivery` | object or null | yes | `createProject`, `transitionProject` | `null` until the project enters `acceptance`; then the caller's `opts.delivery` stored verbatim — the engine assembles nothing | `agency.js:1487, 1549-1551` |
| `budgetHours` | number | yes | `createProject` | defaults to `480`; overrun measured against hours spent on done tasks | `agency.js:1488`; `project-pipeline.js:361-362` |
| `dueAt` | number or null | yes | `createProject` | `null` = no deadline | `agency.js:1489` |
| `triagedAt` | ms or null | yes | `transitionProject` | stamped on entry to `triaged` | `agency.js:1490, 1548` |
| `acceptedAt` | ms or null | yes | `transitionProject` | stamped on `done`; cleared when acceptance is sent back to `planning` | `agency.js:1491, 1553, 1570` |
| `closedAt` | ms or null | yes | `transitionProject` | stamped on `done` and on `cancelled` | `agency.js:1492, 1554, 1559` |
| `acceptedBy` | matrixRole or null | yes | `transitionProject` | the role that closed the project; `null` while live | `agency.js:1493, 1555` |
| `ratified` | boolean | yes | `transitionProject` | true only when the accepting role was `client` | `agency.js:1494, 1556` |
| `createdAt` | ms | yes | `createProject` | set once at creation | `agency.js:1495` |
| `handoff` | object or null | yes | `createProject`, `newHandoff`, `recordHandoff` | `to` must be a known partner office (`HANDOFF_OFFICES` is `['harbor']`); the record carries `to, state, partnerProjectId, proposalMessageId, sentAt, deliveryMessageId, deliveredAt, decision, decidedAt, decidedBy, note, evidence, verdictSentAt, createdAt`; `state` ∈ `requested, proposed, delivered, accepted, rework_requested, rejected` and moves only along `HANDOFF_TRANSITIONS` | `agency.js:1356, 1370-1392, 1396-1411, 1442-1455, 1498, 1500-1506` |
| `cancelReason` | string or null | absent until cancelled | the server's cancel route | the reason the project was cancelled; written by the route, not by the engine | `server.js:3910-3924` |
| `legacyStatus` | string | absent unless repaired | `migrateProject` | the status a record carried before migration; kept, never discarded | `project-pipeline.js:393-405` |

The collection is merged record by record against another writer's copy (`MERGE_TARGETS`, `agency.js:775-785`).

### 2.2 Sprint — `sprints[]`

Created by `createSprint` (`agency.js:1766-1803`); closed by `closeSprint` (`agency.js:1813-1826`) or `closeProjectSprints` (`agency.js:1839-1850`, internal to the engine).

| field | type | required | written by | invariant | evidence |
|---|---|---|---|---|---|
| `id` | string | yes | `createSprint` | `sprint_` + 6 base36 chars | `agency.js:1790` |
| `projectId` | string | yes | `createSprint` | the project must exist (`unknown_project`) | `agency.js:1769-1771, 1791` |
| `name` | string | yes | `createSprint` | free text; defaults to `Sprint N` | `agency.js:1792` |
| `goal` | string | yes | `createSprint` | free text; defaults to `''` | `agency.js:1793` |
| `startDate` | ms | yes | `createSprint` | now, at creation | `agency.js:1794` |
| `endDate` | ms | yes | `createSprint` | `startDate + days * 86400000`; `days` defaults to 14 | `agency.js:1795` |
| `status` | `active` or `completed` | yes | `createSprint`, `closeSprint`, `closeProjectSprints` | one active sprint per project — opening a sprint completes the incumbent | `agency.js:1782-1788, 1796, 1817-1819, 1843` |
| `createdAt` | ms | yes | `createSprint` | set once at creation | `agency.js:1797` |
| `completedAt` | ms | absent until closed | `createSprint` (the incumbent it closes), `closeSprint`, `closeProjectSprints` | stamped when the sprint completes | `agency.js:1786, 1820, 1844` |
| `closedReason` | string or null | absent until closed | `closeSprint`, `closeProjectSprints` | why the sprint ended; a project close names the project and its new status | `agency.js:1821-1822, 1845` |

### 2.3 Task — `tasks[]`

Created by `createTask` (`agency.js:1854-1902`); patched by `updateTask` (`agency.js:2834-3023`); moved by `setTaskStatus` (`agency.js:2328-2384`) and `advanceTask` (`agency.js:2024-2097`); staffed by `assignTask` (`agency.js:1908-1970`); removed from the board by `cancelTask` (`agency.js:3026-3038`).

| field | type | required | written by | invariant | evidence |
|---|---|---|---|---|---|
| `id` | string | yes | `createTask` | `task_` + 6 base36 chars | `agency.js:1876` |
| `projectId` | string | yes | `createTask`, `updateTask` | the project must exist; a patch may only restate the same project (`project_mismatch`) | `agency.js:1856-1857, 1877, 2847-2850` |
| `sprintId` | string or null | yes | `createTask`, `updateTask` | the sprint must exist and belong to the same project, else `sprint_project_mismatch`; `null` when the project has no active sprint | `agency.js:1865-1872, 1878, 2852-2857` |
| `title` | string | yes | `createTask`, `updateTask` | defaults to `Untitled task`; trimmed on patch | `agency.js:1879, 2981` |
| `description` | string | yes | `createTask`, `updateTask` | trimmed on write; `undefined` when not supplied at creation | `agency.js:1880, 2982` |
| `phase` | enum(7) | yes | `createTask`, `updateTask`, `advanceTask` | `Planning, Analysis, Design, Development, Review, Deployment, Operations`; an unknown phase at creation coerces to `Planning` | `agency.js:88, 1858, 1881, 2859-2870` |
| `role` | matrixRole | yes | `createTask`, `updateTask`, `advanceTask` | the executing role; a named role must be on the roster (`invalid_role`) and eligible for the phase (`role_not_eligible`); with no role named, `defaultRoleForPhase` derives one | `agency.js:1187-1189, 1207-1212, 1859-1863, 1882` |
| `estimateHours` | number | yes | `createTask`, `updateTask` | finite and within 0.25–200; defaults to 8 | `agency.js:435-436, 1181-1184, 1873, 1883` |
| `points` | number | yes | `createTask`, `updateTask` | `max(1, round(estimateHours / 4))`; recomputed when the estimate changes | `agency.js:1171-1173, 1884, 2997-3000` |
| `ownerId` | roster id or null | yes | `assignTask`, `updateTask`, `advanceTask` | `null` = unstaffed; `advanceTask` clears it on every phase advance; a changed role clears it and returns the task to `backlog` | `agency.js:1885, 1959, 2093, 3015-3020` |
| `createdBy` | agent id or null | yes | `createTask` | the caller's id, or `null` | `agency.js:1886` |
| `status` | enum(7) | yes | `createTask`, `setTaskStatus`, `updateTask`, `advanceTask` | `backlog, ready, in_progress, review, blocked, done, cancelled`; a status outside the vocabulary is refused, never stored | `agency.js:402, 1176-1178, 1887, 2334` |
| `gates` | object | yes | `approveGate` | `{<gateId>: 'approved', <gateId>_by, <gateId>_byAgent, <gateId>_at}` | `agency.js:1888, 2438-2442` |
| `blockedReason` | string or null | yes | `assignTask`, `setTaskStatus`, `advanceTask` | set when blocked, cleared on every other status | `agency.js:1889, 1919, 1951, 2071, 2092, 2373-2377` |
| `createdAt` | ms | yes | `createTask` | set once at creation | `agency.js:1890` |
| `startedAt` | ms or null | yes | `setTaskStatus`, `advanceTask`, `applyStatusTransition` | stamped on entry to `in_progress`; backfilled from `createdAt` on close so lead time is measurable | `agency.js:1891, 2070, 2091, 2313, 2346` |
| `completedAt` | ms or null | yes | `advanceTask`, `applyStatusTransition` | stamped when the task closes | `agency.js:1892, 2068, 2312` |
| `dueAt` | ms or null | yes | `createTask` | the end date of the sprint the task sits in; `null` when it sits in no sprint | `agency.js:1893` |
| `deliverable` | object or null | yes | `updateTask`, `migrateTask` | `{kind, summary, ref, url, at}`; `summary` required before close, and a `code` deliverable additionally needs a `ref` that resolves; a migrated deliverable also carries `migrated: true` | `agency.js:1894, 2926-2932, 2032-2066`; `project-pipeline.js:436-446` |
| `acceptanceStatus` | enum(3) | yes | `createTask`, `applyStatusTransition`, `updateTask` | `pending, accepted, changes_requested`; a verdict other than `pending` needs an acceptor who is not the executor | `agency.js:1895, 2310-2324, 2883-2902` |
| `attachments` | object[] | yes | `updateTask` | `{kind, name, summary, at}`; at most 8, kind ∈ `screenshot, file`, name matches `ATTACHMENT_NAME_RE`, summary ≤ 280 chars | `agency.js:132-135, 1896, 2937-2965` |
| `defect`, `defectAt` | boolean, ms | absent until written | `markDefect`, via `applyStatusTransition` and `updateTask` | sticky: written when the review lane sends the work back, and when a patch records a `changes_requested` verdict; a later acceptance does not clear it | `agency.js:2297-2300, 2315-2319, 2991` |

**Field presence is not uniform.** `createTask` writes all twenty-one fields. The seeded backlog writes a narrower record — sixteen fields, without `description`, `createdBy`, `deliverable` or `attachments` (`seedSprintOne`, `agency.js:728-745`) — and `migrateTask` backfills `acceptanceStatus` alone (`project-pipeline.js:429-448`). A reader of the state file must treat those four keys as absent, not empty.

---

## 3. Relations and ownership

### 3.1 The chain

`project` → `sprint` → `task`: `sprint.projectId` → `project.id`; `task.sprintId` → `sprint.id`; `task.projectId` → `project.id` (`agency.js:1791, 1877-1878`).

- A task may only sit in a sprint of its own project — checked at creation (`agency.js:1868-1869`) and on a sprint move (`agency.js:2855-2856`).
- One active sprint per project: opening a sprint completes the incumbent in the same write (`agency.js:1782-1788`).
- A project in `registered` or `triaged` may not have an active sprint (P1) — `createSprint` refuses with `illegal_project_transition` (`agency.js:1773-1780`) and the stage machine refuses it from the other side (`project-pipeline.js:232-240`).
- A closed project may not take a new sprint, and a sprint never outlives its project (P1b): `done` and `cancelled` are refused the same way (`agency.js:1776-1780`), and a project that reaches `done` or `cancelled` closes its active sprints in that transition's own write (`agency.js:1564-1566`, `1839-1850`).

### 3.2 Role and owner fields

| field | holds | meaning | evidence |
|---|---|---|---|
| `task.role` | matrixRole | the capability the task carries; the phase table says which role each phase expects (`PHASE_ROLE`, `agency.js:100-108`), the roster says who is here — the two are independent (`agency.js:90-99`) | `agency.js:1882` |
| `task.ownerId` | roster id | the person who has the task; `null` means unstaffed | `agency.js:1885` |
| `task.createdBy` | agent id | who asked for the task | `agency.js:1886` |
| `project.acceptedBy` | matrixRole | who closed the project | `agency.js:1493, 1555` |
| `handoff.decidedBy` | string | who decided the interoffice request | `agency.js:1406` |

The default role for a phase comes from `PHASE_ROLE`, falling back to the first staffed role that can work the phase, so no task is created for a role nobody holds (`defaultRoleForPhase`, `agency.js:1207-1212`). A phase advance keeps the current role when it can still serve the phase (`roleForPhase`, `agency.js:1222-1225`).

### 3.3 The capacity model

**Where the hours come from.** `capacityHours` is a property of the capability catalogue (`CAPABILITIES`, `agency.js:243-270`), copied onto the roster by `buildRoster` (`agency.js:290-318`) and assembled for this site as `ROSTER` (`agency.js:363`). The roster is validated at load: every phase needs a staffable worker, every gate a staffed approver, and someone must be able to accept (`validateRoster`, `agency.js:329-360`). The catalogue is not board state and is never persisted.

| figure | formula | evidence |
|---|---|---|
| load | `Σ estimateHours` over tasks owned by the agent in `ready`, `in_progress` or `review` | `agency.js:375, 1279-1284` |
| capacity | `capacityHours` from the catalogue | `agency.js:243-270, 311` |
| free hours | `max(0, capacityHours − load)` | `agency.js:2014-2018`, `1330` |
| utilization | `load / capacityHours` | `agency.js:1331` |
| status | `manager`; else `working` if load or tokens > 0; else `idle` | `agency.js:1338` |

`workload(today)` reports the roster with those figures and the day-scoped token measurement beside them (`agency.js:1318-1345`); served at `GET /api/agency/workload` (`server.js:3465-3468`).

**The staffing rule.** One function, used by auto-assign and by an explicitly chosen owner alike: the agent's matrix role must equal the task's role, the agent must work the task's phase, the agent must not be a manager, and the agent must have a subagent (`agentEligibleForTask`, `agency.js:1232-1240`).

**Two refusals at assignment.** `load + estimateHours > capacityHours` blocks the task, records a reason and raises an escalation (`insufficient_capacity`, `agency.js:1948-1957`). A role whose daily token budget is spent takes no more work (`role_token_budget_exhausted`, `agency.js:1916-1931`); the cap defaults to 4,000,000 tokens per role per day and the orchestrator lead is exempt (`agency.js:171, 199`).

**What `capacity.js` is not.** It is the dashboard's read model — host resources, the provider's quota windows, the daily token plan and the model hierarchy — and it writes nothing (`capacity.js:83-110, 123-166, 178-215, 223-266`). Role hours are reserved by `agency.js` alone; `capacity.js` holds no per-role hours.

**Scope, stated plainly.** `loadFor` filters on owner and status only, so a role's committed hours count across every sprint and every project the office runs (`agency.js:1279-1284`), while the engine's own comment calls `capacityHours` "per sprint (2 weeks)" (`agency.js:362`). The two statements do not agree; §8 carries the question.

---

## 4. Lifecycle

### 4.1 Task statuses

| from | to | who may make it | what it requires | evidence |
|---|---|---|---|---|
| — | `backlog` | any caller | the project exists; a named role must be on the roster and eligible for the phase; the estimate is within 0.25–200 | `agency.js:1856-1874, 1887` |
| `backlog` | `ready` | any caller holding a matrix role | a plain status write; `assignTask` also makes it when it staffs the task, and only then with an eligible agent that has the hours | `agency.js:1960, 2287` |
| any | `in_progress` | any caller holding a matrix role | the status is in the vocabulary; `startedAt` is stamped | `agency.js:2334, 2346, 2386-2392` |
| `in_progress` | `review` | the executor, or an acceptor | current status is `in_progress`, else `invalid_transition` | `agency.js:2278-2285` |
| `review` | `done` | an acceptor who is not the executor | the phase's gate is approved; a deliverable with a non-empty `summary`; a `code` deliverable carries a `ref` that resolves | `agency.js:2202-2255` |
| `review` | `in_progress` | an acceptor who is not the executor | the lane's only other exit; the task is marked a defect | `agency.js:2257-2276, 2315-2319` |
| any other | `done` | nobody | refused with `completion_requires_advance` — outside the lane, completion is `advanceTask`'s job | `agency.js:2202-2211` |
| any | `blocked` | any caller holding a matrix role | `blockedReason` recorded and an escalation raised | `agency.js:2373-2375` |
| any but `review` | `cancelled` | any caller holding a matrix role | a plain status write; the record stays on the board | `agency.js:2287, 2376-2380` |
| `in_progress` or `review` | — | nobody | `cancelTask` refuses with `task_in_progress`; the `DELETE` route removes the task and its escalations from the board entirely | `agency.js:3026-3038`; `server.js:3578-3582` |
| any | any other known status | any caller holding a matrix role | accepted as a plain status write; the acceptance verdict is cleared when work moves to `in_progress` | `agency.js:2287, 2322-2324` |

A caller must carry a matrix role: `_asCaller` turns a bare string into an agent caller and refuses anything else with `caller_required` (`agency.js:2386-2392`).

### 4.2 Phase advance and the gates

The phase order is fixed (`agency.js:88`): `Planning → Analysis → Design → Development → Review → Deployment → Operations`.

`advanceTask` moves one phase at a time (`agency.js:2024-2097`):

- The last phase (`Operations`) closes the task. It requires a deliverable with a non-empty `summary` (`missing_deliverable`), and for a `code` deliverable a `ref` (`missing_deliverable_ref`) that resolves (`unresolved_deliverable_ref`) — `agency.js:2032-2066`; `deliverable-ref.js:78, 267-287`.
- Any other phase requires the **next** phase's gate to be approved. If it is not, the task is blocked with `awaiting <label>` and the call is refused with `gate_pending` — `agency.js:2078-2086`.
- On success the phase advances, the role is re-derived, the status becomes `ready`, `startedAt` is stamped if unset, `blockedReason` is cleared and `ownerId` is set to `null` — `agency.js:2088-2093`.

A `PATCH` may not skip a phase: the phase may only move to the next one, and only when that phase's gate is approved (`phase_change_requires_advance`, `agency.js:2859-2870`).

**Gate table** (`GATES`, `agency.js:110-122`):

| phase guarded | gate id | label | approver roles | evidence |
|---|---|---|---|---|
| `Development` | `design_approval` | Design approval | `ui_ux_designer`, `product_owner_product_manager` | `agency.js:112-116` |
| `Deployment` | `security_signoff` | Security sign-off | `network_and_security`, `security_operations_soc` | `agency.js:117-121` |

`approveGate` requires: a caller that is an agent holding the `approve` scope (`agency.js:2395-2399`); a known gate id (`2403-2404`); a gate belonging to the task's current phase or the next one (`2406-2429`); the gate not already approved (`2431-2433`); and the caller's matrix role to be one of the gate's `approverRoles` (`2434-2436`). It then records the gate, the approving role, the approving agent and the time (`2438-2442`).

### 4.3 Project stages

The stage order and the legal edges (`project-pipeline.js:18-55`):

```
registered → triaged → planning → delivering → acceptance → done
      ↘         ↘          ↘            ↘            ↘        (cancelled reachable from every live stage)
acceptance → planning        (request changes)
```

| from | to | who may make it | what it requires | evidence |
|---|---|---|---|---|
| — | `registered` | any caller | the project is created already in the stage vocabulary | `agency.js:1482` |
| `registered` | `triaged` | **any role** — no actor check on this edge | the acceptance checklist is written by the triage route | `project-pipeline.js:256-336`; `server.js:3785-3807` |
| `triaged` | `planning` | **any role** — no actor check on this edge | the checklist is non-empty and every criterion text is a falsifiable claim (P2); no active sprint may exist (P1) | `project-pipeline.js:273-276, 138-154, 232-240, 280-281` |
| `planning` | `delivering` | **any role** — no actor check on this edge | the P1 sprint check only, which passes for any status past `triaged` | `project-pipeline.js:256-336, 280-281` |
| `delivering` | `acceptance` | `product_owner_product_manager` or `client` (P8) | the accepting role must differ from every role that produced a `metBy` task (P7) | `project-pipeline.js:285-302, 190-192` |
| `acceptance` | `done` | `product_owner_product_manager` or `client` (P8) | P4: every criterion met, every met criterion names a task, every referenced task is `done` and belongs to this project | `project-pipeline.js:306-325, 200-226` |
| `acceptance` | `planning` | an authorised acceptor (P8) | the request-changes path; the verdict and every criterion's `met`/`evidence` are cleared | `project-pipeline.js:328-332`; `agency.js:1569-1577` |
| any live stage | `cancelled` | any role — no actor check on this edge | `closedAt` is stamped and the project's active sprints are closed in the same write | `project-pipeline.js:37-45`; `agency.js:1558-1566` |

The stage machine is `project-pipeline.js:canTransition` (`project-pipeline.js:256-336`); `transitionProject` (`agency.js:1524-1582`) supplies the context and performs the move only once the machine has approved it. The order used for progress reporting is `PROJECT_STAGE_ORDER` (`project-pipeline.js:48-55`).

---

## 5. Persistence

### 5.1 Where the board lives

| what | where | owner | evidence |
|---|---|---|---|
| the board | `<state dir>/agency.json` | `agency.js` | `agency.js:25` |
| the state directory | `AGENCY_STATE_DIR` if set, else `<office root>/state` | `office-paths.js` | `office-paths.js:53-56` |
| the office root | `AGENCY_ROOT` if set, else the directory `office-paths.js` lives in | `office-paths.js` | `office-paths.js:51, 59` |
| the credential store | `AGENCY_CREDENTIALS_FILE` if set, else `<state dir>/credentials.json` | `office-paths.js` | `office-paths.js:76-79` |
| the repository registry | `AGENCY_REPOSITORIES_FILE` if set, else `<root>/config/repositories.json` | `office-paths.js` | `office-paths.js:95-97` |

`office-paths.js` is the only module allowed to turn the office's environment into a path; every other module asks it (`office-paths.js:19-30`). The environment is read once at load and cached, so every module that requires it reads the same path (`office-paths.js:36-40`).

### 5.2 The write

`save()` (`agency.js:1080-1111`):

1. If the file's size or mtime changed since this process last saw it, the other writer's copy is read and merged in rather than overwritten (`agency.js:1086-1095`).
2. The board is serialised to `agency.json.tmp` (`agency.js:1096`).
3. The temp file's fingerprint is taken and it is renamed over the real file, so a reader never sees half a board (`agency.js:1097-1098`).
4. The fingerprint is updated and the merge base re-snapshotted (`agency.js:1099-1104`).
5. On failure the temp file is removed and `save()` returns `false` — the caller keeps the change in memory and reports it as unpersisted (`agency.js:1106-1110`).

The merge is a three-way merge at field granularity against a base snapshot of the state the two writers last agreed on (`MERGE_TARGETS`, `agency.js:775-785`; `snapshotBase`, `agency.js:798-809`). It resolves modifications **and** removals: a record one side dropped relative to the base is dropped in the result, so a cancellation is not undone by the other writer's stale copy (`docs/agency-data-model.md` §6, items 15-16).

### 5.3 The read

`load()` (`agency.js:577-625`):

- The file on disk is the truth. The in-memory copy is served only while the file's size and mtime still match (`stateUnchanged`, `agency.js:543-545`).
- A file that cannot be parsed is not overwritten while this process still holds a state; the loaded state is kept (`agency.js:607-612`).
- A first start with no state at all reseeds and writes over it (`agency.js:613-623`): one project in `delivering`, one 14-day sprint and the Sprint 1 backlog (`defaultDb`, `agency.js:482-520`; `seedSprintOne`, `agency.js:701-749`).

### 5.4 The migration path

Every state the office reads — the seed, a file parsed for the first time, and a file another writer has changed — is brought onto the pipeline model (`migrateLegacyState`, `agency.js:689-698`, called from `load()` at `agency.js:604`):

| what | repair | evidence |
|---|---|---|
| a project with the legacy status `active` | status becomes `delivering` | `project-pipeline.js:389-392` |
| a project with an unrecognised status | normalised to `registered`; the original kept in `legacyStatus`, never discarded | `project-pipeline.js:393-405` |
| a project missing pipeline fields | `acceptanceCriteria`, `delivery`, `dueAt`, `triagedAt`, `acceptedAt`, `closedAt`, `acceptedBy`, `ratified`, `handoff` filled with their empty values | `project-pipeline.js:406-416` |
| a task missing `acceptanceStatus` | backfilled to `pending` | `project-pipeline.js:432-435` |
| a task closed before the deliverable field existed | gains a deliverable that says so honestly, marked `migrated: true` | `project-pipeline.js:436-446` |
| a task whose role no agent could ever hold | role re-derived from the phase table; an owner that no longer qualifies is cleared, and the task returns to `backlog` if it was `ready` or `in_progress` | `agency.js:636-653` |

The repair is idempotent and the file is written only when it changed something, so a re-read costs a read and no write (`agency.js:692-697`).

### 5.5 What the server refuses to do

- **An unauthenticated request.** Every `/api/*` path goes through one credential guard, and the resolved caller is the only identity the domain sees (`server.js:3042-3051`).
- **A cross-origin request** from an origin not on the allow list (`server.js:3026-3033`).
- **Being read around.** The office's own instruction to its agent is that the server owns `state/agency.json` and it is never read directly (`server.js:1315`); the API is the supported surface.
- **A write that breaks a rule** — and reports it: a refused status write answers 400, 404 or 409 with a reason code (`server.js:3602-3620`), a refused PATCH likewise (`server.js:3583-3600`), a refused assignment or advance answers 409 (`server.js:3484-3497, 3499-3513`).
- **Serving evidence it does not have.** An attachment must be claimed by the task, must be a plain file name, and must be of a servable type; anything else is 404, 400 or 415 (`server.js:3544-3575`).

### 5.6 The board as served

`GET /api/agency/state` returns the phases, the gates, the escalation path, the projects, the sprints, the tasks, the roster as a workload, the escalations, the last 50 activity entries, the metrics and the standup (`agency.js:2810-2831`; `server.js:3410-3413`). A read never writes: escalation levels are derived in memory only (`agency.js:2812-2813`).

---

## 6. Acceptance checklist

Each claim is one sentence that is true or false.

| # | claim | met | evidence | note |
|---|---|---|---|---|
| 1 | `createProject` writes sixteen fields on every project, including `acceptanceCriteria` and `handoff`. | true | `agency.js:1477-1499` | `handoff` is `null` unless a partner office is named. |
| 2 | A stored project status is one of the seven pipeline statuses and `active` is never stored. | true | `project-pipeline.js:18-26`; `agency.js:1482` | `active` is a derived alias for `planning` and `delivering`. |
| 3 | `createSprint` writes eight fields on every sprint. | true | `agency.js:1789-1798` | `completedAt` and `closedReason` appear only when the sprint closes. |
| 4 | `createTask` writes twenty-one fields on every task. | true | `agency.js:1875-1897` | The seeded backlog writes sixteen (`agency.js:728-745`); `description`, `createdBy`, `deliverable` and `attachments` are absent until written. |
| 5 | The board file is `<state dir>/agency.json` and the state directory is resolved by `office-paths.js`. | true | `agency.js:25`; `office-paths.js:53-56` | `agency.js` asks `office-paths.js` rather than composing a path. |
| 6 | `save()` writes to a temp file and renames it over the real file. | true | `agency.js:1096-1098` | The rename keeps a reader from seeing half a board. |
| 7 | `save()` merges another writer's records before writing, against a base snapshot of the last agreed state. | true | `agency.js:1086-1095, 798-809, 775-785` | The merge resolves modifications and removals, not only additions. |
| 8 | The legacy migration runs on every state the office reads and writes the file only when it changed something. | true | `agency.js:604, 689-698` | A re-read with nothing to fix costs a read and no write. |
| 9 | A project carrying an unrecognised status is normalised to `registered` and the original kept in `legacyStatus`. | true | `project-pipeline.js:393-405` | An unknown value is never discarded silently. |
| 10 | A task closed before the deliverable field existed gains a deliverable marked `migrated: true`. | true | `project-pipeline.js:436-446` | The backfill records the fact of completion rather than inventing a claim. |
| 11 | A project status may move only along the seven-stage transition table, with `cancelled` reachable from every live stage. | true | `project-pipeline.js:37-45, 77-82` | `done` and `cancelled` are terminal. |
| 12 | The `registered → triaged → planning → delivering` edges check no acting role in the code. | true | `project-pipeline.js:256-336` | The acting-role checks begin on the acceptance edge at line 285. |
| 13 | Leaving `triaged` requires a non-empty checklist whose criterion text is a falsifiable claim. | true | `project-pipeline.js:273-276, 138-154, 100-129` | P2, enforced on the `triaged → planning` edge. |
| 14 | A project reaches `done` only when every criterion is met, every met criterion names a task, and every referenced task is done and belongs to that project. | true | `project-pipeline.js:200-226, 306-325` | P4, enforced on the `→ done` edge. |
| 15 | A project in `registered` or `triaged` may not have an active sprint. | true | `project-pipeline.js:232-240`; `agency.js:1773-1780` | Enforced from both the stage machine and `createSprint`. |
| 16 | A task in a gated phase may not be accepted until that phase's gate is approved. | true | `agency.js:2226-2235` | The refusal reason is `gate_pending`. |
| 17 | `design_approval` is signed by `ui_ux_designer` or `product_owner_product_manager`, and `security_signoff` by `network_and_security` or `security_operations_soc`. | true | `agency.js:111-122, 2434-2436` | The caller must also hold the `approve` scope (`agency.js:2395-2399`). |
| 18 | A gate approval records the approving role, the approving agent and the time. | true | `agency.js:2438-2442` | `gates[gateId]`, `_by`, `_byAgent`, `_at`. |
| 19 | A task may be set to `done` only from `review`, and only by an acceptor who is not the executor. | true | `agency.js:2202-2221, 2257-2276` | `completion_requires_advance` and `self_acceptance_forbidden` are distinct refusals. |
| 20 | A task reaches `done` only with a deliverable whose `summary` is non-empty, and a `code` deliverable additionally carries a `ref` that resolves. | true | `agency.js:2236-2254, 2032-2066, 2915-2925`; `deliverable-ref.js:78, 267-287` | P3, plus the office's own commit rule. |
| 21 | `advanceTask` advances one phase at a time and clears the owner on every advance. | true | `agency.js:2078-2093` | The task returns to `ready` and unstaffed. |
| 22 | Assignment is refused when the owner's committed load plus the task estimate exceeds the owner's `capacityHours`. | true | `agency.js:1948-1957` | The task is blocked and an escalation is raised. |
| 23 | A role's committed load counts only tasks in `ready`, `in_progress` or `review`. | true | `agency.js:375, 1279-1284` | `blocked`, `backlog`, `done` and `cancelled` count zero hours. |
| 24 | An agent's free hours are `max(0, capacityHours − load)`. | true | `agency.js:2014-2018` | Reported as `freeHours` by `workload` (`agency.js:1330`). |
| 25 | `capacityHours` is a property of the capability catalogue and is never persisted on the board. | true | `agency.js:243-270, 311, 363`; `docs/agency-data-model.md` §5 | The roster is rebuilt from the catalogue at load; the state file holds no roster key. |
| 26 | The staffing rule requires the agent's matrix role to equal the task's role, the agent to work the task's phase, the agent not to be a manager, and the agent to have a subagent. | true | `agency.js:1232-1240` | One rule, used by auto-assign and by an explicitly chosen owner alike. |
| 27 | The long-form companion describes the same three entities and the same persistence envelope. | true | `docs/agency-data-model.md` §1, §2.1-2.3 | It also covers standup, activity, escalation, decision and agent session. |
| 28 | Every `agency.js` line reference in the companion's lifecycle and capacity sections matches the current file. | true | `docs/agency-data-model.md` §3, §5, §7 | The companion re-synced its citations on 2026-12-05: `OPEN_STATUSES` at `agency.js:375`, `loadFor` at `agency.js:1279-1284`, `freeHours` at `agency.js:2014-2018`, `createTask` at `agency.js:1854-1902`, `DEFAULT_ROSTER` at `agency.js:276-279`. |
| 29 | The invariant that the Orchestrator owns the cross-project delivery timeline is enforced in code. | false | `docs/agency-data-model.md` §4 (P9); `server.js:3721-3769` | `GET /api/agency/timeline` orders projects and annotates shared-role contention, but no function refuses an out-of-sequence move; see §8. |
| 30 | Every `/api/*` request is refused without a validated credential. | true | `server.js:3042-3051` | The resolved caller is the only identity the domain sees. |
| 31 | The office's board is only ever read and written through the API, not through the state file. | true | `server.js:1315` | The office's own instruction to its agent says the server owns `state/agency.json`. |
| 32 | The seeded board is written in the pipeline vocabulary so a fresh board needs no repair. | true | `agency.js:484-499, 614-623`; `project-pipeline.js:385-419` | The seed path applies the same migration a parsed file gets. |
| 33 | A criterion's verdict fields are never taken from the caller's checklist; `verifyCriterion` writes them and records `verifiedAt`, `verifiedBy` and `verifiedRole` from the caller the office authenticated. | true | `project-pipeline.js:165-178`; `agency.js:1687-1774` | The checklist is a plan; the verdict is a separate act. |
| 34 | `cancelTask` removes the task and its escalations from the board, while a status write of `cancelled` leaves the record in place. | true | `agency.js:3026-3038`; `server.js:3578-3582` | Two different ways to take work off the board. |
| 35 | `updateTask` cannot set `ownerId`; it only clears the owner when the task's role changes. | true | `agency.js:3015-3020` | The owner of a task cannot be moved by a patch. |

---

## 7. Verified against

| what | file | the owner of it |
|---|---|---|
| `projects[]` record | `agency.js` | `createProject`, `transitionProject`, `writeAcceptanceCriteria`, `setAcceptanceCriteria`, `mergeAcceptanceCriteria`, `verifyCriterion`, `recordHandoff`, `projectDetail`, `listProjects` (exports: `agency.js:3304-3364`) |
| project stage rules, criterion shape, migration | `project-pipeline.js` | `canTransition`, `isLegalTransition`, `validateChecklist`, `normaliseCriterion`, `checkDoneGates`, `checkNoActiveSprintBeforePlanning`, `migrateProject`, `migrateTask` (exports: `project-pipeline.js:450-470`) |
| `sprints[]` record | `agency.js` | `createSprint`, `closeSprint`, `activeSprint` (`closeProjectSprints` is internal to the engine) |
| `tasks[]` record | `agency.js` | `createTask`, `updateTask`, `setTaskStatus`, `advanceTask`, `assignTask`, `dispatchBacklog`, `cancelTask`, `approveGate` |
| phase, gate and status vocabulary | `agency.js` | `PHASES`, `PHASE_ROLE`, `GATES`, `STATUSES`, `STATUS_TONES`; `vocabulary()` publishes them to the console (`agency.js:3245-3302`) |
| roster and capacity | `agency.js` | `CAPABILITIES`, `ROSTER`; `workload` (exported), with `loadFor` and `freeHours` internal to the module |
| per-role token ceiling | `agency.js` | `ROLE_TOKEN_BUDGET`, `UNLIMITED_TOKEN_ROLES`, `roleTokenState` |
| persistence | `agency.js`, `office-paths.js` | `load`, `save` (exported); the five paths are owned by `office-paths.js` (`STATE_DIR`, `OFFICE_ROOT`, `CREDENTIALS_FILE`, `OWNER_SECRET_FILE`, `REPOSITORIES_FILE`) |
| deliverable `ref` | `deliverable-ref.js` | `resolveRef` — the only rule that decides whether a task may close |
| dashboard capacity read model (not the hours model) | `capacity.js` | `sampleResources`, `readQuota`, `tokenPlan`, `modelHierarchy` |
| HTTP surface | `server.js` | the routes, not an export: `GET /api/agency/state`, `POST /api/agency/task`, `POST /api/agency/task/:id/status`, `PATCH /api/agency/task/:id`, `DELETE /api/agency/task/:id`, `POST /api/agency/assign`, `POST /api/agency/advance`, `POST /api/agency/approve`, and the `POST /api/agency/project/:id/<action>` family |
| the office's own long-form record of the rules | `docs/agency-data-model.md` | the companion, cited throughout and not repeated |

---

## 8. Open questions for the Delivery stage

Each is something the code does not decide. The named owner is the role that must answer it.

1. **What is `capacityHours` a budget for — a sprint, a project, or the role's whole tenure?** The engine's comment says "per sprint (2 weeks)" (`agency.js:362`), the design doc says capacity is per role shared across projects (`docs/design-project-pipeline.md:273-274`), and the implementation counts load across every sprint and project (`agency.js:1279-1284`). Until this is settled, "full" means different things to different readers of the workload panel. **Owner: Orchestrator with the Product Owner.**
2. **Should a blocked task hold its owner's hours?** A blocked task keeps its owner but contributes zero load (`agency.js:375, 1279-1284`), so the workload panel under-reports a blocked queue. **Owner: Product Owner.**
3. **Should `updateTask` re-check capacity when it changes an estimate?** It cannot move an owner — `ownerId` is only ever cleared (`agency.js:3015-3020`) — but it can raise `estimateHours` on an owned, open task without the check `assignTask` applies (`agency.js:1948-1957` against `2997-2999`), which pushes that owner's committed load past the ceiling. **Owner: Orchestrator.**
4. **Should the stage machine check the acting role on the first four edges?** The design doc's RACI assigns Registration, Triage and Planning to named roles (`docs/design-project-pipeline.md:45-54`); the code checks the actor only on the acceptance, done and request-changes edges (`project-pipeline.js:256-336`; `docs/agency-data-model.md` §6, item 6). **Owner: Product Owner with the owner, because it changes who may move a project.**
5. **Who assembles `project.delivery`?** The engine stores the caller's `opts.delivery` verbatim and assembles nothing (`agency.js:1549-1551`); the `deliver` route only normalises the body into `{summary, items}` (`server.js:3846-3874`), so nothing yet builds the summary from the tasks' deliverables (`docs/agency-data-model.md` §6, item 7). **Owner: Delivery.**
6. **How is P9 — the Orchestrator owning the cross-project delivery timeline — to be enforced?** The timeline route orders the projects and annotates shared-role contention (`server.js:3721-3769`), but nothing refuses an out-of-sequence move (`docs/agency-data-model.md` §4). **Owner: Orchestrator.**
7. **Should a task carry the decision that changed it?** `answerDecision` reads `t.decisionId` to name the tasks a decision touched (`agency.js:3141`), and no code path writes it, so the effect report of an answered decision never names a task (`docs/agency-data-model.md` §6, item 11). **Owner: Orchestrator.**
8. **Is the interoffice partner list a configuration or a constant?** The office can hand work to exactly one named partner, hardcoded in the engine (`agency.js:1356`). **Owner: Product Owner.**
9. **May overlapping sprints exist?** The engine enforces one active sprint per project and closes the incumbent when a new one opens (`agency.js:1782-1788`); D4's `duplicate_active_sprint` refusal is not implemented (`docs/agency-data-model.md` §6, item 18), and whether a team ever needs two live sprints at once is a product question the code has answered by default. **Owner: Product Owner.**
