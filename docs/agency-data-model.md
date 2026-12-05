# Agency Data Model — Project, Sprint and Task
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

Owner: Product Owner (`product_owner_product_manager`, roster id `po`) · Task: *Define project & sprint data model* · Re-verified 2026-12-05

Re-verification date: 2026-12-05 · Every factual claim below was re-read from
the code today. Modules re-read on this pass: `agency.js`,
`project-pipeline.js`, `capacity.js`, `office-paths.js`,
`activity-journal.js`, `deliverable-ref.js`, and — for the decisions that fix
the model — `docs/agency-decisions.md` (grepped, not read whole) and
`docs/design-project-pipeline.md`. The HTTP layer (`server.js`) was read for
the routes that reach the engine; `capacity.js` was read whole. References are
`file:line`; code/design disagreements are in §6, and what this pass changed is
in §7.

## 1. Persistence envelope

The office keeps its book in one JSON document: `state/agency.json`
(`agency.js:25`), where `STATE_DIR` is `AGENCY_STATE_DIR` if set, otherwise
`<office root>/state` (`office-paths.js:54-56`). `office-paths.js` is the
single owner of that rule, and of the other four paths the office resolves
from its environment: `OFFICE_ROOT` (`office-paths.js:59`), `CREDENTIALS_FILE`
(`:77-79`), `OWNER_SECRET_FILE` (`:82-84`) and `REPOSITORIES_FILE`
(`:95-97`). The environment is read once, when the module loads, and cached
(`office-paths.js:36-40`), so every module that requires it reads the same
path.

- **Written by** `save()` (`agency.js:1080-1111`): JSON goes to
  `agency.json.tmp` and is renamed over the real file, so a reader never sees
  half a board. The size/mtime fingerprint is taken from the temp file before
  the rename, because a rename keeps the inode. A failed write returns
  `false`, so a caller whose change must not be half-applied can undo it.
- **Merge on write:** `save()` re-reads the file if its size/mtime changed
  since this process last saw it and merges the other writer's records
  (`mergeSavedState`, `agency.js:903-910`). Every collection the state file
  carries is merged: the eight record collections — `projects, sprints, tasks,
  escalations, decisions, standups, activity, lessons` — and the
  `agentSessions` map, whose records sit under the agent's own id instead of
  an `id` field, so it is merged key by key (`MERGE_TARGETS`,
  `agency.js:775-785`). One list names them, so the merge and the base
  snapshot it compares against cannot disagree about what they cover. A
  top-level key the disk copy carries and this process does not hold is
  adopted rather than dropped (`adoptUnknownKeys`, `agency.js:1058-1065`), so
  no writer can lose a collection by saving after another writer wrote one.
- **The merge resolves modifications and removals, not only additions.** A
  record both writers hold is merged field by field against the **base** — the
  state as the two writers last agreed on it, snapshotted after every read and
  after every write (`baseState`, `agency.js:478`; `snapshotBase`,
  `agency.js:798-809`). A field this process did not change belongs to the
  other writer and its version is kept; a field this process changed is kept;
  a field the other writer removed stays removed. Two writers changing
  different fields of the same task therefore both keep their change. Before
  this rule the merge only *added* records whose id was unknown, so a task
  another writer had already accepted came back as untouched work. A **record**
  one side removed relative to the base is removed in the result as well: the
  removal wins over a modification of the same record in either direction, so
  the other writer's cancellation is not undone by the office's stale copy of
  the cancelled record, and the office's cancellation is not undone by the
  other writer's copy of it (`mergeCollection`, `agency.js:953-964`;
  `mergeMap`, `agency.js:1028-1032`). See §6, item 15 and item 16.
- **Read:** `load()` (`agency.js:577-625`). The file is the truth; the
  in-memory copy is served only while the file's size and mtime still match
  (`stateUnchanged`, `agency.js:543-545`). An unparseable file is not
  overwritten — the loaded state is kept (`agency.js:607-612`).
- **Seed:** with no file at all, `defaultDb()` (`agency.js:482-520`) is
  written with one project, one 14-day sprint and the Sprint 1 backlog
  (`seedSprintOne`, `agency.js:701-749`). The seeded project is written in the
  pipeline vocabulary — `status: 'delivering'` and an `acceptanceCriteria`
  array (`agency.js:489-498`) — and the seed path then applies the same
  pipeline model a parsed file gets (`migrateRecords`, `agency.js:662-673`,
  called at `agency.js:621`), so a fresh board holds no record the stage
  machine cannot read. See §6, item 13.
- **Migration:** every state the office reads is moved onto the pipeline
  vocabulary — the seed, a file parsed for the first time, and a file another
  writer changed since the last read (`migrateLegacyState`,
  `agency.js:689-698`, called from `load()` at `agency.js:604`). The repair
  is idempotent and the file is written only when the repair changed
  something (`project-pipeline.js:385-448`).

**Top-level keys of the state document.** Seeded: `projects`, `sprints`,
`tasks`, `escalations`, `decisions`, `standups`, `activity`, `createdAt`
(`agency.js:510-519`). Two more exist at runtime but are not seeded:
`agentSessions` (`agency.js:1286-1289`) and `lessons`
(`agency.js:3171-3176`). Both are merged with another writer's copy: the
lesson records by their `id`, the agent sessions by their agent id. The
activity journal is a **separate** file, `state/activity.jsonl`: one JSON line
per event, never rewritten (`activity-journal.js:22, 76-99`).
`agency.json` is working state; the journal is the permanent record
(`activity-journal.js:9-11`).

**The journal.** `activity-journal.js` appends an entry
`{at, type, ...payload}` (`activity-journal.js:77`) and notifies subscribers
on the next tick, so a producer is never blocked by a consumer
(`activity-journal.js:93-97`). The thirteen event types it owns are listed in
`EVENT` (`activity-journal.js:45-59`): `board.change`, `task.status`,
`gate.approved`, `escalation.raised`, `escalation.resolved`,
`delegation.opened`, `delegation.closed`, `subagent.spawned`,
`subagent.reaped`, `session.interrupted`, `provider.unhealthy`,
`provider.recovered`, `budget.exhausted`. The file is the record; the process
keeps a parsed tail of the last 5,000 entries in memory
(`WINDOW`, `activity-journal.js:33`) and re-reads it when another writer
grows the file (`syncIfChanged`, `activity-journal.js:142-150`). A reader
asks for what it has not seen with a cursor (`since`, `activity-journal.js:
170-179`); a cursor beyond the journal's length is told to reset.

## 2. Entities

### 2.1 Project — `projects[]`

Created by `createProject` (`agency.js:1475-1511`), moved by
`transitionProject` (`agency.js:1524-1582`).

| field | type | written by | invariant |
|---|---|---|---|
| `id` | string | `createProject` | `proj_` + 6 base36 chars (`agency.js:1478`); unique key |
| `name`, `goal`, `client` | string | `createProject` | free text; name defaults to `Untitled project`, client to `internal` (`agency.js:1479-1481`); a goal is not an acceptance criterion (`design-project-pipeline.md:172-173`) |
| `status` | enum(7) | `createProject`, `transitionProject`, `defaultDb` | `registered, triaged, planning, delivering, acceptance, done, cancelled` (`project-pipeline.js:18-26`); `active` is derived, never stored (`project-pipeline.js:29, 69-71`) — the seeded project is written as `delivering` (`agency.js:493`) |
| `acceptanceCriteria[]` | object[] | `writeAcceptanceCriteria`, `setAcceptanceCriteria`, `mergeAcceptanceCriteria`, `verifyCriterion` | each criterion is `{id, text, met, metBy[], evidence, verifiedBy[], verifiedRole}` (`project-pipeline.js:165-178`), plus `verifiedAt` once it is marked met; the verdict fields are never taken from the caller, and the verifier is the caller the office authenticated (`agency.js:1763-1850`); the checklist is written only by a caller whose role may accept the project — `product_owner_product_manager` or `client` — and a role that may not is refused with `acceptor_not_authorised`, a write with no caller with `caller_required` (`agency.js:1715-1745`, `project-pipeline.js:194`); a write that says nothing about merging merges when the project already carries a verified criterion (one carrying `verifiedAt`) and replaces otherwise (`agency.js:1679-1685`, `agency.js:1739-1741`); a `merge` flag that is neither absent nor a boolean is refused (`invalid_request`), and an authority refusal answers HTTP 403 (`agency.js:1732-1738`, `server.js:3785-3791`); non-empty with falsifiable text before leaving `triaged` (P2, `project-pipeline.js:138-154, 273-276`); `met:true` needs evidence of at most 2000 chars (`agency.js:1805-1811`); `metBy[]` may only name this project's tasks (`agency.js:1814-1829`); a verified criterion is frozen (`agency.js:1786-1795`) and every criterion is frozen once the project is `done` (`agency.js:1777-1785`) |
| `delivery` | object \| null | `transitionProject` on entering `acceptance` | stored verbatim from the caller; the engine assembles nothing (`agency.js:1549-1551`) |
| `budgetHours`, `dueAt` | number | `createProject` | budget defaults to 480 (`agency.js:1488`), overrun computed against spent hours (`project-pipeline.js:361-362`); `dueAt` null = no deadline (`agency.js:1489`) |
| `triagedAt`, `acceptedAt`, `closedAt`, `createdAt` | ms \| null | `createProject`, `transitionProject` | `triagedAt` on entry to `triaged`; `acceptedAt` and `closedAt` on `done`; `closedAt` on `cancelled` (`agency.js:1495, 1548, 1552-1557, 1558-1560`) |
| `acceptedBy`, `ratified` | matrixRole \| null, boolean | `transitionProject` | `acceptedBy` is the role that closed the project; `ratified` is true when that role was `client` (`agency.js:1555-1556`) |
| `handoff` | object \| null | `newHandoff`, `recordHandoff` | `to` must be a known partner office — `HANDOFF_OFFICES` is `['harbor']` (`agency.js:1356, 1436, 1502`); the record carries `to, state, partnerProjectId, proposalMessageId, sentAt, deliveryMessageId, deliveredAt, decision, decidedAt, decidedBy, note, evidence, verdictSentAt, createdAt` (`agency.js:1396-1411`); `state` ∈ `requested, proposed, delivered, accepted, rework_requested, rejected` (`agency.js:1370-1377`) and moves only along `HANDOFF_TRANSITIONS` (`agency.js:1385-1392, 1442-1455`) |

### 2.2 Sprint — `sprints[]`

Created by `createSprint` (`agency.js:1766-1803`), closed by `closeSprint`
(`agency.js:1813-1826`) and by `closeProjectSprints`
(`agency.js:1839-1850`).

| field | type | written by | invariant |
|---|---|---|---|
| `id`, `projectId` | string | `createSprint` | `sprint_` + 6 base36 chars; the project must exist (`agency.js:1769-1771, 1790-1791`) |
| `name`, `goal` | string | `createSprint` | free text; name defaults to `Sprint N` (`agency.js:1792`) |
| `startDate`, `endDate` | ms | `createSprint` | `endDate = startDate + days*86400000`, days default 14 (`agency.js:1794-1795`) |
| `status` | `active` \| `completed` | `createSprint`, `closeSprint`, `closeProjectSprints` | one active sprint per project — opening one completes the incumbent (`agency.js:1782-1788`); closing requires `active` (`agency.js:1817`) |
| `completedAt`, `createdAt`, `closedReason` | ms, string \| null | `createSprint`, `closeSprint`, `closeProjectSprints` | `completedAt` stamped when the sprint completes; `closedReason` says why it ended (`agency.js:1786, 1820-1822, 1843-1845`) |

Three rules bind a sprint to its project:

- **P1.** A project in `registered` or `triaged` may not have a sprint at all:
  `createSprint` refuses with `illegal_project_transition`
  (`agency.js:1773-1775`).
- **A closed project may not take a new sprint** (P1b): `done` and `cancelled`
  are refused the same way (`agency.js:1776-1780`).
- **A sprint never outlives its project** (P1b): a project that reaches `done`
  or `cancelled` closes its active sprint in the same transition and in that
  transition's write (`agency.js:1564-1566, 1839-1850`), and `activeSprint()`
  hands out only a sprint whose status is `active` (`agency.js:1262-1265`), so
  a closed project offers no sprint and a task created for it carries none.

### 2.3 Task — `tasks[]`

Created by `createTask` (`agency.js:1854-1902`), patched by `updateTask`
(`agency.js:2834-3023`), moved by `setTaskStatus` (`agency.js:2328-2384`) and
`advanceTask` (`agency.js:2024-2097`).

| field | type | written by | invariant |
|---|---|---|---|
| `id`, `projectId` | string | `createTask` | `task_` + 6 base36 chars; the project must exist (`agency.js:1856-1857, 1876-1877`) |
| `sprintId` | string \| null | `createTask`, `updateTask` | the sprint must exist and belong to the same project, else `sprint_project_mismatch` (`agency.js:1865-1869, 2852-2857`); with no sprint given it defaults to the project's **active** sprint, and is null only when the project has none (`agency.js:1870-1872, 1878`) |
| `title`, `description` | string | `createTask`, `updateTask` | title defaults to `Untitled task` and is trimmed on patch (`agency.js:1879, 2981-2982`) |
| `phase` | enum(7) | `createTask`, `updateTask`, `advanceTask` | `Planning, Analysis, Design, Development, Review, Deployment, Operations` (`agency.js:88`); an unknown phase coerces to `Planning` (`agency.js:1858`); a patch may only move to the next phase, and only when that phase's gate is signed (`agency.js:2860-2870`) |
| `role` | matrixRole | `createTask`, `updateTask`, `advanceTask` | the executing role; must exist in the roster and be eligible for the phase (`agency.js:1859-1862, 1187-1189`) |
| `estimateHours`, `points` | number | `createTask`, `updateTask` | estimate finite, 0.25–200, default 8 (`agency.js:435-436, 1181-1184, 1873-1874`); points = `max(1, round(estimateHours/4))` (`agency.js:1171-1173, 2999`) |
| `ownerId`, `createdBy` | string \| null | `assignTask`, `updateTask`, `advanceTask`, `createTask` | `ownerId` is a roster id, null = unstaffed; `advanceTask` clears it (`agency.js:2093`); changing `role` clears it and returns the task to `backlog` (`agency.js:3017-3020`) |
| `status` | enum(7) | `createTask`, `setTaskStatus`, `updateTask`, `advanceTask` | `backlog, ready, in_progress, review, blocked, done, cancelled` (`agency.js:402`); an unknown status is refused, never stored (`agency.js:1176-1178, 2334, 2974`) |
| `gates` | object | `approveGate` | `<gateId>: 'approved'`, `<gateId>_by`, `<gateId>_byAgent`, `<gateId>_at` (`agency.js:2438-2442`); `approveGate` is the only writer (`agency.js:2438-2442`) |
| `deliverable`, `attachments[]` | object, object[] | `updateTask` (and `migration` for `deliverable`) | `deliverable` is `{kind, summary, ref, url, at}` (`agency.js:2926-2932`); `summary` is required before close and `kind === 'code'` additionally requires `ref` (P3, `agency.js:2033-2055, 2236-2249`); the migration backfilled for a pre-P3 close adds `migrated: true` (`project-pipeline.js:436-446`); an attachment is `{kind, name, summary, at}` (`agency.js:2962`): max 8, kind ∈ `screenshot, file`, name matches `ATTACHMENT_NAME_RE`, summary ≤ 280 chars (`agency.js:132-135, 2942-2963`) |
| `acceptanceStatus`, `blockedReason` | enum, string \| null | `updateTask`, `applyStatusTransition`, `setTaskStatus` | `acceptanceStatus` ∈ `pending, accepted, changes_requested`, and a verdict other than `pending` needs an acceptor who is not the executor (`agency.js:2883-2901`); `blockedReason` is set when blocked and cleared on any other status (`agency.js:2373-2380`) |
| `createdAt`, `startedAt`, `completedAt`, `dueAt` | ms \| null | `createTask`, `setTaskStatus`, `advanceTask` | `startedAt` on entry to `in_progress` (`agency.js:2346`); `completedAt` on close (`agency.js:2068, 2312`); `dueAt` = sprint end (`agency.js:1893`) |
| `defect`, `defectAt` | boolean, ms | `markDefect` | written when the review lane sends the work back — the `changes_requested` move of `applyStatusTransition` (`agency.js:2315-2319`) and the PATCH route that sets `acceptanceStatus` to `changes_requested` (`agency.js:2985-2992`); the flag is sticky, a later acceptance does not clear it. `metrics` counts it (`agency.js:2688, 2728`) |
| `decisionId` | string \| null | `raiseDecision` | written when a decision names a task — the id the engine minted (`agency.js:3438`), never one the caller put in the request body — and read by `answerDecision` (`agency.js:3476`), so the effect report of an answered decision names the tasks it touched. A decision that names no task writes nothing. `createTask` seeds the field as `null` (`agency.js:2035`) |

**What a patch may write.** `updateTask` reads exactly these keys:
`estimateHours`, `projectId` (must equal the task's own, else
`project_mismatch`), `sprintId`, `phase`, `role`, `acceptanceStatus`,
`deliverable`, `attachments`, `status`, `title`, `description`
(`agency.js:2843-3020`). It has **no** `ownerId`, `gates`, `blockedReason` or
`dueAt` path: an owner cannot be set through a patch, and only a role change
clears one (`agency.js:3017-3020`).

### 2.4 Task gates — `task.gates`

Two gates exist, keyed by the phase they guard (`agency.js:111-122`):
`Development` → `design_approval` (approvers `ui_ux_designer`,
`product_owner_product_manager`); `Deployment` → `security_signoff`
(approvers `network_and_security`, `security_operations_soc`).
`approveGate` (`agency.js:2394-2454`) requires: an agent caller holding the
`approve` scope (`agency.js:2396-2399`); a known gate id
(`agency.js:2402-2404`); a gate belonging to the task's current phase or the
next one (`agency.js:2415-2429`, refusals `no_next_phase`,
`no_gate_for_phase`, `gate_not_next_phase`); the gate not already approved
(`agency.js:2431-2433`); and the caller's matrix role in `approverRoles`
(`agency.js:2434-2436`). The API route enforces the same scope before it
reaches the engine and refuses a body `role` that is not the caller's
(`server.js:3446-3458`).

### 2.5 Standup — `standups[]`

`computeStandup` (`agency.js:2550-2584`) is pure and writes nothing;
`standup()` (`agency.js:2597-2610`) is the only writer and upserts one record
per `date`, keeping at most 60 (`agency.js:2607`). `state()` serves the
**computed** standup, not a persisted one (`agency.js:2829`).

| field | type | written by | invariant |
|---|---|---|---|
| `date`, `createdAt` | `YYYY-MM-DD`, ms | `computeStandup` | the **local** calendar date, from `getFullYear/getMonth/getDate` (`agency.js:2554-2557`) |
| `agents[]` | object[] | `computeStandup` | one row per non-manager roster entry (`agency.js:2559`), each with `agentId, name, title, matrixRole, done[], inProgress[], blockers[], loadHours, capacityHours` (`agency.js:2561-2571`) |
| `totals` | object | `computeStandup` | `{done, inProgress, blockers}` counts (`agency.js:2578-2582`); `inProgress` counts `in_progress` and `review` tasks (`agency.js:2567`) |

### 2.6 Activity entry — `activity[]`

| field | type | written by | invariant |
|---|---|---|---|
| `time` | ms | `logActivity` | stamped at write (`agency.js:1122`) |
| `who`, `text` | string | `logActivity` | agent name or role, and free text |

Newest first, trimmed to 200 entries (`agency.js:1122-1123`); `state()` exposes
the first 50 (`agency.js:2827`). The same events are appended to the journal
(`agency.js:1124`).

### 2.7 Escalation — `escalations[]`

Written by `recordEscalation` (`agency.js:2501-2543`), closed by
`resolveEscalation` (`agency.js:2120-2174`) and `resolveEscalations`
(`agency.js:2099-2110`); at most 100 records (`agency.js:2542`).

| field | type | written by | invariant |
|---|---|---|---|
| `id`, `taskId` | string | `recordEscalation` | `esc_` + 6 base36 chars (`agency.js:2522`); one **open** escalation per task (`agency.js:2503`) |
| `taskTitle` | string | `recordEscalation`, `deriveEscalationLevels` | kept in step with the task's current title (`agency.js:2478-2484`) |
| `reason`, `resolution` | string | `recordEscalation`, `resolveEscalation` | free text |
| `level` | 1..3 | derived | `min(3, 1 + floor((now - blockedSince)/24h))` (`agency.js:2470`); `BLOCK_ESCALATION_MS` defaults to 24 h (`agency.js:154`) |
| `owner`, `matrixRole` | string | derived | the escalation-path entry for the level (`agency.js:138-142, 2456-2458`) |
| `blockedSince`, `createdAt` | ms | `recordEscalation` | `blockedSince` is the escalation clock and is kept from the first open escalation when a task is re-blocked (`agency.js:2504`); `createdAt` is stamped with the record (`agency.js:2530`) |
| `resolvedAt` | ms \| null | `resolveEscalation`, `resolveEscalations` | set when the task leaves `blocked` (`agency.js:2379`) or is done (`agency.js:2072`); rolled back if the save fails (`agency.js:2150-2158`) |

`resolveEscalation` closes the escalation only: the task keeps its status and
its blocked reason, so a re-assign can still self-heal. It refuses with
`{ok: false, code, message}` — not `{reason}` — and the codes are
`escalation_not_found`, `already_resolved`, `task_not_blocked` and
`internal_error` (`agency.js:2125-2157`). A read never writes: the level is
derived in memory on the read path (`agency.js:2813, 2628`) and only
`refreshEscalationLevels` persists it (`agency.js:2495-2499`).

### 2.8 Decision — `decisions[]`

Written by `raiseDecision` (`agency.js:3078-3107`), answered by
`answerDecision` (`agency.js:3110-3147`); at most 100 (`agency.js:3103`),
`listDecisions` returns the newest 40 (`agency.js:3153-3155`). The collection
is persisted in the state file, so a restart never loses one
(`agency.js:3067-3072`).

| field | type | written by | invariant |
|---|---|---|---|
| `id` | string | `raiseDecision` | `dec_` + 5 base36 chars (`agency.js:3080`) |
| `question`, `context` | string | `raiseDecision` | ≤ 400 and ≤ 800 chars (`agency.js:3083-3084`) |
| `options[]` | object[] | `raiseDecision` | ≤ 6; each `{id, label ≤ 80, note ≤ 200}` (`agency.js:3085-3089`) |
| `taskId`, `projectId`, `sprintId` | string \| null | `raiseDecision` | the task the decision blocks; `projectId` defaults to the first project (`agency.js:3090-3092`) |
| `requestedBy`, `severity` | string | `raiseDecision` | default `Orchestrator` and `strategic`; the split is `DECISION_POLICY` (`agency.js:3046-3062`) |
| `status` | `pending` \| `answered` | `raiseDecision`, `answerDecision` | only a pending decision may be answered (`agency.js:3114`) |
| `answer`, `answerId`, `answeredBy`, `answeredAt` | string \| ms \| null | `answerDecision` | an answer requires attribution (`agency.js:3115`) |
| `createdAt`, `expiresAt` | ms | `raiseDecision` | expiry is 7 days out (`agency.js:3099-3100`) |

An answered decision **releases the task that raised it**: a task that is
`blocked` with a reason mentioning a decision goes back to `ready` and its
escalations are resolved (`agency.js:3123-3133`).

### 2.9 Agent session — `agentSessions[agentId]`

Not part of the seeded envelope; created on first write, by `setAgentSession`
(`agency.js:1291-1304`) and `clearAgentSession` (`agency.js:1306-1309`).

| field | type | written by | invariant |
|---|---|---|---|
| `agentId` | string | `setAgentSession` | the key; always the agent's own id (`agency.js:1295-1300`) |
| `status` | `assigned` \| `working` \| `blocked` \| `available` | `setAgentSession`, `clearAgentSession` | set on assignment (`agency.js:1961-1966`), on `in_progress` (`agency.js:2348-2354`), on `ready` (`agency.js:2355-2361`), on `blocked` (`agency.js:2362-2368`); cleared to `available` on close (`agency.js:2369-2371`) |
| `currentTaskId`, `currentTaskTitle`, `phase`, `createdAt`, `updatedAt` | string, ms | `setAgentSession` | the task the agent is on, plus the write times; `createdAt` is set on the first write only (`agency.js:1295`); cleared by `clearAgentSession` (`agency.js:1308`); `updatedAt` stamped on every write (`agency.js:1300`) |

### 2.10 Deliverable reference — `deliverable.ref`

Owned by `deliverable-ref.js`; every route that writes or accepts a
deliverable asks it (`agency.js:23, 2058, 2253, 2924`). The rule is three
cases (`deliverable-ref.js:267-287`):

- **No ref** claims nothing and is allowed (`deliverable-ref.js:270`).
- **A commit SHA** (`/^[0-9a-f]{7,40}$/i`, `deliverable-ref.js:64`) is the
  office's own rule for kind `code` and is recorded, never resolved as a path
  (`deliverable-ref.js:272`).
- **Anything else** is a relative path under the office root
  (`OFFICE_ROOT`, `office-paths.js:59`) that must resolve to an existing
  regular file, inside the root, symlinks included
  (`deliverable-ref.js:165-193, 286`).

A **qualified ref** names the tree it lives in — `<repository>:<path>` or
`<repository>:<commit>` (`deliverable-ref.js:231-258`). The part before the
colon must be a repository name in the registry
(`config/repositories.json`, path owned by `office-paths.js:95-97`); the part
after it is a path relative to that repository's root, or a commit in it. A
qualified commit is **checked** — the repository must be a git repository and
must hold that commit (`deliverable-ref.js:208-225`) — while the office's own
bare SHA keeps its old meaning, recorded and not resolved. Every refusal
carries the reason `unresolved_deliverable_ref`
(`deliverable-ref.js:78`). A colon inside an ordinary path stays an ordinary
path: a repository name that cannot be written in a ref is not a name
(`deliverable-ref.js:75, 279-285`).

### 2.11 Per-role token spend — runtime, not a book record

The per-role daily token spend is **not** in the state file. It lives in the
process: `roleTokenUsage = {day, byRole}` (`agency.js:189`), filled by
`setRoleTokenUsage(map, day)` (`agency.js:191-197`), which the server calls
with the day's collection (`server.js:2305`).

- The cap is `ROLE_TOKEN_BUDGET`, default 4,000,000, settable at runtime
  (`agency.js:171-179`); the orchestrator lead is exempt and uncapped
  (`UNLIMITED_TOKEN_ROLES`, `agency.js:199`).
- `roleTokenState(matrixRole, today)` (`agency.js:210-226`) counts a figure
  **only when it belongs to the day asked about**. A figure from another day is
  reported with `measuredDay` and `stale: true`, but it is not that day's
  spend and it does not exhaust the cap; a caller that names no day cannot
  prove a figure belongs to any day, so nothing is counted.

### 2.12 Lesson — `lessons[]`

Not in the seeded envelope; written by `recordLesson`
(`agency.js:3182-3199`), capped at 100 (`agency.js:3195`). A lesson is
`{id, sprintId, observation, change, appliesTo, source, createdAt,
appliedCount}` (`agency.js:3184-3193`), with `id` = `les_` + 5 base36 chars.
`lessonsFor` and `lessonGuidance` (`agency.js:3211-3224`) turn them into
dispatch guidance; `markLessonApplied` counts the applications
(`agency.js:3227-3234`).

## 3. Task lifecycle

**Statuses:** `backlog, ready, in_progress, review, blocked, done, cancelled`
(`agency.js:402`). `review` is open work and still holds capacity
(`OPEN_STATUSES`, `agency.js:375`); closed statuses are `done` and `cancelled`
(`CLOSED_STATUSES`, `agency.js:381`). A status outside the vocabulary is
refused at the boundary (`agency.js:1176-1178, 2334, 2974`).

| move | who | what must be true |
|---|---|---|
| create in `backlog` | any caller | project exists; role exists and is phase-eligible; estimate within 0.25–200 (`agency.js:1856-1874`) |
| `backlog → ready` | the office | assignment succeeded: an eligible agent with enough free hours (`agency.js:1948-1960`) |
| `→ in_progress` | any caller with a matrix role | status is known (`agency.js:2334`); `startedAt` stamped (`agency.js:2346`) |
| `→ review` | the executor, or an acceptor | current status is `in_progress`, else `invalid_transition` (`agency.js:2278-2285`) |
| `review → done` | an acceptor who is not the executor | caller is `client`, `orchestrator_lead` or `product_owner_product_manager`, or a console/owner caller (`agency.js:151-152, 2182-2186`); the executor may not accept its own work (`agency.js:2219-2221`); the phase gate is approved (`agency.js:2226-2235`); a deliverable with `summary` exists, a `code` deliverable carries `ref`, and the ref resolves (`agency.js:2236-2254`) |
| `review → in_progress` | an acceptor who is not the executor | changes requested (`agency.js:2257-2276`) |
| `→ done` from any other status | nobody | refused with `completion_requires_advance` — completion outside the lane is `advanceTask`'s job (`agency.js:2202-2211`) |
| `→ blocked` | any caller | `blockedReason` recorded and an escalation raised (`agency.js:2373-2375`) |
| `→ cancelled` | any caller | a status write to `cancelled` is refused from `review` (`agency.js:2257-2265`); the cancel route refuses a task in `in_progress` or `review` (`agency.js:3030-3032`) |
| any other status write | any caller with a matrix role | accepted as a plain status write (`agency.js:2287`); a caller with no matrix role is refused (`agency.js:2331-2332, 2386-2392`) |

`cancelTask` removes the task and its escalations from the store entirely
(`agency.js:3033-3034`).

**The routes that reach the engine.** `POST /api/agency/task` creates and
optionally assigns (`server.js:3401-3423`); `POST /api/agency/task/:id/status`
writes a status (`server.js:3533-3551`); `PATCH /api/agency/task/:id` patches
the descriptive fields, and a status in the patch obeys the **same** transition
table (`agency.js:2970-2979`); `POST /api/agency/advance` advances a phase
(`server.js:3430-3444`); `DELETE /api/agency/task/:id` cancels
(`server.js:3508-3513`); `POST /api/agency/approve` signs a gate
(`server.js:3446-3469`). There is one transition table, not two.

**Phase advance** (`advanceTask`, `agency.js:2024-2097`) walks one phase at a
time: a `done` task is refused; the **last** phase (`Operations`) closes the
task and requires a deliverable `summary` (`missing_deliverable`) and, for a
`code` deliverable, a `ref` (`missing_deliverable_ref`), and the ref must
resolve (`unresolved_deliverable_ref`), then stamps `completedAt`, backfills
`startedAt`, clears `blockedReason` and resolves escalations
(`agency.js:2032-2075`); otherwise the **next** phase's gate must be signed or
the task is blocked and refused with `gate_pending`
(`agency.js:2078-2086`); on success `phase` advances, `role` is re-derived,
`status` becomes `ready`, `startedAt` is stamped if unset, `blockedReason` is
cleared and `ownerId` is nulled (`agency.js:2088-2093`). Role re-derivation
uses the D5 phase table (`roleForPhase`, `agency.js:1222-1225`): the current
role is kept while it is staffable (`roleStaffable`, `agency.js:1195-1198`) and
works the phase, else it comes from `PHASE_ROLE` (`agency.js:100-108`,
`defaultRoleForPhase` `agency.js:1207-1212`).

**Status lanes.** The engine publishes the lanes it counts by, so a console
never writes a status name of its own (`vocabulary()`, `agency.js:3243-3302`):
`open` = `ready, in_progress, review`; `working` = `in_progress`; `closed` =
`done, cancelled`; and the single-status roles `done`, `cancelled`, `blocked`,
`review`, `ready` (`agency.js:3273-3284`). Each status also has a tone
(`STATUS_TONES`, `agency.js:411-414`).

## 4. The project pipeline

`registered → triaged → planning → delivering → acceptance → done`, with
`cancelled` reachable from every live stage (`project-pipeline.js:37-45`);
`done` and `cancelled` are terminal (`project-pipeline.js:43-44`). The stage
order used for progress reporting is `PROJECT_STAGE_ORDER`
(`project-pipeline.js:48-55`).

| # | stage | entry condition | who may move it (code) |
|---|---|---|---|
| 1 | Registration | the project exists, created as `registered` (`agency.js:1482`) | any role — no actor check on this edge (`project-pipeline.js:256-336`; the acting-role checks begin at `:285`) |
| 2 | Triage | project registered | any role (`project-pipeline.js:256-336`) |
| 3 | Planning | the checklist is non-empty and every criterion text is falsifiable (P2, `project-pipeline.js:273-276`) | any role; no active sprint while `registered`/`triaged` (P1, `project-pipeline.js:232-240, 280-281`) |
| 4 | Delivery | sprint open, tasks worked — **not checked in code**; the `delivering` edge only runs the P1 sprint check, which passes for any status past `triaged` (`project-pipeline.js:280-281`) | any role (`project-pipeline.js:256-336`) |
| 5 | Acceptance | the acceptance lane | `product_owner_product_manager` or `client` (P8, `project-pipeline.js:58, 285-288`); the accepting role must differ from every role that produced a `metBy` task (P7, `project-pipeline.js:290-302`) |
| 6 | Done | every criterion met, every referenced task done | same authorisation as acceptance (`project-pipeline.js:306-324`) |

**What "falsifiable" means.** The test is structural, not semantic
(`isFalsifiableCriterion`, `project-pipeline.js:100-129`): one sentence of
12–300 characters, no goal language ("should", "aim", "make it", …), no
comparative or qualitative claim without a threshold ("fast", "simple",
"secure", …), and it must name a checkable subject — an endpoint, file,
function, UI element, config, metric, permission, record, or error code
(`project-pipeline.js:117-127`). A claim that cannot be written that way is a
goal, and belongs in `project.goal` (P2, `project-pipeline.js:98`;
`design-project-pipeline.md:97-99`).

Moving back from `acceptance` to `planning` is the "request changes" path; it
requires an authorised acceptor (`project-pipeline.js:328-332`) and clears the
verdict and every criterion's `met`/`evidence` (`agency.js:1569-1577`).
Invariant P9 — the Orchestrator owns the cross-project delivery timeline
(`design-project-pipeline.md:230-232`) — is **not enforced in code**: no
function checks sequencing across projects.

**The closing rule.** A project reaches `done` only when every acceptance
criterion is met, every met criterion names at least one `metBy` task, and
every referenced task is itself `done` and belongs to this project
(`checkDoneGates`, `project-pipeline.js:200-226`); the gate is enforced on the
`→ done` edge (`project-pipeline.js:323-324`). A task reaches `done` only with
a deliverable naming what it produced (P3, `agency.js:2033-2055`), a `code`
deliverable must carry the commit SHA in `ref` (`agency.js:2046-2055`), and
the ref must resolve (§2.10).

## 5. The capacity model

**Where the hours come from.** The roster is not persisted: `CAPABILITIES`
(`agency.js:243-270`) is the catalogue, `DEFAULT_ROSTER`
(`agency.js:276-279`) is who the tech office staffs, `buildRoster`
(`agency.js:290-318`) assembles it for this site in catalogue order, and
`validateRoster` (`agency.js:329-360`) refuses a roster that cannot work a
phase, cannot approve a gate, or has no acceptor. `capacityHours` is a property
of the capability, the same for every site that staffs it
(`agency.js:243-270`):

| matrixRole | hours | phases | matrixRole | hours | phases |
|---|---|---|---|---|---|
| `orchestrator_lead` | 40 | all 7 | `quality_assurance` | 32 | Review |
| `hermes_dispatcher` | 20 | all 7 | `network_and_security` | 24 | Review, Operations |
| `product_owner_product_manager` | 24 | Planning, Analysis | `security_operations_soc` | 20 | Review, Operations |
| `business_enablement` | 16 | Planning, Analysis, Operations | `devops_sre` | 32 | Deployment, Operations |
| `data_analyst` | 24 | Analysis, Planning | `cloud_engineer` | 24 | Deployment, Operations |
| `ui_ux_designer` | 32 | Design | `it_infrastructure` | 24 | Deployment, Operations |
| `software_engineer` | 40 | Development | `database_administrator` | 20 | Deployment, Operations |
| `database_engineer` | 32 | Design, Development | `it_support_service_desk` | 24 | Operations |
| `ai_engineer` | 32 | Design, Development | | | |

`orch` and `hermes` are managers and carry no capacity in the staffing rule
(`agency.js:244-245, 1195-1198`). Five further capabilities exist in the
catalogue but are not staffed by the tech office: `trader_execution`,
`market_maker`, `risk_manager`, `broker_dealer_compliance`,
`finance_operations` (`agency.js:261-269`); a site profile names which it
staffs (`agency.js:290-299`). The engine's own comment calls `capacityHours`
"per sprint (2 weeks)" (`agency.js:362`); the implementation counts load
across all sprints and all projects.

**The site profile.** A site is a file in the office root, `site.json`
(`agency.js:28, 49-84`). It names the company, the people and the
departments; it may **not** redefine what a capability is — the matrix role,
the phases, the capacity and the subagent stay the engine's
(`agency.js:31-47`). A profile that exists but cannot be read is an error, not
a fallback (`agency.js:53-58`); a profile that names no people, a capability
the engine does not have, a phase nobody can work, a gate nobody can approve,
a site with no acceptor, a company site whose people have no department, or a
declared department nobody sits in is refused at load
(`agency.js:292-299, 329-360`).

**The roster record.** Each entry is `{id, name, title, matrixRole, subagent,
capacityHours, phases[], manager, department}` (`agency.js:305-315`).

**What counts against a role.** A task counts against its owner when its
status is one of `OPEN_STATUSES` — `ready`, `in_progress`, `review`
(`agency.js:375, 1282`); `blocked`, `backlog`, `done` and `cancelled` tasks
count zero hours. `loadFor(agentId)` sums `estimateHours` over those tasks
(`agency.js:1279-1284`), `workload()` reports the same per roster entry
(`agency.js:1318-1345`), and `freeHours` is
`max(0, capacityHours - loadHours)` (`agency.js:2014-2018`).

**The staffing rule** (`agentEligibleForTask`, `agency.js:1232-1240`): the
agent's matrix role must equal the task's role, the agent must work the
task's phase, the agent must not be a manager, and the agent must have a
subagent to do the work. An explicitly chosen owner is held to the same rule
as auto-assignment (`agency.js:1937-1941`); the candidate list is ordered by
free capacity (`eligibleStaff`, `agency.js:1248-1252`).

**The reservation rule.** Assignment reserves the owner's hours: it refuses
when `loadFor(owner) + estimateHours > capacityHours`
(`agency.js:1948-1949`). The reservation is released when the task leaves the
open statuses — a blocked, done or cancelled task holds no hours
(`agency.js:375, 1282`). On refusal the task is **blocked**, its
`blockedReason` records the shortfall, the owner is set, and an escalation is
raised (`agency.js:1950-1957`); a role whose daily token budget is spent is
blocked the same way with `role_token_budget_exhausted`
(`agency.js:1916-1931`).

- **Committed load:** `loadHours / capacityHours`, reported as `utilization`
  (`agency.js:1331`) and aggregated office-wide in `metrics().utilization`
  (`agency.js:2707-2712`).
- **Over capacity:** `loadHours > capacityHours`, reported in
  `metrics().utilization.overAllocated` (`agency.js:2711`). Because
  assignment refuses to exceed capacity, an over-allocated role arises only
  when the hours are moved onto an owner by a route that does not re-check
  capacity — and there is none left: `updateTask` cannot set an owner at all
  (§2.3), and `advanceTask` clears it (`agency.js:2093`).
- **Blocked work is invisible to the load figure.** A blocked task keeps its
  owner but contributes zero hours (`agency.js:1282`), so the workload panel
  under-reports a blocked queue.
- **Scope of the count.** `loadFor` filters on owner and status only, so a
  role's hours count across every sprint and project the office runs
  (`agency.js:1279-1284`).
- **The office staffs its own backlog.** `dispatchBacklog`
  (`agency.js:1984-2012`) walks the unowned `backlog` tasks oldest first and
  gives each to the eligible role with the free hours for it; a task whose
  role has no free hours stays in the backlog and is reported as waiting.

**The other limit: tokens.** Each matrix role has a daily token cap, default
4,000,000, settable at runtime (`agency.js:171-179`); the orchestrator lead is
exempt (`agency.js:199`). When a role's cap is spent on the day being worked,
`assignTask` blocks the task with `role_token_budget_exhausted` and records
an escalation (`agency.js:1916-1931`). `roleTokenState` reports
`used/capacity/utilization/exhausted/unlimited` per role
(`agency.js:210-226`), and `metrics().tokens` office-wide
(`agency.js:2713-2727`). The spend itself is runtime state, not a book
record (§2.11).

`capacity.js` is a **read model for the dashboard** and writes nothing: host
resources (`sampleResources`, `capacity.js:83-110`), the provider's quota
windows (`readQuota`, `capacity.js:123-166`), the daily token plan and burn
rate (`tokenPlan`, `capacity.js:178-215`), and the model routing hierarchy
(`modelHierarchy`, `capacity.js:223-266`). It holds no per-role hours and
never writes to `state/agency.json`.

## 6. Where the code and this document disagree

Each item was found while writing or re-verifying this document. "Design doc"
means `docs/design-project-pipeline.md`; a **D-number** is a decision in
`docs/agency-decisions.md`.

1. **Request-changes target.** The design doc sends a rejected acceptance back
   to *delivery* (`design-project-pipeline.md:112-113`, diagram at `:123`); the
   code sends it to **planning** (`project-pipeline.js:42`, `agency.js:1569-1577`).
2. **"Delivery type" at triage.** The design doc says triage assigns the
   project's delivery type (`design-project-pipeline.md:97`); no such field
   exists in `createProject` (`agency.js:1475-1499`).
3. **Deliverable shape.** The design doc specifies
   `kind: code|doc|decision|config|analysis` plus an `evidence` field
   (`design-project-pipeline.md:136-142`); the code accepts any non-empty
   `kind` string and stores `{kind, summary, ref, url, at}` — no `evidence`
   field (`agency.js:2926-2932`).
4. **Evidence rule direction.** The design doc requires evidence when a
   criterion is **not** met (`design-project-pipeline.md:165-166`); the code
   requires it when it **is** met, and not when unmet (`agency.js:1805-1811`).
5. **P3 is stricter in code.** The design doc states P3 as "deliverable.summary
   is set" (`design-project-pipeline.md:220`); the code also requires `ref`
   for a `code` deliverable (`agency.js:2046-2055, 2247-2249`).
6. **Stage ownership is not enforced for stages 1–4.** The design doc's RACI
   assigns Registration to the owner and Triage to the PO
   (`design-project-pipeline.md:29-36, 45-54`); the code checks the acting role
   only on the acceptance, done and request-changes edges
   (`project-pipeline.js:285-332`).
7. **Delivery assembly.** The design doc says `delivery` is assembled from the
   tasks' deliverables on entering acceptance (`design-project-pipeline.md:179`);
   the engine stores the caller's `opts.delivery` verbatim and assembles
   nothing (`agency.js:1549-1551`).
8. **Capacity scope.** The design doc says capacity is per *role*, shared
   across projects (`design-project-pipeline.md:273-274`); the engine's comment
   calls `capacityHours` "per sprint (2 weeks)" (`agency.js:362`); the
   implementation sums load across every sprint and project
   (`agency.js:1279-1284`).
9. **Planning role derivation (resolved by D5).** The pre-fix derivation took
   the first roster entry that works the phase **including managers**
   (the comment that records it is at `agency.js:90-99`), so a task created
   without a role got `orchestrator_lead` — a manager, excluded by the
   staffing rule (`agency.js:1232-1240`) — and no eligible agent existed
   (`agency.js:1943-1944`). The default now comes from `PHASE_ROLE`
   (`agency.js:100-108`) via `defaultRoleForPhase` (`agency.js:1207-1212`),
   which never returns a manager, and `roleForPhase` (`agency.js:1222-1225`)
   keeps a still-valid current role. A one-shot migration
   (`migrateRoleDerivation`, `agency.js:636-653`) re-derives stored roles no
   agent can hold, skipping `done` and `cancelled` tasks and clearing an owner
   that no longer qualifies.
10. **Unmerged collections — fixed 2026-11-10.** `mergeSavedState` merged only
    seven collections; `agentSessions` and `lessons` lived in the same file but
    a concurrent writer's copies were overwritten by the next `save()`, and
    neither was in the seeded envelope. The merge now covers every collection
    the state file carries: `lessons` is merged as a record collection,
    `agentSessions` as a keyed map whose key is the agent's own id, one list
    names them for the merge and the base snapshot alike (`MERGE_TARGETS`,
    `agency.js:775-785`), and a top-level key the disk copy carries and this
    process does not hold is adopted rather than dropped (`adoptUnknownKeys`,
    `agency.js:1058-1065`). Regression cases:
    `tools/agency_state_merge_test.js`, "another writer's lesson" and
    "another writer's agent session".
11. **`decisionId` is read and written** (fixed 2026-12-06). `answerDecision`
    reads `t.decisionId` (`agency.js:3476`) to name the tasks a decision
    touched, and `raiseDecision` now writes it on the task the decision names
    (`agency.js:3438`) — the id the engine minted, so a caller cannot point a
    task at a decision that does not exist. A decision that names no task
    writes nothing. The harness is `tools/decision_task_test.js`.
    `defect` used to be in this list and was fixed on
    2026-11-10: it is written when the review lane sends the work back
    (`markDefect`, `agency.js:2297-2300`), and `metrics` reports the count and
    the rate per sprint (`agency.js:2662-2672, 2688, 2728`).
12. **The version of this document before 2026-11-09 was wrong on five
    points**, removed rather than carried over: `resolvedAt` **is** written
    (`agency.js:2139, 2104`); a status outside the vocabulary **is** refused
    (`agency.js:2334`); a read **does not** write — `state()` serves the pure
    computed standup (`agency.js:2829`); the sprint↔project binding **is**
    enforced (`agency.js:1869, 2856`); and a sprint **can** be closed
    (`closeSprint`, `agency.js:1813-1826`).
13. **The seeded project was a legacy record — fixed 2026-11-09.**
    `defaultDb()` used to write it with the old hardcoded `status: 'active'`
    and without `acceptanceCriteria`, `delivery`, `handoff` or the timestamp
    fields, and the seed path set `migrated = true` before writing, so
    `migrateLegacyState` never ran against it: the seeded project was not a
    legal pipeline status and could not be transitioned
    (`project-pipeline.js:64-66, 258-260`). The seed now writes
    `status: 'delivering'` with an `acceptanceCriteria` array
    (`agency.js:489-498`) and the seed path applies the pipeline model to the
    seeded records (`migrateRecords`, `agency.js:662-673`), so a fresh board
    needs no repair. Regression case: `tools/project_pipeline_test.js`,
    "a freshly seeded board".
14. **The migration ran only once per process — fixed 2026-11-09.** `load()`
    migrated the first state the process read and never again, so a state file
    another writer changed — or a record merged in from another writer's file
    — was taken un-migrated: a project carrying the legacy status `active`
    then blocked every transition with `illegal_project_transition` until the
    office was restarted. The migration now runs on every state the office
    reads (`agency.js:604`); it is idempotent and writes only when it changed
    something (`migrateLegacyState`, `agency.js:689-698`). Regression cases:
    `tools/project_pipeline_test.js`, "a record that enters the office later"
    and "the seeded project on the runtime path".
15. **A save reverted another writer's change to an existing record — fixed
    2026-11-09.** `mergeSavedState` only *added* records whose id the office
    did not hold; a record both writers held was skipped, so the office's
    stale in-memory copy won and the other writer's modification was
    overwritten. The merge is now a three-way merge at field granularity
    against a base snapshot of the state the two writers last agreed on
    (`baseState`, `agency.js:478`; `snapshotBase`, `agency.js:798-809`;
    `mergeRecord`, `agency.js:852-871`). Regression cases:
    `tools/agency_state_merge_test.js`, "a save after another writer changed
    an existing task" and "two writers changing different fields of one task".
16. **A save brought back a record another writer had removed — fixed
    2026-11-09.** The merge now resolves removals against the base as well: a
    record either side dropped relative to the base is dropped in the result,
    and the removal wins over a modification of the same record in either
    direction. The removal is made on the collection array — the filtered
    array replaces the live one, as `cancelTask` does — so the records that
    survive the merge keep their object identity and the live references the
    board handed out still point at them (`mergeCollection`,
    `agency.js:953-964`). Regression cases:
    `tools/agency_state_merge_test.js`, "a save after another writer removed
    a task", together with the existing cases (a)–(e).
17. **The deliverable ref is a checked claim, and the design doc does not say
    so.** The design doc gives `ref` as "path or URL, optional"
    (`design-project-pipeline.md:139`); the code resolves it
    (`deliverable-ref.js:267-287`), refuses anything that names nothing with
    `unresolved_deliverable_ref`, and accepts a commit SHA, a path under the
    office root, or a qualified `<repository>:<path|sha>`
    (`deliverable-ref.js:231-258`). The rule is in §2.10.
18. **`duplicate_active_sprint` is not implemented.** D4 says a caller that
    does not intend to close the incumbent gets `409 duplicate_active_sprint`
    (`agency-decisions.md:32`); `createSprint` closes the incumbent silently
    and never returns that reason (`agency.js:1782-1788`).
19. **D4's committed-points snapshot is not implemented.** D4 requires the
    committed points and hours to be snapshotted at sprint close
    (`agency-decisions.md:38`); `closeSprint` writes only `status`,
    `completedAt` and `closedReason` (`agency.js:1818-1822`) and
    `metrics().velocity` recomputes `committedPoints` from the live tasks
    (`agency.js:2668`). D4's "scope `utilization` to a single sprint"
    (`agency-decisions.md:38`) is likewise not done: the figure is
    office-wide (`agency.js:2683-2712`).
20. **D4's sprint resolution differs.** D4 says an unscoped
    `metrics().currentSprint` resolves to the project with the most recent
    task (`agency-decisions.md:34`); the code resolves it to the project
    **furthest along the pipeline** (`agency.js:2631-2643`).
21. **The sprint→project binding is a refusal, not a derivation.** D4 says
    that when a sprint is given, `task.projectId` is derived from it
    (`agency-decisions.md:33`); the code refuses the task with
    `sprint_project_mismatch` instead (`agency.js:1868-1869, 2855-2856`). The
    outcome is the same — no task crosses projects — but the mechanism is not
    the one D4 describes.

## 7. What this pass changed (2026-12-05)

Task `task_9i400e`, board project `proj_office_build`, sprint `sprint_1`. The
board was re-seeded on 2026-11-09, so this pass re-read every module that
owns a rule and re-synced every `file:line` citation.

- **Header and scope.** Owner, task id and re-verification date updated; the
  list of modules re-read on this pass now names `deliverable-ref.js`,
  `server.js` and `docs/agency-decisions.md`, which the previous pass did
  not read.
- **All citations re-synced.** `agency.js` is 3,364 lines today and every
  function in it has moved since 2026-11-09; each `agency.js:NNN` reference
  in §1–§6 was re-read and pointed at the symbol it names. `office-paths.js`
  moved from `:47-49` to `:54-56` and now owns five paths, not one.
- **Corrected (§5):** the previous version said `updateTask` changes
  `ownerId` "without a capacity check", which is **wrong** — `updateTask` has
  no `ownerId` path at all; it only *clears* the owner when the role changes
  (`agency.js:3017-3020`). The "over capacity arises only from `updateTask`"
  claim is therefore removed: no route can move hours onto an owner without a
  capacity check.
- **Corrected (§3, §2.7):** `resolveEscalation` returns `{ok: false, code,
  message}`, not `{reason}` (`agency.js:2125-2157`), and it refuses when the
  task is no longer blocked (`task_not_blocked`). Both are now stated.
- **Corrected (§6 item 5):** the design doc's P3 line moved from `:214` to
  `:220`.
- **Added (§2.10):** a new section on the deliverable reference and
  `deliverable-ref.js` — the three-case rule, the qualified form, the checked
  commit, and the `unresolved_deliverable_ref` refusal. The previous version
  did not mention the module at all, although it is what decides whether a
  task may close.
- **Added (§2.11):** the per-role token spend as a **runtime** record, not a
  book record — it is not in `state/agency.json`, it is injected by the server
  (`agency.js:189-197`, `server.js:2305`) and it counts only against the day
  it was measured on (`agency.js:210-226`).
- **Added (§2.12):** the `lessons[]` collection, which the previous version
  named only as a merged key.
- **Added (§1):** the journal's own model — thirteen event types, the parsed
  tail of 5,000 entries, and the cursor a reader uses (`activity-journal.js:
  33, 45-59, 142-179`).
- **Added (§3):** the status lanes the engine publishes for the console
  (`agency.js:3273-3284`) and the routes that reach the engine
  (`server.js:3401-3569`).
- **Added (§4):** the structural falsifiability test, which the previous
  version described only as "falsifiable text" (`project-pipeline.js:100-129`).
- **Added (§5):** the site profile — a second file that decides who works
  here without changing what a capability is (`agency.js:28-84, 290-360`).
- **Added (§2.2, §2.6, §2.7, §2.8):** P1b, a sprint never outliving its
  project (`agency.js:1564-1566, 1776-1780, 1839-1850`); the `STATUS_TONES`
  vocabulary; the derivation of the escalation level on the read path; and the
  release of a blocked task when its decision is answered
  (`agency.js:3123-3133`).
- **Added (§6 items 17–21):** the deliverable-ref rule the design doc does not
  describe, and four places where the code and D4 differ.
- **Not verified.** The claim that the HTTP layer, the console and the
  autopilot tick behave as §3 describes rests on `server.js` alone; the
  console and the tick were not read on this pass. The harnesses under
  `tools/` were not run — the delegation forbade shell commands — so the
  regression cases named in §6 are cited from the code, not re-executed.

## 8. Verification history

| task | date | scope | verdict |
|---|---|---|---|
| `task_5a7nou` | 2026-11-09 | first writing of this document | written |
| `task_aeulhs` | 2026-11-09 | seed path and line re-sync | corrected |
| `task_1wg4go` | 2026-11-09 | entities, lifecycle, capacity | no drift |
| `task_f6azdd` | 2026-11-09 | persistence envelope | no drift |
| `task_vkzymz` | 2026-11-09 | persistence envelope, entity invariants, migration | no drift |
| `task_bh5h47` | 2026-11-09 | persistence envelope, pipeline | no drift |
| `task_0vsh5c` | 2026-11-09 | project, sprint, task schemas | no drift |
| `task_mjgt9e` | 2026-11-09 | project, sprint, task schemas | no drift |
| `task_tfnpj3` | 2026-11-09 | persistence | no drift |
| `task_qzi8oa` | 2026-11-09 | entities, gates, lifecycle | no drift |
| `task_lgu612` | 2026-11-09 | entities, fields | no drift |
| `task_bezkph` | 2026-11-09 | entities, fields | no drift |
| `task_mbc18l` | 2026-11-09 | entities, fields | no drift |
| `task_rxplhq` | 2026-11-09 | entities, fields | no drift |
| `task_uoscfg` | 2026-11-09 | entities, fields | no drift |
| `task_4wmd14` | 2026-11-09 | entities, fields | no drift |
| `task_xa6z1j` | 2026-11-09 | entities, fields | no drift |
| `task_efgwrb` | 2026-11-09 | entities, fields | no drift |
| `task_n5wqnu` | 2026-11-09 | entities, fields | no drift |
| `task_lojdf5` | 2026-11-09 | entities, fields | no drift |
| `task_2q3tj3` | 2026-11-09 | entity fields and references | no drift |
| `task_9vja8a` | 2026-11-09 | full document, every citation | one citation corrected |
| `task_n1qxm7` | 2026-11-09 | seed path after the §6 item 13 fix | corrected |
| `task_mwags4` | 2026-11-09 | migration rule after the §6 item 14 fix | corrected |
| `task_9i400e` | 2026-12-05 | full document, every citation; `deliverable-ref.js` and `server.js` added to the scope | drift found and corrected — §7 |
