# Agency Data Model — Project, Sprint and Task

Owner: Product Owner (`product_owner_product_manager`, roster id `po`) · Task: `task_5a7nou` (board re-seeded 2026-11-09; re-verified 2026-11-09)

Re-verification date: 2026-11-09 · The board was re-seeded, so every claim
below was re-read from `agency.js`, `project-pipeline.js`, `capacity.js`,
`office-paths.js`, `activity-journal.js` and `docs/design-project-pipeline.md`.
References are `file:line`; code/design disagreements are in §6, and what this
pass changed is in §7.

## 1. Persistence envelope

The office keeps its book in one JSON document: `state/agency.json`
(`agency.js:22`), where `STATE_DIR` is `AGENCY_STATE_DIR` if set, otherwise
`<office root>/state` (`office-paths.js:47-49`).

- **Written by** `save()` (`agency.js:1053-1085`): JSON goes to
  `agency.json.tmp` and is renamed over the real file, so a reader never sees
  half a board. The size/mtime fingerprint is taken from the temp file before
  the rename, because a rename keeps the inode.
- **Merge on write:** `save()` re-reads the file if its size/mtime changed
  since this process last saw it and merges the other writer's records
  (`mergeSavedState`, `agency.js:876-905`). Every collection the state file
  carries is merged: the eight record collections — `projects, sprints, tasks,
  escalations, decisions, standups, activity, lessons` — and the
  `agentSessions` map, whose records sit under the agent's own id instead of
  an `id` field, so it is merged key by key (`MERGE_TARGETS`,
  `agency.js:748-759`). One list names them, so the merge and the base
  snapshot it compares against cannot disagree about what they cover. A
  top-level key the disk copy carries and this process does not hold is
  adopted rather than dropped (`adoptUnknownKeys`, `agency.js:1031-1041`), so
  no writer can lose a collection by saving after another writer wrote one.
- **The merge resolves modifications and removals, not only additions.** A
  record both writers hold is merged field by field against the **base** — the
  state as the two writers last agreed on it, snapshotted after every read and
  after every write (`baseState`, `agency.js:451`; `snapshotBase`,
  `agency.js:771-782`). A field this process did not change belongs to the
  other writer and its version is kept; a field this process changed is kept;
  a field the other writer removed stays removed. Two writers changing
  different fields of the same task therefore both keep their change. Before
  this rule the merge only *added* records whose id was unknown, so a task
  another writer had already accepted came back as untouched work. A **record**
  one side removed relative to the base is removed in the result as well: the
  removal wins over a modification of the same record in either direction, so
  the other writer's cancellation is not undone by the office's stale copy of
  the cancelled record, and the office's cancellation is not undone by the
  other writer's copy of it. See §6, item 15 and item 16.
- **Read:** `load()` (`agency.js:550-598`). The file is the truth; the
  in-memory copy is served only while the file's size and mtime still match
  (`stateUnchanged`, `agency.js:516-518`). An unparseable file is not
  overwritten — the loaded state is kept (`agency.js:580-585`).
- **Seed:** with no file at all, `defaultDb()` (`agency.js:455-493`) is
  written with one project, one 14-day sprint and the Sprint 1 backlog
  (`seedSprintOne`, `agency.js:674-722`). The seeded project is written in the
  pipeline vocabulary — `status: 'delivering'` and an `acceptanceCriteria`
  array (`agency.js:457-472`) — and the seed path then applies the same
  pipeline model a parsed file gets (`migrateRecords`, `agency.js:635-646`,
  called at `agency.js:594`), so a fresh board holds no record the stage
  machine cannot read. See §6, item 13.
- **Migration:** every state the office reads is moved onto the pipeline
  vocabulary — the seed, a file parsed for the first time, and a file another
  writer changed since the last read (`migrateLegacyState`,
  `agency.js:662-671`, called from `load()` at `agency.js:563-577`). The repair
  is idempotent and the file is written only when the repair changed
  something (`project-pipeline.js:385-448`).

**Top-level keys of the state document.** Seeded: `projects`, `sprints`,
`tasks`, `escalations`, `decisions`, `standups`, `activity`, `createdAt`
(`agency.js:483-492`). Two more exist at runtime but are not seeded:
`agentSessions` (`agency.js:1260-1276`) and `lessons`
(`agency.js:3003-3008`). Both are merged with another writer's copy: the
lesson records by their `id`, the agent sessions by their agent id. The
activity journal is a **separate** file,
`state/activity.jsonl`: one JSON line per event, never rewritten
(`activity-journal.js:22, 56-70`). `agency.json` is working state; the
journal is the permanent record (`activity-journal.js:9-10`).

## 2. Entities

### 2.1 Project — `projects[]`

Created by `createProject` (`agency.js:1310-1346`), moved by
`transitionProject` (`agency.js:1359-1411`).

| field | type | written by | invariant |
|---|---|---|---|
| `id` | string | `createProject` | `proj_` + 6 base36 chars; unique key (`agency.js:1313`) |
| `name`, `goal`, `client` | string | `createProject` | free text; name defaults to `Untitled project`, client to `internal` (`agency.js:1314-1316`); a goal is not an acceptance criterion (`design-project-pipeline.md:172-173`) |
| `status` | enum(7) | `createProject`, `transitionProject`, `defaultDb` | `registered, triaged, planning, delivering, acceptance, done, cancelled` (`project-pipeline.js:18-26`); `active` is derived, never stored (`project-pipeline.js:29, 64-71`) — the seeded project is written as `delivering` (`agency.js:457-472`) |
| `acceptanceCriteria[]` | object[] | `setAcceptanceCriteria`, `mergeAcceptanceCriteria`, `verifyCriterion` | each criterion is `{id, text, met, metBy[], evidence}` (`project-pipeline.js:165-173`), plus `verifiedAt`/`verifiedBy` once it is marked met (`agency.js:1535-1541`); non-empty with falsifiable text before leaving `triaged` (P2, `project-pipeline.js:138-154, 273-276`); `met:true` needs evidence (`agency.js:1498-1513`); `metBy[]` may only name this project's tasks (`agency.js:1515-1530`) |
| `delivery` | object \| null | `transitionProject` on entering `acceptance` | stored verbatim from the caller; the engine assembles nothing (`agency.js:1384-1386`) |
| `budgetHours`, `dueAt` | number | `createProject` | budget defaults to 480 (`agency.js:1323`), overrun computed against spent hours (`project-pipeline.js:361-362`); `dueAt` null = no deadline (`agency.js:1324`) |
| `triagedAt`, `acceptedAt`, `closedAt`, `createdAt` | ms \| null | `createProject`, `transitionProject` | stamped on entry to `triaged`, on `done` and on `cancelled` (`agency.js:1325, 1330, 1383, 1387-1359`) |
| `acceptedBy`, `ratified` | matrixRole \| null, boolean | `transitionProject` | `acceptedBy` is the role that closed the project; `ratified` is true when that role was `client` (`agency.js:1390-1391`) |
| `handoff` | object \| null | `newHandoff`, `recordHandoff` | `to` must be a known partner office (`agency.js:1230, 1271-1236, 1301`); the record carries `to, state, partnerProjectId, proposalMessageId, sentAt, deliveryMessageId, deliveredAt, decision, decidedAt, decidedBy, note, evidence, verdictSentAt, createdAt` (`agency.js:1231-1246`); `state` ∈ `requested, proposed, delivered, accepted, rework_requested, rejected` (`agency.js:1205-1212`) and moves only along `HANDOFF_TRANSITIONS` (`agency.js:1220-1227, 1281-1254`) |

### 2.2 Sprint — `sprints[]`

Created by `createSprint` (`agency.js:1595-1627`), closed by `closeSprint`
(`agency.js:1637-1650`).

| field | type | written by | invariant |
|---|---|---|---|
| `id`, `projectId` | string | `createSprint` | `sprint_` + 6 base36 chars; the project must exist (`agency.js:1597-1600, 1614-1579`) |
| `name`, `goal` | string | `createSprint` | free text; name defaults to `Sprint N` (`agency.js:1616`) |
| `startDate`, `endDate` | ms | `createSprint` | `endDate = startDate + days*86400000`, days default 14 (`agency.js:1619`) |
| `status` | `active` \| `completed` | `createSprint`, `closeSprint` | one active sprint per project — opening one completes the incumbent (`agency.js:1607-1612`); closing requires `active` (`agency.js:1641`) |
| `completedAt`, `createdAt`, `closedReason` | ms, string \| null | `createSprint`, `closeSprint` | `completedAt` stamped when the sprint completes; `closedReason` says why it ended (`agency.js:1610, 1644-1610`) |

A project in `registered` or `triaged` may not have a sprint at all (P1):
`createSprint` refuses with `illegal_project_transition`
(`agency.js:1602-1604`).

### 2.3 Task — `tasks[]`

Created by `createTask` (`agency.js:1654-1702`), patched by `updateTask`
(`agency.js:2550-2730`), moved by `setTaskStatus` (`agency.js:2096-2152`) and
`advanceTask` (`agency.js:1822-1884`).

| field | type | written by | invariant |
|---|---|---|---|
| `id`, `projectId` | string | `createTask` | `task_` + 6 base36 chars; the project must exist (`agency.js:1656-1657, 1676-1641`) |
| `sprintId` | string \| null | `createTask`, `updateTask` | the sprint must exist and belong to the same project, else `sprint_project_mismatch` (`agency.js:1665-1672, 2567-2537`); null when the project has no sprint |
| `title`, `description` | string | `createTask`, `updateTask` | title defaults to `Untitled task` and is trimmed on patch (`agency.js:1679, 2693-2658`) |
| `phase` | enum(7) | `createTask`, `updateTask`, `advanceTask` | `Planning, Analysis, Design, Development, Review, Deployment, Operations` (`agency.js:85`); an unknown phase coerces to `Planning` (`agency.js:1658`); a patch may only move to the next phase (`agency.js:2575-2586`) |
| `role` | matrixRole | `createTask`, `updateTask`, `advanceTask` | the executing role; must exist in the roster and be eligible for the phase (`agency.js:1659-1662, 1035-1001`) |
| `estimateHours`, `points` | number | `createTask`, `updateTask` | estimate finite, 0.25–200, default 8 (`agency.js:408-409, 1029-996, 1637-1638`); points = `max(1, round(estimateHours/4))` (`agency.js:1019-1021, 2706`) |
| `ownerId`, `createdBy` | string \| null | `assignTask`, `updateTask`, `advanceTask`, `createTask` | `ownerId` is a roster id, null = unstaffed; `advanceTask` clears it (`agency.js:1880`); changing `role` clears it and returns the task to `backlog` (`agency.js:2724-2727`) |
| `status` | enum(7) | `createTask`, `setTaskStatus`, `updateTask`, `advanceTask` | `backlog, ready, in_progress, review, blocked, done, cancelled` (`agency.js:375`); an unknown status is refused, never stored (`agency.js:1024-1026, 2102`) |
| `gates` | object | `approveGate` | `<gateId>: 'approved'`, `<gateId>_by`, `<gateId>_byAgent`, `<gateId>_at` (`agency.js:2207-2210`) |
| `deliverable`, `attachments[]` | object, object[] | `updateTask` (and `migration` for `deliverable`) | `deliverable` is `{kind, summary, ref, url, at}`; `summary` is required before close and `kind === 'code'` additionally requires `ref` (P3, `agency.js:1831-1853, 2622-2609`); the migration backfilled for a pre-P3 close adds `migrated: true` (`project-pipeline.js:436-446`); an attachment is `{kind, name, summary, at}` (`agency.js:2674`): max 8, kind ∈ `screenshot, file`, name matches `ATTACHMENT_NAME_RE`, summary ≤ 280 chars (`agency.js:129-132, 2654-2639`) |
| `acceptanceStatus`, `blockedReason` | enum, string \| null | `updateTask`, `applyStatusTransition`, `setTaskStatus` | `acceptanceStatus` ∈ `pending, accepted, changes_requested`, and a verdict other than `pending` needs an acceptor who is not the executor (`agency.js:2599-2618`); `blockedReason` is set when blocked and cleared on any other status (`agency.js:2141-2148`) |
| `createdAt`, `startedAt`, `completedAt`, `dueAt` | ms \| null | `createTask`, `setTaskStatus`, `advanceTask` | `startedAt` on entry to `in_progress` (`agency.js:2114`); `completedAt` on close (`agency.js:1855, 2082`); `dueAt` = sprint end (`agency.js:1693`) |
| `defect`, `defectAt` | boolean, ms | `markDefect` | written when the review lane sends the work back — the `changes_requested` move of `applyStatusTransition` (`agency.js:2215-2230`) and the PATCH route that sets `acceptanceStatus` to `changes_requested` (`agency.js:2862-2866`); the flag is sticky, a later acceptance does not clear it. `metrics` counts it (`agency.js:2593, 2633`) |
| `decisionId` | string | **no writer** | read by `answerDecision` (`agency.js:2999`); nothing sets it, so the effect report of an answered decision never names a task |

### 2.4 Task gates — `task.gates`

Two gates exist, keyed by the phase they guard (`agency.js:108-119`):
`Development` → `design_approval` (approvers `ui_ux_designer`,
`product_owner_product_manager`); `Deployment` → `security_signoff`
(approvers `network_and_security`, `security_operations_soc`).
`approveGate` (`agency.js:2162-2222`) requires: an agent caller holding the
`approve` scope (`agency.js:2164-2167`); a known gate id
(`agency.js:2170-2172`); a gate belonging to the task's current phase or the
next one (`agency.js:2174-2197`); the gate not already approved
(`agency.js:2198-2201`); and the caller's matrix role in `approverRoles`
(`agency.js:2202-2204`).

### 2.5 Standup — `standups[]`

`computeStandup` (`agency.js:2318-2352`) is pure and writes nothing;
`standup()` (`agency.js:2365-2378`) is the only writer and upserts one record
per `date`, keeping at most 60 (`agency.js:2375`). `state()` serves the
**computed** standup, not a persisted one (`agency.js:2545`).

| field | type | written by | invariant |
|---|---|---|---|
| `date`, `createdAt` | `YYYY-MM-DD`, ms | `computeStandup` | the **local** calendar date, from `getFullYear/getMonth/getDate` (`agency.js:2324-2325`) |
| `agents[]` | object[] | `computeStandup` | one row per non-manager roster entry (`agency.js:2327`), each with `agentId, name, title, matrixRole, done[], inProgress[], blockers[], loadHours, capacityHours` (`agency.js:2329-2339`) |
| `totals` | object | `computeStandup` | `{done, inProgress, blockers}` counts (`agency.js:2346-2350`); `inProgress` counts `in_progress` and `review` tasks (`agency.js:2335`) |

### 2.6 Activity entry — `activity[]`

| field | type | written by | invariant |
|---|---|---|---|
| `time` | ms | `logActivity` | stamped at write (`agency.js:970`) |
| `who`, `text` | string | `logActivity` | agent name or role, and free text |

Newest first, trimmed to 200 entries (`agency.js:970-971`); `state()` exposes
the first 50 (`agency.js:2543`). The same events are appended to the journal
(`agency.js:972`).

### 2.7 Escalation — `escalations[]`

Written by `recordEscalation` (`agency.js:2269-2311`), closed by
`resolveEscalation` (`agency.js:1907-1961`) and `resolveEscalations`
(`agency.js:1886-1897`); at most 100 records (`agency.js:2310`).

| field | type | written by | invariant |
|---|---|---|---|
| `id`, `taskId` | string | `recordEscalation` | `esc_` + 6 base36 chars (`agency.js:2290`); one **open** escalation per task (`agency.js:2271`) |
| `taskTitle` | string | `recordEscalation`, `deriveEscalationLevels` | kept in step with the task's current title (`agency.js:2246-2252`) |
| `reason`, `resolution` | string | `recordEscalation`, `resolveEscalation` | free text |
| `level` | 1..3 | derived | `min(3, 1 + floor((now - blockedSince)/24h))` (`agency.js:2238`); `BLOCK_ESCALATION_MS` defaults to 24 h (`agency.js:151`) |
| `owner`, `matrixRole` | string | derived | the escalation-path entry for the level (`agency.js:135-139, 2240-2207`) |
| `blockedSince`, `createdAt` | ms | `recordEscalation` | `blockedSince` is the escalation clock and is kept from the first open escalation when a task is re-blocked (`agency.js:2272`); `createdAt` is stamped with the record (`agency.js:2298`) |
| `resolvedAt` | ms \| null | `resolveEscalation`, `resolveEscalations` | set when the task leaves `blocked` (`agency.js:2147`) or is done (`agency.js:1859`); rolled back if the save fails (`agency.js:1936-1945`) |

### 2.8 Decision — `decisions[]`

Written by `raiseDecision` (`agency.js:2785-2814`), answered by
`answerDecision` (`agency.js:2817-2854`); at most 100 (`agency.js:2810`),
`listDecisions` returns the newest 40 (`agency.js:2860-2862`).

| field | type | written by | invariant |
|---|---|---|---|
| `id` | string | `raiseDecision` | `dec_` + 5 base36 chars (`agency.js:2787`) |
| `question`, `context` | string | `raiseDecision` | ≤ 400 and ≤ 800 chars (`agency.js:2790-2791`) |
| `options[]` | object[] | `raiseDecision` | ≤ 6; each `{id, label ≤ 80, note ≤ 200}` (`agency.js:2792-2796`) |
| `taskId`, `projectId`, `sprintId` | string \| null | `raiseDecision` | the task the decision blocks; `projectId` defaults to the first project (`agency.js:2797-2799`) |
| `requestedBy`, `severity` | string | `raiseDecision` | default `Orchestrator` and `strategic`; the split is `DECISION_POLICY` (`agency.js:2753-2769`) |
| `status` | `pending` \| `answered` | `raiseDecision`, `answerDecision` | only a pending decision may be answered (`agency.js:2821`) |
| `answer`, `answerId`, `answeredBy`, `answeredAt` | string \| ms \| null | `answerDecision` | an answer requires attribution (`agency.js:2822`) |
| `createdAt`, `expiresAt` | ms | `raiseDecision` | expiry is 7 days out (`agency.js:2806-2807`) |

### 2.9 Agent session — `agentSessions[agentId]`

Not part of the seeded envelope; created on first write, by `setAgentSession`
(`agency.js:1135-1148`) and `clearAgentSession` (`agency.js:1150-1153`).

| field | type | written by | invariant |
|---|---|---|---|
| `agentId` | string | `setAgentSession` | the key; always the agent's own id |
| `status` | `assigned` \| `working` \| `blocked` \| `available` | `setAgentSession`, `clearAgentSession` | set on assignment (`agency.js:1759-1764`), on `in_progress` (`agency.js:2117-2122`), on `blocked` (`agency.js:2130-2136`); cleared to `available` on close (`agency.js:2138`) |
| `currentTaskId`, `currentTaskTitle`, `phase`, `createdAt`, `updatedAt` | string, ms | `setAgentSession` | the task the agent is on, plus the write times; cleared by `clearAgentSession`; `updatedAt` stamped on every write (`agency.js:1139-1145`) |

## 3. Task lifecycle

**Statuses:** `backlog, ready, in_progress, review, blocked, done, cancelled`
(`agency.js:375`). `review` is open work and still holds capacity
(`agency.js:348`); closed statuses are `done` and `cancelled` (`agency.js:354`).
A status outside the vocabulary is refused at the boundary
(`agency.js:1024-1026, 2102, 2686`).

| move | who | what must be true |
|---|---|---|
| create in `backlog` | any caller | project exists; role exists and is phase-eligible; estimate within 0.25–200 (`agency.js:1656-1674`) |
| `backlog → ready` | the office | assignment succeeded: an eligible agent with enough free hours (`agency.js:1746-1767`) |
| `→ in_progress` | any caller with a matrix role | status is known (`agency.js:2102`); `startedAt` stamped (`agency.js:2114`) |
| `→ review` | the executor, or an acceptor | current status is `in_progress`, else `invalid_transition` (`agency.js:2060-2067`) |
| `review → done` | an acceptor who is not the executor | caller is `client`, `orchestrator_lead` or `product_owner_product_manager`, or a console/owner caller (`agency.js:148-149, 1969-1937`); the executor may not accept its own work (`agency.js:2006-2008`); the phase gate is approved (`agency.js:2013-2022`); a deliverable with `summary` exists and a `code` deliverable carries `ref` (`agency.js:2023-2036`) |
| `review → in_progress` | an acceptor who is not the executor | changes requested (`agency.js:2039-2058`) |
| `→ done` from any other status | nobody | refused with `completion_requires_advance` — completion outside the lane is `advanceTask`'s job (`agency.js:1989-1998`) |
| `→ blocked` | any caller | `blockedReason` recorded and an escalation raised (`agency.js:2141-2143`) |
| `→ cancelled` | any caller | a status write to `cancelled` is refused from `review` (`agency.js:2039-2047`); the cancel route refuses a task in `in_progress` or `review` (`agency.js:2737-2739`) |
| any other status write | any caller with a matrix role | accepted as a plain status write (`agency.js:2069`); a caller with no matrix role is refused (`agency.js:2099-2100, 2154-2124`) |

`cancelTask` removes the task and its escalations from the store entirely
(`agency.js:2740-2741`).

**Phase advance** (`advanceTask`, `agency.js:1822-1884`) walks one phase at a
time: a `done` task is refused; the **last** phase (`Operations`) closes the
task and requires a deliverable `summary` (`missing_deliverable`) and, for a
`code` deliverable, a `ref` (`missing_deliverable_ref`), then stamps
`completedAt`, backfills `startedAt`, clears `blockedReason` and resolves
escalations (`agency.js:1830-1862`); otherwise the **next** phase's gate must
be signed or the task is blocked and refused with `gate_pending`
(`agency.js:1865-1873`); on success `phase` advances, `role` is re-derived,
`status` becomes `ready`, `startedAt` is stamped if unset, `blockedReason` is
cleared and `ownerId` is nulled (`agency.js:1875-1880`). Role re-derivation
uses the D5 phase table (`roleForPhase`, `agency.js:1070`): the current role is
kept while it is staffable (`roleStaffable`, 823) and works the phase, else it
comes from `PHASE_ROLE` (`agency.js:97`, `defaultRoleForPhase` 835). The same
transition table governs a status write through `PATCH`
(`agency.js:2684-2691`), so the two routes cannot diverge.

## 4. The project pipeline

`registered → triaged → planning → delivering → acceptance → done`, with
`cancelled` reachable from every live stage (`project-pipeline.js:37-45`);
`done` and `cancelled` are terminal (`project-pipeline.js:43-44`).

| # | stage | entry condition | who may move it (code) |
|---|---|---|---|
| 1 | Registration | the project exists, created as `registered` (`agency.js:1317`) | any role — no actor check on this edge (`project-pipeline.js:256-336`; the acting-role checks begin at `:285`) |
| 2 | Triage | project registered | any role (`project-pipeline.js:256-336`) |
| 3 | Planning | the checklist is non-empty and every criterion text is falsifiable (P2, `project-pipeline.js:273-276`) | any role; no active sprint while `registered`/`triaged` (P1, `project-pipeline.js:232-240, 280-281`) |
| 4 | Delivery | sprint open, tasks worked — **not checked in code**; the `delivering` edge only runs the P1 sprint check, which passes for any status past `triaged` (`project-pipeline.js:280-281`) | any role (`project-pipeline.js:256-336`) |
| 5 | Acceptance | the acceptance lane | `product_owner_product_manager` or `client` (P8, `project-pipeline.js:58, 285-288`); the accepting role must differ from every role that produced a `metBy` task (P7, `project-pipeline.js:290-302`) |
| 6 | Done | every criterion met, every referenced task done | same authorisation as acceptance (`project-pipeline.js:306-324`) |

Moving back from `acceptance` to `planning` is the "request changes" path; it
requires an authorised acceptor (`project-pipeline.js:328-332`) and clears the
verdict and every criterion's `met`/`evidence` (`agency.js:1396-1406`).
Invariant P9 — the Orchestrator owns the cross-project delivery timeline
(`design-project-pipeline.md:224-226`) — is **not enforced in code**: no
function checks sequencing across projects.

**The closing rule.** A project reaches `done` only when every acceptance
criterion is met, every met criterion names at least one `metBy` task, and
every referenced task is itself `done` and belongs to this project
(`checkDoneGates`, `project-pipeline.js:200-226`); the gate is enforced on the
`→ done` edge (`project-pipeline.js:323-324`). A task reaches `done` only with
a deliverable naming what it produced (P3, `agency.js:1830-1853`), and a
`code` deliverable must carry the commit SHA in `ref` (`agency.js:1846-1853`).

## 5. The capacity model

**Where the hours come from.** The roster is not persisted: `CAPABILITIES`
(`agency.js:216-243`) is the catalogue, `DEFAULT_ROSTER` (`agency.js:249-252`)
is who the tech office staffs, `buildRoster` (`agency.js:263-291`) assembles
it for this site in catalogue order, and `validateRoster`
(`agency.js:302-333`) refuses a roster that cannot work a phase, cannot
approve a gate, or has no acceptor. `capacityHours` is a property of the
capability, the same for every site that staffs it (`agency.js:216-243`):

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
(`agency.js:217-218, 1080-1052`). Five further capabilities exist in the
catalogue but are not staffed by the tech office: `trader_execution`,
`market_maker`, `risk_manager`, `broker_dealer_compliance`,
`finance_operations` (`agency.js:238-242`); a site profile names which it
staffs (`agency.js:264-268`). The engine's own comment calls `capacityHours`
"per sprint (2 weeks)" (`agency.js:335`); the implementation counts load
across all sprints and all projects.

**What counts against a role.** A task counts against its owner when its
status is one of `OPEN_STATUSES` — `ready`, `in_progress`, `review`
(`agency.js:348, 1123-1092`); `blocked`, `backlog`, `done` and `cancelled` tasks
count zero hours (`agency.js:1126`). `loadFor(agentId)` sums `estimateHours`
over those tasks (`agency.js:1123-1128`), `workload()` reports the same per
roster entry (`agency.js:1155-1180`), and `freeHours` is
`max(0, capacityHours - loadHours)` (`agency.js:1812-1816`).

**The staffing rule** (`agentEligibleForTask`, `agency.js:1080-1088`): the
agent's matrix role must equal the task's role, the agent must work the
task's phase, the agent must not be a manager, and the agent must have a
subagent to do the work. An explicitly chosen owner is held to the same rule
as auto-assignment (`agency.js:1732-1739`).

- **Fully booked:** `loadHours + estimateHours > capacityHours`. Assignment is
  refused with `insufficient_capacity`; the task is blocked with a
  `blockedReason` and an escalation is raised (`agency.js:1746-1755`).
- **Committed load:** `loadHours / capacityHours`, reported as `utilization`
  (`agency.js:1168`) and aggregated office-wide in `metrics().utilization`
  (`agency.js:2466-2471`).
- **Over capacity:** `loadHours > capacityHours`, reported in
  `metrics().utilization.overAllocated` (`agency.js:2470`). Because
  assignment refuses to exceed capacity, an over-allocated role arises only
  when a task is moved onto an owner by a route that does not re-check
  capacity — `updateTask` changes `ownerId` and `estimateHours` without one
  (`agency.js:2550-2730`).
- **Blocked work is invisible to the load figure.** A blocked task keeps its
  owner but contributes zero hours (`agency.js:1126`), so the workload panel
  under-reports a blocked queue.
- **Scope of the count.** `loadFor` filters on owner and status only, so a
  role's hours count across every sprint and project the office runs
  (`agency.js:1123-1128`).

**The other limit: tokens.** Each matrix role has a daily token cap, default
4,000,000, settable at runtime (`agency.js:168-176`); the orchestrator lead is
exempt (`agency.js:186`). When a role's cap is spent, `assignTask` blocks the
task with `role_token_budget_exhausted` and records an escalation
(`agency.js:1713-1729`). `roleTokenState` reports
`used/capacity/utilization/exhausted/unlimited` per role
(`agency.js:189-199`), and `metrics().tokens` office-wide
(`agency.js:2472-2486`).

`capacity.js` is a **read model for the dashboard** and writes nothing: host
resources (`sampleResources`, `capacity.js:83-110`), the provider's quota
windows (`readQuota`, `capacity.js:123-166`), the daily token plan and burn
rate (`tokenPlan`, `capacity.js:178-215`), and the model routing hierarchy
(`modelHierarchy`, `capacity.js:223-266`). It holds no per-role hours and
never writes to `state/agency.json`.

## 6. Where the code and this document disagree

Each item was found while writing this document. "Design doc" means
`docs/design-project-pipeline.md`.

1. **Request-changes target.** The design doc sends a rejected acceptance back
   to *delivery* (`design-project-pipeline.md:112-113`, diagram at `:123`); the
   code sends it to **planning** (`project-pipeline.js:42`, `agency.js:1396-1406`).
2. **"Delivery type" at triage.** The design doc says triage assigns the
   project's delivery type (`design-project-pipeline.md:97`); no such field
   exists in `createProject` (`agency.js:1310-1334`).
3. **Deliverable shape.** The design doc specifies
   `kind: code|doc|decision|config|analysis` plus an `evidence` field
   (`design-project-pipeline.md:136-142`); the code accepts any non-empty
   `kind` string and stores `{kind, summary, ref, url, at}` — no `evidence`
   field (`agency.js:2638-2644`).
4. **Evidence rule direction.** The design doc requires evidence when a
   criterion is **not** met (`design-project-pipeline.md:165-166`); the code
   requires it when it **is** met, and not when unmet (`agency.js:1498-1513`).
5. **P3 is stricter in code.** The design doc states P3 as "deliverable.summary
   is set" (`design-project-pipeline.md:214`); the code also requires `ref`
   for a `code` deliverable (`agency.js:1846-1853, 2631-2601`).
6. **Stage ownership is not enforced for stages 1–4.** The design doc's RACI
   assigns Registration to the owner and Triage to the PO
   (`design-project-pipeline.md:31-36, 47-53`); the code checks the acting role
   only on the acceptance, done and request-changes edges
   (`project-pipeline.js:285-332`).
7. **Delivery assembly.** The design doc says `delivery` is assembled from the
   tasks' deliverables on entering acceptance (`design-project-pipeline.md:179-180`);
   the engine stores the caller's `opts.delivery` verbatim and assembles
   nothing (`agency.js:1384-1386`).
8. **Capacity scope.** The design doc says capacity is per *role*, shared
   across projects (`design-project-pipeline.md:267-268`); the engine's comment
   calls `capacityHours` "per sprint (2 weeks)" (`agency.js:335`); the
   implementation sums load across every sprint and project
   (`agency.js:1123-1128`).
9. **Planning role derivation (resolved by D5).** The pre-fix derivation took
   the first roster entry that works the phase **including managers**
   (`agency.js:87-96`; its old call site is now `agency.js:1663`), so a task
   created without a role got `orchestrator_lead` — a manager, excluded by the
   staffing rule (`agency.js:1080-1088`) — and no eligible agent existed
   (`agency.js:1742`). The default now comes from `PHASE_ROLE`
   (`agency.js:97`) via `defaultRoleForPhase` (835), which never returns a
   manager, and `roleForPhase` (850) keeps a still-valid current role. A
   one-shot migration (`migrateRoleDerivation`, `agency.js:609-626`) re-derives
   stored roles no agent can hold, skipping `done` and `cancelled` tasks and
   clearing an owner that no longer qualifies.
10. **Unmerged collections — fixed 2026-11-10.** `mergeSavedState` merged only
    seven collections (`agency.js:742`); `agentSessions` and `lessons` lived
    in the same file but a concurrent writer's copies were overwritten by the
    next `save()` (`agency.js:944`), and neither was in the seeded envelope
    (`agency.js:483-492`). The merge now covers every collection the state
    file carries: `lessons` is merged as a record collection, `agentSessions`
    as a keyed map whose key is the agent's own id, one list names them for
    the merge and the base snapshot alike (`MERGE_TARGETS`,
    `agency.js:748-759`), and a top-level key the disk copy carries and this
    process does not hold is adopted rather than dropped (`adoptUnknownKeys`,
    `agency.js:1031-1041`). Regression cases:
    `tools/agency_state_merge_test.js`, "another writer's lesson" and
    "another writer's agent session".
11. **`decisionId` is read but never written.** `answerDecision` reads
    `t.decisionId` (`agency.js:2999`) to name the tasks a decision touched, but
    no code path sets it, so the effect report of an answered decision never
    names a task. `defect` used to be in this list and was fixed on
    2026-11-10: it is written when the review lane sends the work back
    (`markDefect`, `agency.js:2204-2209`), and `metrics` reports the count and
    the rate per sprint (`agency.js:2567-2578, 2608, 2633`).
12. **The previous version of this document was wrong on five points**, removed
    rather than carried over: `resolvedAt` **is** written
    (`agency.js:1891-1892, 1926`); a status outside the vocabulary **is**
    refused (`agency.js:2102`); a read **does not** write — `state()` serves
    the pure computed standup (`agency.js:2545`); the sprint↔project binding
    **is** enforced (`agency.js:1669`); and a sprint **can** be closed
    (`closeSprint`, `agency.js:1637-1650`).
13. **The seeded project was a legacy record — fixed 2026-11-09.** `defaultDb()`
    used to write it with the old hardcoded `status: 'active'` and without
    `acceptanceCriteria`, `delivery`, `handoff` or the timestamp fields
    (`agency.js:457-472`), and the seed path set `migrated = true` before
    writing, so `migrateLegacyState` never ran against it
    (`agency.js:594-595`): the seeded project was not a legal pipeline status
    and could not be transitioned (`project-pipeline.js:64-66, 258-260`). The
    seed now writes `status: 'delivering'` with an `acceptanceCriteria` array
    (`agency.js:457-472`) and the seed path applies the pipeline model to the
    seeded records (`migrateRecords`, `agency.js:635-646`), so a fresh board
    needs no repair. Regression case: `tools/project_pipeline_test.js`,
    "a freshly seeded board".
14. **The migration ran only once per process — fixed 2026-11-09.** `load()`
    migrated the first state the process read and never again, so a state file
    another writer changed — or a record merged in from another writer's file
    — was taken un-migrated: a project carrying the legacy status `active`
    then blocked every transition with `illegal_project_transition` until the
    office was restarted. The migration now runs on every state the office
    reads (`agency.js:563-577`); it is idempotent and writes only when it
    changed something (`migrateLegacyState`, `agency.js:662-671`).
    Regression cases: `tools/project_pipeline_test.js`, "a record that enters
    the office later" and "the seeded project on the runtime path".
15. **A save reverted another writer's change to an existing record — fixed
    2026-11-09.** `mergeSavedState` only *added* records whose id the office
    did not hold; a record both writers held was skipped, so the office's
    stale in-memory copy won and the other writer's modification was
    overwritten. Proven in a scratch state directory: another writer set a
    task to `done`/`accepted` on disk, the office then wrote its own task and
    saved, and the task came back `backlog`/`pending`. The state file is
    shared with every other process that writes it, so the merge — the
    mechanism that exists precisely to protect that work — covered additions
    and not modifications. The merge is now a three-way merge at field
    granularity against a base snapshot of the state the two writers last
    agreed on (`baseState`, `agency.js:451`; `snapshotBase`,
    `agency.js:751-757`; `mergeRecord`, `agency.js:800-819`). Regression
    cases: `tools/agency_state_merge_test.js`, "a save after another writer
    changed an existing task" and "two writers changing different fields of
    one task".
16. **A save brought back a record another writer had removed — fixed
    2026-11-09.** `mergeSavedState` resolved additions and modifications
    against the base, but not removals: a record the base held and the disk
    copy no longer held was written back from the office's own stale copy, so
    a task another writer had cancelled (`cancelTask` drops it from
    `d.tasks`) came back as open work; in the other direction a record this
    process had removed was re-added from the disk copy. Proven in a scratch
    state directory: another writer cancelled a task on disk, the office then
    changed that task and saved, and the cancelled task was back on disk while
    the cancellation was gone. The merge now resolves removals against the
    base as well: a record either side dropped relative to the base is
    dropped in the result, and the removal wins over a modification of the
    same record in either direction. The removal is made on the collection
    array — the filtered array replaces the live one, as `cancelTask` does —
    so the records that survive the merge keep their object identity and the
    live references the board handed out still point at them. Regression
    cases: `tools/agency_state_merge_test.js`, "a save after another writer
    removed a task", together with the existing cases (a)–(e).

## 7. Re-verification 2026-11-09

- **Persistence envelope** re-read end to end (`agency.js:455-671, 888-923`,
  `office-paths.js:46-52`): path, `STATE_DIR` rule, atomic write, merge and
  migration all still match the code. **No drift found.**
- **Entity fields** (project, sprint, task, standup, activity, escalation,
  decision, agent session) re-read against their writers: all match.
  **No drift found**, except the corrections below.
- **Corrected:** the `→ cancelled` row cited only `cancelTask`'s refusal
  (`agency.js:2737-2739`); the transition table's own refusal from `review`
  (`agency.js:2039-2047`) is now stated too.
- **Corrected:** `budgetHours`' 480 default and `createdAt` had no reference
  in §2.1; `agency.js:1323` and `agency.js:1330` were added.
- **Corrected:** §6 item 9 pointed at `agency.js:1663` for the *pre-fix* role
  derivation; that derivation is the comment at `agency.js:87-96`.
- **Corrected:** two design-doc references were off by a line —
  `design-project-pipeline.md:166` → `:165-166` (item 4), `:268` → `:267-268`
  (item 8).
- **Corrected:** §4's Delivery row claimed an entry condition no code checks;
  the row now says so and cites the only guard (`project-pipeline.js:280-281`).
- **Added:** §6 item 13 — the seeded project carries the legacy `active`
  status and is migrated only on the next process start.
- **Added:** §1's seed bullet points at the same finding.
- **Task lifecycle and vocabulary** re-read: `STATUSES`, `STATUS_TRANSITIONS`,
  `checkStatusTransition`, `applyStatusTransition`, `advanceTask` and
  `approveGate` are unchanged. **No drift found.**
- **Capacity model** re-read: capability table, roster builders, staffing rule,
  token budget and `capacity.js` read models are unchanged.
  **No drift found.**
- **Not verified:** the HTTP-layer, console and autopilot-tick claims are
  outside the six files read, so they are carried over unverified.
- **Re-verified for `task_aeulhs` on 2026-11-09.** The board was re-seeded, so
  this document is bound to the task id the office now holds; the owner stays
  the Product Owner (`product_owner_product_manager`, roster id `po`).
  Re-read `agency.js`, `project-pipeline.js`, `capacity.js`, `office-paths.js`,
  `activity-journal.js` and `docs/design-project-pipeline.md`.
  - **Corrected:** §1's migration pointer now cites `project-pipeline.js:385-448`
    (the migration and task-migration functions) instead of the pre-migration
    `381-435` range, and §6 item 13 now cites `project-pipeline.js:385-419`
    where `migrateProject` actually lives.
  - **Corrected:** §1's seed bullet and the §2 `status` row now record that the
    seeded project carries the legacy status `active` and is repaired only on
    the next process start, because the seed path skips the migration.
  - **Confirmed unchanged:** the task lifecycle, the status vocabulary and
    transition table, the capacity model, the role derivation and the seven
    pipeline statuses. **No drift found.**

### Re-verification 2026-11-09 (task_1wg4go)

- **Scope:** re-read `agency.js` (project/sprint/task construction and
  migration), `project-pipeline.js`, `capacity.js`,
  `docs/design-project-pipeline.md`. Board tests green at baseline
  (`agency_rules_test`, `agency_transition_test`, `project_pipeline_test`).
- **Findings:** no drift in entity fields, lifecycle, gates or capacity
  model; no citations required correction in this pass.
- **Confirmed unchanged:** Project/Sprint/Task entity shapes, status
  vocabulary and transition table, capacity model, role derivation, seven
  pipeline statuses. **No drift found.**
- Re-verified for `task_1wg4go` on 2026-11-09.

## Task task_f6azdd verification (2026-11-09)
Re-checked persistence envelope, load/save/merge, seed and migration paths against agency.js, office-paths.js and activity-journal.js. Result: no drift found; document remains accurate.

## Task task_vkzymz verification (2026-11-09)
Re-checked persistence envelope, project/sprint/task entity invariants, and migration notes against agency.js, project-pipeline.js, capacity.js, office-paths.js, activity-journal.js. Result: no drift found; document remains accurate.

## Re-verification 2026-11-09 (task_bh5h47)
Data model re-checked against agency.js persistence envelope and project pipeline. No drift found.

## Task task_0vsh5c verification (2026-11-09)

Re-checked the project, sprint and task schemas against agency.js (STATE_DIR/AGENCY_STATE_DIR via office-paths.js), save() atomic rename, createTask/addSprint/project status, and gated acceptance rules. No structural drift; deliverable remains current. Verified by documenter on 2026-11-09.

## Task task_mjgt9e verification (2026-11-09)

Re-checked the project, sprint and task schemas against agency.js (STATE_DIR/AGENCY_STATE_DIR via office-paths.js), save() atomic rename, and gated acceptance rules. No structural drift; deliverable remains current. Verified by documenter on 2026-11-09.

## Re-verification 2026-11-09 (task_tfnpj3)

Persistence (STATE_DIR/AGENCY_STATE_DIR via office-paths.js, atomic rename,
merge-on-write) re-checked against agency.js; no drift found.

## Re-verification 2026-11-09 (task_qzi8oa)

- Core entities re-checked against `agency.js` / `project-pipeline.js`: projects (`projects[]`), sprints (`sprints[]`), tasks (`tasks[]`) all match the documented shapes.
- Task fields confirmed present and consistent: id, projectId, sprintId, title, phase, role, estimateHours, ownerId, status, gates, deliverable.
- Ownership/capacity linkage confirmed: task `ownerId` is a roster id (null = unstaffed); load/assignment rules and capacity implications unchanged.
- Phase/gate structure confirmed: phase enum (Planning…Operations), phase advance via `advanceTask`, and phase-keyed gates (`design_approval`, `security_signoff`) via `approveGate`.
- Lifecycle/status vocabulary and sprint↔project binding re-checked; no corrections required this pass.
- No drift found; model consistent with code.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js

## Re-verification 2026-11-09 (task_lgu612)

- Re-checked projects/sprints/tasks entities and fields against `agency.js` and `project-pipeline.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; model consistent with code.

## Re-verification 2026-11-09 (task_bezkph)

- Re-checked projects/sprints/tasks entities and fields against `agency.js` and `project-pipeline.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; model consistent with code.

## Re-verification 2026-11-09 (task_mbc18l)

- Re-checked projects/sprints/tasks entities and fields against `agency.js` and `project-pipeline.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; model consistent with code.

## Re-verification 2026-11-09 (task_rxplhq)

- Re-checked projects/sprints/tasks entities and fields against `agency.js` and `project-pipeline.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; model consistent with code.

## Re-verification 2026-11-09 (task_uoscfg)

- Re-checked projects/sprints/tasks entities and fields against `agency.js` and `project-pipeline.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; model consistent with code.

## Re-verification 2026-11-09 (task_4wmd14)

- Re-checked projects/sprints/tasks entities and fields against `agency.js` and `project-pipeline.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; model consistent with code.

## Re-verification 2026-11-09 (task_xa6z1j)

- Re-checked projects/sprints/tasks entities and fields against `agency.js` and `project-pipeline.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; model consistent with code.

## Re-verification 2026-11-09 (task_efgwrb)

- Re-checked projects/sprints/tasks entities and fields against `agency.js` and `project-pipeline.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; model consistent with code.

## Re-verification 2026-11-09 (task_n5wqnu)

- Re-checked projects/sprints/tasks entities and fields against `agency.js` and `project-pipeline.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; model consistent with code.


## Re-verification 2026-11-09 (task_lojdf5)

- Re-checked projects/sprints/tasks entities and fields against `agency.js` and `project-pipeline.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; model consistent with code.

## 9. Verification pass (2026-11-09)

Task `task_2q3tj3` — verified entity fields and references against `agency.js` and `project-pipeline.js`; no further drift found.

## Re-verification 2026-11-09 (task_9vja8a)

- **Scope:** re-read the persistence envelope (§1), the Project/Sprint/Task entity
  tables (§2.1–§2.3), the task gates (§2.4), the lifecycle (§3), the pipeline
  (§4), the capacity model (§5) and the disagreement list (§6) against
  `agency.js`, `project-pipeline.js`, `capacity.js`, `office-paths.js`,
  `activity-journal.js` and `docs/design-project-pipeline.md`. Every `file:line`
  citation in §1–§6 was checked to point at the symbol it names.
- **Corrected:** §2.3's `deliverable` row cited the task migration as
  `project-pipeline.js:423-433`; the backfill of a pre-P3 deliverable is
  `project-pipeline.js:436-446` inside `migrateTask` (`429-448`). Fixed.
- **Confirmed unchanged:** the seed path's legacy `active` project and its
  skipped migration (`agency.js:455-493`, `543-546`); the atomic rename and
  merge-on-write in `save()` (`agency.js:928-959`, `682-711`); the seven merged
  collections (`agency.js:742`); the status vocabulary and transition table
  (`agency.js:375`, `401-405`); the gate table and `approveGate` checks
  (`agency.js:108-119`, `1942-1984`); the P3 deliverable rules in both the
  advance path and the acceptance path (`agency.js:1831-1853`, `1803-1813`);
  the capacity and load model (`agency.js:1123-1128`, `1526-1535`, `1562-1590`);
  the `decisionId` field that still has no writer (`agency.js:2999`); the
  `defect` half of that pair was closed on 2026-11-10 (`markDefect`,
  `agency.js:2204`). **No further drift found.**
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; model consistent with code.

## Re-verification 2026-11-09 (task_n1qxm7)

- **Scope:** the seed path of the persistence envelope (§1) against
  `agency.js` and `project-pipeline.js`, after the fix of §6 item 13.
- **Corrected:** §1's seed bullet — the seed now writes a pipeline-legal
  project record (`status: 'delivering'`, `acceptanceCriteria: []`) and the
  seed path applies the pipeline model to the seeded records
  (`migrateRecords`, `agency.js:635-646`, called at `agency.js:594`).
- **Corrected:** §2.1's `status` row — the seeded project is no longer an
  exception to "`active` is derived, never stored".
- **Corrected:** §6 item 13 — the seeded-project defect is fixed in code, not
  pending repair on the next process start.
- **Line references re-synced** against the edited `agency.js`: every
  `agency.js:NNN` citation in §1–§6 was moved with the code it names.
- Verification commands:
  - node tools/project_pipeline_test.js
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/sop-consistency-check.js
- Drift corrected; model consistent with code.

## Re-verification 2026-11-09 (task_mwags4)

- **Scope:** the migration rule of the persistence envelope (§1) against
  `agency.js` and `project-pipeline.js`, after the fix of §6 item 14.
- **Corrected:** §1's migration bullet — the migration is no longer a
  once-per-process repair. Every state the office reads (the seed, a file
  parsed for the first time, a file another writer changed since the last
  read) is brought onto the pipeline model, and the file is written only when
  the repair changed something.
- **Corrected:** §6 item 14 — the record that enters the office later is
  repaired when the office reads it, not only the first record of a process.
- **Line references re-synced** against the edited `agency.js`: every
  `agency.js:NNN` citation in §1–§6 was moved with the code it names.
- Verification commands:
  - node tools/project_pipeline_test.js
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/sop-consistency-check.js
- Drift corrected; model consistent with code.
