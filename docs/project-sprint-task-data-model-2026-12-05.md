# Project, Sprint and Task — Data Model

**Owner:** Product Owner (`po`) · **Date:** 2026-12-05 · **Board task:** *Define project & sprint data model*

Sources: `agency.js`, `project-pipeline.js`, `office-paths.js`, `deliverable-ref.js`, `capacity.js`, `server.js`, `docs/design-project-pipeline.md`, and `docs/agency-data-model.md` (the long-form companion, cited as such).

---

## 1. Purpose and scope

**What this decides.** The shape of the three records the board is built from — `projects[]`, `sprints[]`, `tasks[]` — as the engine actually writes them: which fields exist, who writes each, and which invariant holds. Also the relations between the three, the capacity model, the status vocabularies and their transitions, and where the board is persisted.

**What this does not decide.** The obligations. What a project owes its client, what a sprint must contain, what a task must produce — those live in `docs/agency-requirements.md`; the stage order they hang on lives in `docs/design-project-pipeline.md`. Where the code enforces a rule, this names the function that enforces it. Where a rule is written but not enforced, this says so and the question goes to §8.

**Companion.** `docs/agency-data-model.md` covers the same three entities plus standup, activity, escalation, decision and agent session, and keeps a running list of where code and documents disagree. This document does not repeat it; it cites it.

**Precedence.** The code wins. `agency.js` is the mechanism, `project-pipeline.js` owns the stage rules, `docs/agency-decisions.md` is the authority.

**Verification.** Every table below names the code that owns it, and §7 names the owner of each entity. The `file:line` citations were re-read against the working tree at commit `0079b9c` on 2026-12-06.

---

## 2. The three entities

Each table gives field | type | required | written by | invariant | evidence.

### 2.1 Project — `projects[]`

Created by `createProject` (`agency.js:1510-1546`); moved by `transitionProject` (`agency.js:1559-1622`); stage rules in `project-pipeline.js`.

| field | type | required | written by | invariant | evidence |
|---|---|---|---|---|---|
| `id` | string | yes | `createProject` | `proj_` + 6 base36 chars; the collection's key | `agency.js:1513` |
| `name` | string | yes | `createProject` | free text; defaults to `Untitled project` | `agency.js:1514` |
| `goal` | string | yes | `createProject` | free text; defaults to `''`; a goal is not a criterion | `agency.js:1515` |
| `client` | string | yes | `createProject` | free text; defaults to `internal` | `agency.js:1516` |
| `status` | enum(7) | yes | `createProject`, `transitionProject`, `defaultDb` | `registered, triaged, planning, delivering, acceptance, done, cancelled`; `active` is derived, never stored | `agency.js:1517`; `project-pipeline.js:18-26, 29, 69-71` |
| `acceptanceCriteria` | object[] | yes (may be empty) | `createProject`, `writeAcceptanceCriteria`, `setAcceptanceCriteria`, `mergeAcceptanceCriteria`, `verifyCriterion`, `transitionProject` (clears the verdicts when acceptance is sent back) | each criterion is `{id, text, met, metBy[], evidence, verifiedBy[], verifiedRole}`, plus `verifiedAt` once it is verified; the verdict fields are never taken from the caller, and the verifier is the caller the office authenticated; the checklist is written only by a caller whose role may accept the project (`product_owner_product_manager` or `client`) and a write that says nothing about merging merges when the project already carries a verified criterion | `agency.js:1520, 1604-1617, 1628-1638, 1654-1669, 1715-1745, 1763-1850`; `project-pipeline.js:165-177, 194-196` |
| `delivery` | object or null | yes | `createProject`, `transitionProject` | `null` until the project enters `acceptance`; then the caller's `opts.delivery` stored verbatim — the engine assembles nothing | `agency.js:1522, 1584-1586` |
| `budgetHours` | number | yes | `createProject` | defaults to `480`; overrun measured against hours spent on done tasks | `agency.js:1523`; `project-pipeline.js:415-417, 430` |
| `dueAt` | number or null | yes | `createProject` | `null` = no deadline | `agency.js:1524` |
| `triagedAt` | ms or null | yes | `transitionProject` | stamped on entry to `triaged` | `agency.js:1525, 1583` |
| `acceptedAt` | ms or null | yes | `transitionProject` | stamped on `done`; cleared when acceptance is sent back to `planning` | `agency.js:1526, 1588, 1605` |
| `closedAt` | ms or null | yes | `transitionProject` | stamped on `done` and on `cancelled` | `agency.js:1527, 1589, 1594` |
| `acceptedBy` | matrixRole or null | yes | `transitionProject` | the role that closed the project; `null` while live | `agency.js:1528, 1590` |
| `ratified` | boolean | yes | `transitionProject` | true only when the accepting role was `client` | `agency.js:1529, 1591` |
| `createdAt` | ms | yes | `createProject` | set once at creation | `agency.js:1530` |
| `handoff` | object or null | yes | `createProject`, `newHandoff`, `recordHandoff` | `to` must be a known partner office (`HANDOFF_OFFICES` is `['harbor']`); the record carries `to, state, partnerProjectId, proposalMessageId, sentAt, deliveryMessageId, deliveredAt, decision, decidedAt, decidedBy, note, evidence, verdictSentAt, createdAt`; `state` ∈ `requested, proposed, delivered, accepted, rework_requested, rejected` and moves only along `HANDOFF_TRANSITIONS` | `agency.js:1391, 1405-1412, 1420-1427, 1430-1447, 1461-1502, 1533, 1535-1541` |
| `cancelReason` | string or null | absent until cancelled | the server's cancel route | the reason the project was cancelled; written by the route, not by the engine | `server.js:3959-3973` |
| `legacyStatus` | string | absent unless repaired | `migrateProject` | the status a record carried before migration; kept, never discarded | `project-pipeline.js:461-473` |

The collection is merged record by record against another writer's copy (`MERGE_TARGETS`, `agency.js:810-820`).

### 2.2 Sprint — `sprints[]`

Created by `createSprint` (`agency.js:1901-1938`); closed by `closeSprint` (`agency.js:1948-1961`) or `closeProjectSprints` (`agency.js:1974-1985`, internal to the engine).

| field | type | required | written by | invariant | evidence |
|---|---|---|---|---|---|
| `id` | string | yes | `createSprint` | `sprint_` + 6 base36 chars | `agency.js:1925` |
| `projectId` | string | yes | `createSprint` | the project must exist (`unknown_project`) | `agency.js:1903-1906, 1926` |
| `name` | string | yes | `createSprint` | free text; defaults to `Sprint N` | `agency.js:1927` |
| `goal` | string | yes | `createSprint` | free text; defaults to `''` | `agency.js:1928` |
| `startDate` | ms | yes | `createSprint` | now, at creation | `agency.js:1929` |
| `endDate` | ms | yes | `createSprint` | `startDate + days * 86400000`; `days` defaults to 14 | `agency.js:1930` |
| `status` | `active` or `completed` | yes | `createSprint`, `closeSprint`, `closeProjectSprints` | one active sprint per project — opening a sprint completes the incumbent | `agency.js:1918-1923, 1931, 1954-1955, 1978-1979` |
| `createdAt` | ms | yes | `createSprint` | set once at creation | `agency.js:1932` |
| `completedAt` | ms | absent until closed | `createSprint` (the incumbent it closes), `closeSprint`, `closeProjectSprints` | stamped when the sprint completes | `agency.js:1921, 1955, 1979` |
| `closedReason` | string or null | absent until closed | `closeSprint`, `closeProjectSprints` | why the sprint ended; a project close names the project and its new status | `agency.js:1956-1957, 1980` |

### 2.3 Task — `tasks[]`

Created by `createTask` (`agency.js:1989-2047`); patched by `updateTask` (`agency.js:3118-3338`); moved by `setTaskStatus` (`agency.js:2589-2645`) and `advanceTask` (`agency.js:2169-2259`); staffed by `assignTask` (`agency.js:2053-2115`); removed from the board by `cancelTask` (`agency.js:3341-3366`).

| field | type | required | written by | invariant | evidence |
|---|---|---|---|---|---|
| `id` | string | yes | `createTask` | `task_` + 6 base36 chars, minted from the project's name, the title, the phase and the role | `agency.js:2016-2021` |
| `projectId` | string | yes | `createTask`, `updateTask` | the project must exist; a patch may only restate the same project (`project_mismatch`) | `agency.js:1991-1992, 2022, 3153-3156` |
| `sprintId` | string or null | yes | `createTask`, `updateTask` | the sprint must exist and belong to the same project, else `sprint_project_mismatch`; `null` when the project has no active sprint | `agency.js:2000-2007, 2023, 3157-3164` |
| `title` | string | yes | `createTask`, `updateTask` | defaults to `Untitled task`; trimmed on patch | `agency.js:2024, 3287-3296` |
| `description` | string | yes | `createTask`, `updateTask` | trimmed on write; `undefined` when not supplied at creation | `agency.js:2025, 3297` |
| `phase` | enum(7) | yes | `createTask`, `updateTask`, `advanceTask` | `Planning, Analysis, Design, Development, Review, Deployment, Operations`; an unknown phase at creation coerces to `Planning` | `agency.js:92, 1993, 2026, 3165-3176` |
| `role` | matrixRole | yes | `createTask`, `updateTask`, `advanceTask` | the executing role; a named role must be on the roster (`invalid_role`) and eligible for the phase (`role_not_eligible`); with no role named, `defaultRoleForPhase` derives one | `agency.js:1230-1233, 1242-1247, 1994-1998, 2027` |
| `estimateHours` | number | yes | `createTask`, `updateTask` | finite and within 0.25–200; defaults to 8 | `agency.js:466-467, 1216-1219, 2008-2009, 2028` |
| `points` | number | yes | `createTask`, `updateTask` | `max(1, round(estimateHours / 4))`; recomputed when the estimate changes | `agency.js:1206-1208, 2029, 3312-3315` |
| `ownerId` | roster id or null | yes | `assignTask`, `updateTask`, `advanceTask` | `null` = unstaffed; `advanceTask` clears it on every phase advance; a changed role clears it and returns the task to `backlog` | `agency.js:2030, 2104-2105, 2255, 3332-3335` |
| `createdBy` | agent id or null | yes | `createTask` | the caller's id, or `null` | `agency.js:2031` |
| `status` | enum(7) | yes | `createTask`, `setTaskStatus`, `updateTask`, `advanceTask` | `backlog, ready, in_progress, review, blocked, done, cancelled`; a status outside the vocabulary is refused, never stored | `agency.js:433, 1211-1213, 2032, 2595` |
| `gates` | object | yes | `approveGate` | `{<gateId>: 'approved', <gateId>_by, <gateId>_byAgent, <gateId>_at}` | `agency.js:2033, 2722-2726` |
| `blockedReason` | string or null | yes | `assignTask`, `setTaskStatus`, `advanceTask` | set when blocked, cleared on every other status | `agency.js:2034, 2064, 2096, 2244, 2254, 2634-2638` |
| `createdAt` | ms | yes | `createTask` | set once at creation | `agency.js:2035` |
| `startedAt` | ms or null | yes | `setTaskStatus`, `advanceTask`, `applyStatusTransition` | stamped on entry to `in_progress`; backfilled from `createdAt` on close so lead time is measurable | `agency.js:2036, 2232, 2253, 2574, 2607` |
| `completedAt` | ms or null | yes | `advanceTask`, `applyStatusTransition` | stamped when the task closes | `agency.js:2037, 2230, 2573` |
| `dueAt` | ms or null | yes | `createTask` | the end date of the sprint the task sits in; `null` when it sits in no sprint | `agency.js:2038` |
| `deliverable` | object or null | yes | `updateTask`, `migrateTask` | `{kind, summary, ref, url, at}`; `summary` required before close, and a `code` deliverable additionally needs a `ref` that resolves; a migrated deliverable also carries `migrated: true` | `agency.js:2039, 3232-3238, 2194-2228`; `project-pipeline.js:504-514` |
| `acceptanceStatus` | enum(3) | yes | `createTask`, `applyStatusTransition`, `updateTask` | `pending, accepted, changes_requested`; a verdict other than `pending` needs an acceptor who is not the executor | `agency.js:2040, 2569-2586, 3188-3208` |
| `attachments` | object[] | yes | `updateTask` | `{kind, name, summary, at}`; at most 8, kind ∈ `screenshot, file`, name matches `ATTACHMENT_NAME_RE`, summary ≤ 280 chars | `agency.js:163-166, 2041, 3244-3271` |
| `defect`, `defectAt` | boolean, ms | absent until written | `markDefect`, via `applyStatusTransition` and `updateTask` | sticky: written when the review lane sends the work back, and when a patch records a `changes_requested` verdict; a later acceptance does not clear it | `agency.js:2558-2561, 2576-2580, 3302-3307` |

**Field presence is not uniform.** `createTask` writes all twenty-one fields. The seeded backlog writes a narrower record — sixteen fields, without `description`, `createdBy`, `deliverable` or `attachments` (`seedSprintOne`, `agency.js:762-779`) — and `migrateTask` backfills `acceptanceStatus` for every task, and a deliverable only for a task that was closed before the field existed (`project-pipeline.js:497-516`). A reader of the state file must treat those four keys as absent, not empty.

---

## 3. Relations and ownership

### 3.1 The chain

`project` → `sprint` → `task`: `sprint.projectId` → `project.id`; `task.sprintId` → `sprint.id`; `task.projectId` → `project.id` (`agency.js:1926, 2022-2023`).

- A task may only sit in a sprint of its own project — checked at creation (`agency.js:2003-2004`) and on a sprint move (`agency.js:3161-3162`).
- One active sprint per project: opening a sprint completes the incumbent in the same write (`agency.js:1918-1923`).
- A project in `registered` or `triaged` may not have an active sprint (P1) — `createSprint` refuses with `illegal_project_transition` (`agency.js:1908-1910`) and the stage machine refuses it from the other side (`project-pipeline.js:320-328`).
- A closed project may not take a new sprint, and a sprint never outlives its project (P1b): `done` and `cancelled` are refused the same way (`agency.js:1913-1915`), and a project that reaches `done` or `cancelled` closes its active sprints in that transition's own write (`agency.js:1599-1601`, `1974-1985`).

### 3.2 Role and owner fields

| field | holds | meaning | evidence |
|---|---|---|---|
| `task.role` | matrixRole | the capability the task carries; the phase table says which role each phase expects (`PHASE_ROLE`, `agency.js:104-112`), the roster says who is here — the two are independent (`agency.js:94-103`) | `agency.js:2027` |
| `task.ownerId` | roster id | the person who has the task; `null` means unstaffed | `agency.js:2030` |
| `task.createdBy` | agent id | who asked for the task | `agency.js:2031` |
| `project.acceptedBy` | matrixRole | who closed the project | `agency.js:1528, 1590` |
| `handoff.decidedBy` | string | who decided the interoffice request | `agency.js:1440, 1493` |

The default role for a phase comes from `PHASE_ROLE`, falling back to the first staffed role that can work the phase, so no task is created for a role nobody holds (`defaultRoleForPhase`, `agency.js:1242-1247`). A phase advance keeps the current role when it can still serve the phase (`roleForPhase`, `agency.js:1257-1260`).

### 3.3 The capacity model

**Where the hours come from.** `capacityHours` is a property of the capability catalogue (`CAPABILITIES`, `agency.js:274-301`), copied onto the roster by `buildRoster` (`agency.js:321-349`) and assembled for this site as `ROSTER` (`agency.js:394`). The roster is validated at load: every phase needs a staffable worker, every gate a staffed approver, and someone must be able to accept (`validateRoster`, `agency.js:360-391`). The catalogue is not board state and is never persisted.

| figure | formula | evidence |
|---|---|---|
| load | `Σ estimateHours` over tasks owned by the agent in `ready`, `in_progress` or `review` | `agency.js:406, 1314-1319` |
| capacity | `capacityHours` from the catalogue | `agency.js:274-301, 342` |
| free hours | `max(0, capacityHours − load)` | `agency.js:2159-2163`, `1365` |
| utilization | `load / capacityHours` | `agency.js:1366` |
| status | `manager`; else `working` if load or tokens > 0; else `idle` | `agency.js:1373` |

`workload(today)` reports the roster with those figures and the day-scoped token measurement beside them (`agency.js:1353-1380`); served at `GET /api/agency/workload` (`server.js:3459-3462`).

**The staffing rule.** One function, used by auto-assign and by an explicitly chosen owner alike: the agent's matrix role must equal the task's role, the agent must work the task's phase, the agent must not be a manager, and the agent must have a subagent (`agentEligibleForTask`, `agency.js:1267-1275`).

**Two refusals at assignment.** `load + estimateHours > capacityHours` blocks the task, records a reason and raises an escalation (`insufficient_capacity`, `agency.js:2093-2102`). A role whose daily token budget is spent takes no more work (`role_token_budget_exhausted`, `agency.js:2061-2076`); the cap defaults to 4,000,000 tokens per role per day and the orchestrator lead is exempt (`agency.js:202, 230`).

**What `capacity.js` is not.** It is the dashboard's read model — host resources, the provider's quota windows, the daily token plan and the model hierarchy — and it writes nothing (`capacity.js:83-110, 123-166, 178-215, 223-266`). Role hours are reserved by `agency.js` alone; `capacity.js` holds no per-role hours.

**Scope, stated plainly.** `loadFor` filters on owner and status only, so a role's committed hours count across every sprint and every project the office runs (`agency.js:1314-1319`), while the engine's own comment calls `capacityHours` "per sprint (2 weeks)" (`agency.js:393`). The two statements do not agree; §8 carries the question.

---

## 4. Lifecycle

### 4.1 Task statuses

The status write path asks the transition table first and then the authority table (`STATUS_AUTHORITY`, `agency.js:2427-2433`): `ready` and `in_progress` are the work's own, `backlog`, `blocked` and `cancelled` are the office's (`agency.js:2532-2547`). "The office" means the client, the Product Owner, and the roles holding `control` (`agency.js:2381-2386`).

| from | to | who may make it | what it requires | evidence |
|---|---|---|---|---|
| — | `backlog` | any caller | the project exists; a named role must be on the roster and eligible for the phase; the estimate is within 0.25–200 | `agency.js:1991-2009, 2032` |
| `backlog` | `ready` | the office, the task's executor, or the role the task carries | a plain status write; `assignTask` also makes it when it staffs the task, and only then with an eligible agent that has the hours | `agency.js:2104-2105, 2427-2433, 2532-2547` |
| any | `in_progress` | the office, the task's executor, or the role the task carries | the status is in the vocabulary; `startedAt` is stamped | `agency.js:2595, 2607, 2532-2540` |
| `in_progress` | `review` | the executor, or an acceptor | current status is `in_progress`, else `invalid_transition` | `agency.js:2520-2527` |
| `review` | `done` | an acceptor who is not the executor | the phase's gate is approved; a deliverable with a non-empty `summary`; a `code` deliverable carries a `ref` that resolves | `agency.js:2444-2497` |
| `review` | `in_progress` | an acceptor who is not the executor | the lane's only other exit; the task is marked a defect | `agency.js:2499-2518, 2576-2580` |
| any other | `done` | nobody | refused with `completion_requires_advance` — outside the lane, completion is `advanceTask`'s job | `agency.js:2444-2453` |
| any | `blocked` | the office only | `blockedReason` recorded and an escalation raised | `agency.js:2634-2636, 2427-2433, 2541-2546` |
| any but `review` | `cancelled` | the office only | a plain status write; the record stays on the board | `agency.js:2427-2433, 2541-2546` |
| `in_progress` or `review` | — | nobody | `cancelTask` refuses with `task_in_progress`; the `DELETE` route removes the task and its escalations from the board entirely | `agency.js:3357-3361`; `server.js:3571-3576` |
| any | any other known status | the office, the task's executor, or the role the task carries | accepted as a plain status write; the acceptance verdict is cleared when work moves to `in_progress` | `agency.js:2532-2547, 2583-2586` |

A caller must be a principal: `_asCaller` turns a bare string into an agent caller — a roster id or a matrix role, with the scopes that role really holds — and returns nothing for anything else, which the write paths answer with `caller_required` (`agency.js:2592-2593, 2658-2676`).

### 4.2 Phase advance and the gates

The phase order is fixed (`agency.js:92`): `Planning → Analysis → Design → Development → Review → Deployment → Operations`.

`advanceTask` moves one phase at a time (`agency.js:2169-2259`):

- The last phase (`Operations`) closes the task. It requires a deliverable with a non-empty `summary` (`missing_deliverable`), and for a `code` deliverable a `ref` (`missing_deliverable_ref`) that resolves (`unresolved_deliverable_ref`) — `agency.js:2194-2238`; `deliverable-ref.js:78, 267-287`.
- Any other phase requires the **next** phase's gate to be approved. If it is not, the task is blocked with `awaiting <label>` and the call is refused with `gate_pending` — `agency.js:2240-2248`.
- On success the phase advances, the role is re-derived, the status becomes `ready`, `startedAt` is stamped if unset, `blockedReason` is cleared and `ownerId` is set to `null` — `agency.js:2250-2255`.

A `PATCH` may not skip a phase: the phase may only move to the next one, and only when that phase's gate is approved (`phase_change_requires_advance`, `agency.js:3166-3176`).

**Gate table** (`GATES`, `agency.js:142-153`):

| phase guarded | gate id | label | approver roles | evidence |
|---|---|---|---|---|
| `Development` | `design_approval` | Design approval | `ui_ux_designer`, `product_owner_product_manager` | `agency.js:143-147` |
| `Deployment` | `security_signoff` | Security sign-off | `network_and_security`, `security_operations_soc` | `agency.js:148-152` |

`approveGate` requires: a caller that is an agent holding the `approve` scope (`agency.js:2680-2683`); a known gate id (`2686-2688`); a gate belonging to the task's current phase or the next one (`2690-2713`); the gate not already approved (`2715-2717`); and the caller's matrix role to be one of the gate's `approverRoles` (`2718-2720`). It then records the gate, the approving role, the approving agent and the time (`2722-2726`).

### 4.3 Project stages

The stage order and the legal edges (`project-pipeline.js:18-55`):

```
registered → triaged → planning → delivering → acceptance → done
      ↘         ↘          ↘            ↘            ↘        (cancelled reachable from every live stage)
acceptance → planning        (request changes)
```

| from | to | who may make it | what it requires | evidence |
|---|---|---|---|---|
| — | `registered` | any caller | the project is created already in the stage vocabulary | `agency.js:1517` |
| `registered` | `triaged` | **any role** — no actor check on this edge | the acceptance checklist is written by the triage route | `project-pipeline.js:344-404`; `server.js:3812-3839` |
| `triaged` | `planning` | **any role** — no actor check on this edge | the checklist is non-empty and every criterion text is a falsifiable claim (P2); no active sprint may exist (P1) | `project-pipeline.js:361-364, 138-154, 320-328, 366-369` |
| `planning` | `delivering` | **any role** — no actor check on this edge | the P1 sprint check only, which passes for any status past `triaged` | `project-pipeline.js:344-404, 366-369` |
| `delivering` | `acceptance` | `product_owner_product_manager` or `client` (P8) | the accepting role must differ from every role that produced a `metBy` task (P7) | `project-pipeline.js:374-380, 239-280, 185-189` |
| `acceptance` | `done` | `product_owner_product_manager` or `client` (P8) | P4: every criterion met, every met criterion names a task, every referenced task is `done` and belongs to this project | `project-pipeline.js:384-393, 288-314` |
| `acceptance` | `planning` | an authorised acceptor (P8) | the request-changes path; the verdict and every criterion's `met`/`evidence` are cleared | `project-pipeline.js:396-400`; `agency.js:1604-1617` |
| any live stage | `cancelled` | any role — no actor check on this edge | `closedAt` is stamped and the project's active sprints are closed in the same write | `project-pipeline.js:37-45`; `agency.js:1593-1601` |

The stage machine is `project-pipeline.js:canTransition` (`project-pipeline.js:344-404`); `transitionProject` (`agency.js:1559-1622`) supplies the context and performs the move only once the machine has approved it. The order used for progress reporting is `PROJECT_STAGE_ORDER` (`project-pipeline.js:48-55`).

---

## 5. Persistence

### 5.1 Where the board lives

| what | where | owner | evidence |
|---|---|---|---|
| the board | `<state dir>/agency.json` | `agency.js` | `agency.js:29` |
| the state directory | `AGENCY_STATE_DIR` if set, else `<office root>/state` | `office-paths.js` | `office-paths.js:53-56` |
| the office root | `AGENCY_ROOT` if set, else the directory `office-paths.js` lives in | `office-paths.js` | `office-paths.js:51, 59` |
| the credential store | `AGENCY_CREDENTIALS_FILE` if set, else `<state dir>/credentials.json` | `office-paths.js` | `office-paths.js:76-79` |
| the repository registry | `AGENCY_REPOSITORIES_FILE` if set, else `<root>/config/repositories.json` | `office-paths.js` | `office-paths.js:95-97` |

`office-paths.js` is the only module allowed to turn the office's environment into a path; every other module asks it (`office-paths.js:20-30`). The environment is read once at load and cached, so every module that requires it reads the same path (`office-paths.js:36-40`).

### 5.2 The write

`save()` (`agency.js:1115-1146`):

1. If the file's size or mtime changed since this process last saw it, the other writer's copy is read and merged in rather than overwritten (`agency.js:1121-1128`).
2. The board is serialised to `agency.json.tmp` and fsynced (`agency.js:1117, 1130-1131`).
3. The temp file's fingerprint is taken and it is renamed over the real file, so a reader never sees half a board (`agency.js:1132-1133`).
4. The fingerprint is updated and the merge base re-snapshotted (`agency.js:1137-1139`).
5. On failure the temp file is removed and `save()` returns `false` — the caller keeps the change in memory and reports it as unpersisted (`agency.js:1141-1145`).

The merge is a three-way merge at field granularity against a base snapshot of the state the two writers last agreed on (`MERGE_TARGETS`, `agency.js:810-820`; `snapshotBase`, `agency.js:833-844`). It resolves modifications **and** removals: a record one side dropped relative to the base is dropped in the result, so a cancellation is not undone by the other writer's stale copy (`docs/agency-data-model.md` §6, items 15-16).

### 5.3 The read

`load()` (`agency.js:608-656`):

- The file on disk is the truth. The in-memory copy is served only while the file's size and mtime still match (`stateUnchanged`, `agency.js:574-576`).
- A file that cannot be parsed is not overwritten while this process still holds a state; the loaded state is kept (`agency.js:638-643`).
- A first start with no state at all reseeds and writes over it (`agency.js:644-655`): one project in `delivering`, one 14-day sprint and the Sprint 1 backlog (`defaultDb`, `agency.js:513-551`; `seedSprintOne`, `agency.js:732-784`).

### 5.4 The migration path

Every state the office reads — the seed, a file parsed for the first time, and a file another writer has changed — is brought onto the pipeline model (`migrateLegacyState`, `agency.js:720-729`, called from `load()` at `agency.js:635`):

| what | repair | evidence |
|---|---|---|
| a project with the legacy status `active` | status becomes `delivering` | `project-pipeline.js:457-460` |
| a project with an unrecognised status | normalised to `registered`; the original kept in `legacyStatus`, never discarded | `project-pipeline.js:461-473` |
| a project missing pipeline fields | `acceptanceCriteria`, `delivery`, `dueAt`, `triagedAt`, `acceptedAt`, `closedAt`, `acceptedBy`, `ratified`, `handoff` filled with their empty values | `project-pipeline.js:474-484` |
| a task missing `acceptanceStatus` | backfilled to `pending` | `project-pipeline.js:500-503` |
| a task closed before the deliverable field existed | gains a deliverable that says so honestly, marked `migrated: true` | `project-pipeline.js:504-514` |
| a task whose role no agent could ever hold | role re-derived from the phase table; an owner that no longer qualifies is cleared, and the task returns to `backlog` if it was `ready` or `in_progress` | `agency.js:667-684` |

The repair is idempotent and the file is written only when it changed something, so a re-read costs a read and no write (`agency.js:720-729`).

### 5.5 What the server refuses to do

- **An unauthenticated request.** Every `/api/*` path goes through one credential guard, and the resolved caller is the only identity the domain sees (`server.js:3036-3045`).
- **A cross-origin request** from an origin not on the allow list (`server.js:3024-3027`).
- **Being read around.** The office's own instruction to its agent is that the server owns `state/agency.json` and it is never read directly (`server.js:1309`); the API is the supported surface.
- **A write that breaks a rule** — and reports it: a refused status write answers 400, 404 or 409 with a reason code (`server.js:3596-3614`), a refused PATCH likewise (`server.js:3577-3594`), a refused assignment or advance answers 409 (`server.js:3478-3491, 3493-3507`).
- **Serving evidence it does not have.** An attachment must be claimed by the task, must be a plain file name, and must be of a servable type; anything else is 404, 400 or 415 (`server.js:3538-3569`).

### 5.6 The board as served

`GET /api/agency/state` returns the phases, the gates, the escalation path, the projects, the sprints, the tasks, the roster as a workload, the escalations, the last 50 activity entries, the metrics and the standup (`agency.js:3094-3115`; `server.js:3404-3407`). A read never writes: escalation levels are derived in memory only (`agency.js:3096-3097`).

---

## 6. Acceptance checklist

Each claim is one sentence that is true or false.

| # | claim | met | evidence | note |
|---|---|---|---|---|
| 1 | `createProject` writes sixteen fields on every project, including `acceptanceCriteria` and `handoff`. | true | `agency.js:1512-1534` | `handoff` is `null` unless a partner office is named. |
| 2 | A stored project status is one of the seven pipeline statuses and `active` is never stored. | true | `project-pipeline.js:18-26`; `agency.js:1517` | `active` is a derived alias for `planning` and `delivering` (`project-pipeline.js:29, 69-71`). |
| 3 | `createSprint` writes eight fields on every sprint. | true | `agency.js:1924-1933` | `completedAt` and `closedReason` appear only when the sprint closes. |
| 4 | `createTask` writes twenty-one fields on every task. | true | `agency.js:2015-2042` | The seeded backlog writes sixteen (`agency.js:762-779`); `description`, `createdBy`, `deliverable` and `attachments` are absent until written. |
| 5 | The board file is `<state dir>/agency.json` and the state directory is resolved by `office-paths.js`. | true | `agency.js:29`; `office-paths.js:53-56` | `agency.js` asks `office-paths.js` rather than composing a path. |
| 6 | `save()` writes to a temp file and renames it over the real file. | true | `agency.js:1117, 1130-1133` | The rename keeps a reader from seeing half a board. |
| 7 | `save()` merges another writer's records before writing, against a base snapshot of the last agreed state. | true | `agency.js:1121-1128, 833-844, 810-820` | The merge resolves modifications and removals, not only additions. |
| 8 | The legacy migration runs on every state the office reads and writes the file only when it changed something. | true | `agency.js:635, 720-729` | A re-read with nothing to fix costs a read and no write. |
| 9 | A project carrying an unrecognised status is normalised to `registered` and the original kept in `legacyStatus`. | true | `project-pipeline.js:461-473` | An unknown value is never discarded silently. |
| 10 | A task closed before the deliverable field existed gains a deliverable marked `migrated: true`. | true | `project-pipeline.js:504-514` | The backfill records the fact of completion rather than inventing a claim. |
| 11 | A project status may move only along the seven-stage transition table, with `cancelled` reachable from every live stage. | true | `project-pipeline.js:37-45, 77-82` | `done` and `cancelled` are terminal. |
| 12 | The `registered → triaged → planning → delivering` edges check no acting role in the code. | true | `project-pipeline.js:344-404` | The acting-role checks begin on the acceptance edge at line 374. |
| 13 | Leaving `triaged` requires a non-empty checklist whose criterion text is a falsifiable claim. | true | `project-pipeline.js:361-364, 138-154, 100-129` | P2, enforced on the `triaged → planning` edge. |
| 14 | A project reaches `done` only when every criterion is met, every met criterion names a task, and every referenced task is done and belongs to that project. | true | `project-pipeline.js:288-314, 384-393` | P4, enforced on the `→ done` edge. |
| 15 | A project in `registered` or `triaged` may not have an active sprint. | true | `project-pipeline.js:320-328`; `agency.js:1908-1915` | Enforced from both the stage machine and `createSprint`. |
| 16 | A task in a gated phase may not be accepted until that phase's gate is approved. | true | `agency.js:2468-2477` | The refusal reason is `gate_pending`. |
| 17 | `design_approval` is signed by `ui_ux_designer` or `product_owner_product_manager`, and `security_signoff` by `network_and_security` or `security_operations_soc`. | true | `agency.js:142-153, 2718-2720` | The caller must also hold the `approve` scope (`agency.js:2680-2683`). |
| 18 | A gate approval records the approving role, the approving agent and the time. | true | `agency.js:2722-2726` | `gates[gateId]`, `_by`, `_byAgent`, `_at`. |
| 19 | A task may be set to `done` only from `review`, and only by an acceptor who is not the executor. | true | `agency.js:2444-2463, 2499-2518` | `completion_requires_advance` and `self_acceptance_forbidden` are distinct refusals. |
| 20 | A task reaches `done` only with a deliverable whose `summary` is non-empty, and a `code` deliverable additionally carries a `ref` that resolves. | true | `agency.js:2478-2496, 2194-2228, 3219-3231`; `deliverable-ref.js:78, 267-287` | P3, plus the office's own commit rule. |
| 21 | `advanceTask` advances one phase at a time and clears the owner on every advance. | true | `agency.js:2250-2255` | The task returns to `ready` and unstaffed. |
| 22 | Assignment is refused when the owner's committed load plus the task estimate exceeds the owner's `capacityHours`. | true | `agency.js:2093-2102` | The task is blocked and an escalation is raised. |
| 23 | A role's committed load counts only tasks in `ready`, `in_progress` or `review`. | true | `agency.js:406, 1314-1319` | `blocked`, `backlog`, `done` and `cancelled` count zero hours. |
| 24 | An agent's free hours are `max(0, capacityHours − load)`. | true | `agency.js:2159-2163` | Reported as `freeHours` by `workload` (`agency.js:1365`). |
| 25 | `capacityHours` is a property of the capability catalogue and is never persisted on the board. | true | `agency.js:274-301, 342, 394`; `docs/agency-data-model.md` §5 | The roster is rebuilt from the catalogue at load; the state file holds no roster key. |
| 26 | The staffing rule requires the agent's matrix role to equal the task's role, the agent to work the task's phase, the agent not to be a manager, and the agent to have a subagent. | true | `agency.js:1267-1275` | One rule, used by auto-assign and by an explicitly chosen owner alike. |
| 27 | The long-form companion describes the same three entities and the same persistence envelope. | true | `docs/agency-data-model.md` §1, §2.1-2.3 | It also covers standup, activity, escalation, decision and agent session. |
| 28 | Every `agency.js` line reference in the companion's lifecycle and capacity sections matches the current file. | false | `docs/agency-data-model.md` §3, §5, §7 | The companion re-synced its citations on 2026-12-05 and they now lag the tree at `0079b9c` (`OPEN_STATUSES` is at `agency.js:406`, `loadFor` at `agency.js:1314-1319`, `freeHours` at `agency.js:2159-2163`, `createTask` at `agency.js:1989-2047`, `DEFAULT_ROSTER` at `agency.js:307-310`). The companion is not edited by this pass; §7 records what this document re-read. |
| 29 | The invariant that the Orchestrator owns the cross-project delivery timeline is enforced in code. | false | `docs/agency-data-model.md` §4 (P9); `server.js:3715-3763` | `GET /api/agency/timeline` orders projects and annotates shared-role contention, but no function refuses an out-of-sequence move; see §8. |
| 30 | Every `/api/*` request is refused without a validated credential. | true | `server.js:3036-3045` | The resolved caller is the only identity the domain sees. |
| 31 | The office's board is only ever read and written through the API, not through the state file. | true | `server.js:1309` | The office's own instruction to its agent says the server owns `state/agency.json`. |
| 32 | The seeded board is written in the pipeline vocabulary so a fresh board needs no repair. | true | `agency.js:515-530, 644-655`; `project-pipeline.js:453-487` | The seed path applies the same migration a parsed file gets. |
| 33 | A criterion's verdict fields are never taken from the caller's checklist; `verifyCriterion` writes them and records `verifiedAt`, `verifiedBy` and `verifiedRole` from the caller the office authenticated. | true | `project-pipeline.js:165-177`; `agency.js:1763-1850` | The checklist is a plan; the verdict is a separate act. |
| 34 | `cancelTask` removes the task and its escalations from the board, while a status write of `cancelled` leaves the record in place. | true | `agency.js:3341-3366`; `server.js:3571-3576` | Two different ways to take work off the board. |
| 35 | `updateTask` cannot set `ownerId`; it only clears the owner when the task's role changes. | true | `agency.js:3330-3335` | The owner of a task cannot be moved by a patch. |

---

## 7. Verified against

Re-read on **2026-12-06** against the working tree at commit **`0079b9c`**. All **365** `file:line` citations in this document were re-read against the code as it stands today; every one of them now resolves to the code it names. The citations that had drifted were corrected to the lines the code is on, and the claims that had drifted were corrected to what the code does.

| what | file | the owner of it |
|---|---|---|
| `projects[]` record | `agency.js` | `createProject`, `transitionProject`, `writeAcceptanceCriteria`, `setAcceptanceCriteria`, `mergeAcceptanceCriteria`, `verifyCriterion`, `recordHandoff`, `projectDetail`, `listProjects` (exports: `agency.js:3632-3695`) |
| project stage rules, criterion shape, migration | `project-pipeline.js` | `canTransition`, `isLegalTransition`, `validateChecklist`, `normaliseCriterion`, `checkDoneGates`, `checkNoActiveSprintBeforePlanning`, `migrateProject`, `migrateTask` (exports: `project-pipeline.js:518-540`) |
| `sprints[]` record | `agency.js` | `createSprint`, `closeSprint`, `activeSprint` (`closeProjectSprints` is internal to the engine) |
| `tasks[]` record | `agency.js` | `createTask`, `updateTask`, `setTaskStatus`, `advanceTask`, `assignTask`, `dispatchBacklog`, `cancelTask`, `approveGate` |
| phase, gate and status vocabulary | `agency.js` | `PHASES`, `PHASE_ROLE`, `GATES`, `STATUSES`, `STATUS_TONES`; `vocabulary()` publishes them to the console (`agency.js:3571-3630`) |
| who may write to a task | `agency.js` | `STATUS_AUTHORITY`, `mayWriteTask`, `mayAdvanceTask`, `isOfficeAuthority`, `isAcceptor`, `isExecutor` |
| roster and capacity | `agency.js` | `CAPABILITIES`, `ROSTER`; `workload` (exported), with `loadFor` and `freeHours` internal to the module |
| per-role token ceiling | `agency.js` | `ROLE_TOKEN_BUDGET`, `UNLIMITED_TOKEN_ROLES`, `roleTokenState` |
| persistence | `agency.js`, `office-paths.js` | `load`, `save` (exported); the five paths are owned by `office-paths.js` (`STATE_DIR`, `OFFICE_ROOT`, `CREDENTIALS_FILE`, `OWNER_SECRET_FILE`, `REPOSITORIES_FILE`) |
| deliverable `ref` | `deliverable-ref.js` | `resolveRef` — the only rule that decides whether a task may close |
| dashboard capacity read model (not the hours model) | `capacity.js` | `sampleResources`, `readQuota`, `tokenPlan`, `modelHierarchy` |
| HTTP surface | `server.js` | the routes, not an export: `GET /api/agency/state`, `POST /api/agency/task`, `POST /api/agency/task/:id/status`, `PATCH /api/agency/task/:id`, `DELETE /api/agency/task/:id`, `POST /api/agency/assign`, `POST /api/agency/advance`, `POST /api/agency/approve`, and the `POST /api/agency/project/:id/<action>` family |
| the office's own long-form record of the rules | `docs/agency-data-model.md` | the companion, cited throughout and not repeated |

---

## 8. Open questions for the Delivery stage

Each is something the code does not decide. The named owner is the role that must answer it. One of them — item 3 — the code has since answered; it is kept here, marked closed, so the record shows when the question changed.

1. **What is `capacityHours` a budget for — a sprint, a project, or the role's whole tenure?** The engine's comment says "per sprint (2 weeks)" (`agency.js:393`), the design doc says capacity is per role shared across projects (`docs/design-project-pipeline.md:274-278`), and the implementation counts load across every sprint and project (`agency.js:1314-1319`). Until this is settled, "full" means different things to different readers of the workload panel. **Owner: Orchestrator with the Product Owner.**
2. **Should a blocked task hold its owner's hours?** A blocked task keeps its owner but contributes zero load (`agency.js:406, 1314-1319`), so the workload panel under-reports a blocked queue. **Owner: Product Owner.**
3. **Should `updateTask` re-check capacity when it changes an estimate? — closed by the code.** The ceiling `assignTask` enforces now binds an estimate change too: a patch that would push an owner's committed load past `capacityHours` is refused with `insufficient_capacity` (`agency.js:3141-3151`, against `2093-2102`). The patch still cannot move an owner — `ownerId` is only ever cleared (`agency.js:3330-3335`). **Owner: closed — the code decides it.**
4. **Should the stage machine check the acting role on the first four edges?** The design doc's RACI assigns Registration, Triage and Planning to named roles (`docs/design-project-pipeline.md:46-55`); the code checks the actor only on the acceptance, done and request-changes edges (`project-pipeline.js:344-404`; `docs/agency-data-model.md` §6, item 6). **Owner: Product Owner with the owner, because it changes who may move a project.**
5. **Who assembles `project.delivery`?** The engine stores the caller's `opts.delivery` verbatim and assembles nothing (`agency.js:1584-1586`); the `deliver` route only normalises the body into `{summary, items}` (`server.js:3883-3911`), so nothing yet builds the summary from the tasks' deliverables (`docs/agency-data-model.md` §6, item 7). **Owner: Delivery.**
6. **How is P9 — the Orchestrator owning the cross-project delivery timeline — to be enforced?** The timeline route orders the projects and annotates shared-role contention (`server.js:3715-3763`), but nothing refuses an out-of-sequence move (`docs/agency-data-model.md` §4). **Owner: Orchestrator.**
7. **Should a task carry the decision that changed it? — closed by the code.** `answerDecision` reads `t.decisionId` to name the tasks a decision touched (`agency.js:3476`), and `raiseDecision` now writes it on the task the decision names — the id the engine minted, never one the caller supplied (`agency.js:3438`); a decision that names no task writes nothing. The harness is `tools/decision_task_test.js` (`docs/agency-data-model.md` §6, item 11). **Owner: closed — the code decides it.**
8. **Is the interoffice partner list a configuration or a constant?** The office can hand work to exactly one named partner, hardcoded in the engine (`agency.js:1391`). **Owner: Product Owner.**
9. **May overlapping sprints exist?** The engine enforces one active sprint per project and closes the incumbent when a new one opens (`agency.js:1918-1923`); D4's `duplicate_active_sprint` refusal is not implemented (`docs/agency-data-model.md` §6, item 18), and whether a team ever needs two live sprints at once is a product question the code has answered by default. **Owner: Product Owner.**
