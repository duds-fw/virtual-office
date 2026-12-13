# Project & Sprint Data Model — *Define project & sprint data model*

Source of truth: `agency.js` (`createProject`, `createSprint`, `createTask`, `migrateProject`, `migrateTask`, `load`/`save`) and `project-pipeline.js`. Persisted in `state/agency.json`; `active` is never stored.

## Project (`projects[]`)

Created by `createProject` (`agency.js:1562`); defaults `name="Untitled project"`, `client="internal"`, `budgetHours=480`, `status="registered"`, `acceptanceCriteria=[]`, `delivery=null`, `dueAt=null`, `handoff=null`. ID: `proj_` + 6 base36 (`agency.js:1565`).

Key fields: `id`, `name`, `goal`, `client`, `status`, `acceptanceCriteria[]`, `delivery` (object|null), `budgetHours`, `dueAt`, `triagedAt`, `acceptedAt`, `closedAt`, `acceptedBy` (matrixRole|null), `ratified` (boolean), `createdAt`, `handoff` (object|null), `cancelReason` (string|null, only when cancelled, set by the cancel route `server.js:4401`), `legacyStatus` (string, only if migrated).

`status` enum: `registered | triaged | planning | delivering | acceptance | done | cancelled` (`project-pipeline.js:18`). `active` is derived (`planning|delivering`), never stored (`project-pipeline.js:29`).

`acceptanceCriteria[]`: `{id, text, met, metBy[], evidence, verifiedAt (ms, absent until verified), verifiedBy[], verifiedRole}`. Normalized with verdict fields reset; caller-supplied `met` ignored (`project-pipeline.js:165`, `agency.js:1794`).

## Sprint (`sprints[]`)

Created by `createSprint({projectId, name, goal, days})` (`agency.js:2090`); defaults `name="Sprint N"` (N = sprints.length+1), `days=14`, `status="active"`, `startDate=now`, `endDate=startDate+days*86400000`. ID: `sprint_` + 6 base36.

Fields: `id`, `projectId`, `name`, `goal`, `startDate`, `endDate`, `status` (`active | completed`), `createdAt`, `completedAt` (ms|null, on close), `closedReason` (string|null, on close).

## Task (`tasks[]`)

Created by `createTask(...)` (`agency.js:2178`); key defaults: `title="Untitled task"`, `phase="Planning"` if invalid, `estimateHours=8` if unset, `role` from `defaultRoleForPhase` if omitted, `status="backlog"`, `sprintId` = project active sprint if omitted else null, `dueAt` = sprint end or null, `points=max(1, round(hours/4))`. ID: `task_` + 6 base36 minted from project name/title/phase/role (`task-id.js:59`). `estimateHours` valid range 0.25–200 (`agency.js:472`, `:473`, `:1268`).

Core fields: `id`, `projectId`, `sprintId` (string|null), `title`, `description` (string|undefined), `phase` (`Planning|Analysis|Design|Development|Review|Deployment|Operations`), `role` (matrixRole), `estimateHours`, `points`, `ownerId` (roster id|null), `createdBy` (id|null), `status` (`backlog|ready|in_progress|review|blocked|done|cancelled`), `gates` (object), `blockedReason` (string|null), `decisionId` (string|null), `createdAt`, `startedAt`, `completedAt`, `dueAt`, `deliverable` (object|null: `{kind,summary,ref,url,at}`; `migrated:true` only when backfilled), `acceptanceStatus` (`pending|accepted|changes_requested`), `acceptanceFeedback` (object|null: `{reason, at, by}`, set on changes_requested) (`agency.js:2782`), `attachments` (max 8: `{kind,name,summary,at}`, kind `screenshot|file`, name matches `^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$`, summary ≤280), `defect`/`defectAt` (absent until written, sticky), `trelloCardId`, `trelloBoardId`, `slackChannel`.

## Relationships

- Project 1—N Sprint via `sprint.projectId`.
- Project 1—N Task via `task.projectId`.
- Sprint 1—N Task via `task.sprintId`; `task.projectId === sprint.projectId` (P5).
- Task → owner via `ownerId`; capability via `role`.
- `task.role` derives from phase via `defaultRoleForPhase` unless explicitly set.
- `acceptanceCriteria[].metBy` references task ids.

## Invariants (P1–P5)

- P1: a project in `registered`/`triaged` has no active sprint. Enforced by `checkNoActiveSprintBeforePlanning` (`project-pipeline.js:320`) and `createSprint` (`agency.js:2097`).
- P1b: a sprint never outlives its project (project `done`/`cancelled` closes active sprints). Enforced by `closeProjectSprints` (`agency.js:2163`), called from `transitionProject` (`agency.js:1651`).
- P2: leaving `triaged` requires `acceptanceCriteria.length > 0` and every criterion has non-empty falsifiable text. Enforced by `validateChecklist` (`project-pipeline.js:138`) via `canTransition` (`project-pipeline.js:361`).
- P3: a task reaches `done` only if `deliverable.summary` is set. Enforced by `advanceTask` (`agency.js:2388`).
- P4: a project reaches `done` only if every criterion has `met===true`, at least one `metBy` task, and every referenced task is `done`. Enforced by `checkDoneGates` (`project-pipeline.js:288`).
- P5: every task's `projectId` matches its sprint's `projectId`. Enforced by `createTask` (`agency.js:2193`) and `updateTask` (`agency.js:3373`).

## Persistence and migration

- `load()` reads `state/agency.json` if size/mtime unchanged; otherwise reparses and runs `migrateLegacyState` (pipeline + role derivation). Bad/absent file: quarantine if unreadable, seed defaults, save. (`agency.js:647`)
- `save()` writes `agency.json.tmp`, fsyncs, renames, updates fingerprint; merges if disk changed. (`agency.js:1167`)
- Seed: one project (`proj_office_build`, status `delivering`) + one sprint (`sprint_1`) + backlog tasks. (`agency.js:519`, `:784`)
- `migrateProject`: `active`→`delivering`; unknown status→`registered` (original kept in `legacyStatus`); backfills `acceptanceCriteria`, `delivery`, `dueAt`, `triagedAt`, `acceptedAt`, `closedAt`, `acceptedBy`, `ratified`, `handoff` when undefined. (`project-pipeline.js:453`)
- `migrateTask`: backfills `acceptanceStatus='pending'`; backfills `deliverable` (with `migrated:true`) for tasks already `done` without one. (`project-pipeline.js:497`)
- `migrateRoleDerivation`: re-derives `role` for non-closed tasks whose role no roster agent can hold; clears `ownerId` and resets `ready`/`in_progress` to `backlog` if owner no longer eligible. (`agency.js:719`)

## Validation rules and error codes

Project/sprint creation: `unknown_project` (`agency.js:2094`), `illegal_project_transition` (registered/triaged/done/cancelled for sprints; P1 on active sprint before planning) (`agency.js:2098`, `:2103`). Sprint close: `unknown_sprint` (`agency.js:2140`), `sprint_not_active` (`agency.js:2141`). Project unknown on transition: `project_not_registered` (`agency.js:1614`).

Task creation: `unknown_project` (`agency.js:2181`), `invalid_role` (`agency.js:2184`), `role_not_eligible` (`agency.js:2185`), `unknown_sprint` (`agency.js:2191`), `sprint_project_mismatch` (`agency.js:2193`), `invalid_estimate_hours` (`agency.js:2198`).

Task updates (patch): `unknown_project` (`agency.js:3365`), `project_mismatch` (`agency.js:3366`), `unknown_sprint` (`agency.js:3371`), `sprint_project_mismatch` (`agency.js:3373`), `invalid_role` (`agency.js:3390`), `role_not_eligible` (`agency.js:3391`), `invalid_estimate_hours` (`agency.js:3351`). Deliverable: `kind` required (non-empty string); `summary` required before closing; `code` kind requires resolvable `ref` (`agency.js:3428`, `:3432`, `:3441`).

Project transitions (`canTransition`): `illegal_project_transition`, `no_acceptance_criteria`, `criterion_not_falsifiable`, `acceptor_not_authorised`, `self_acceptance`, `acceptance_not_met` (`project-pipeline.js:344`). Checklist writes restricted to acceptor roles (`product_owner_product_manager`, `client`) else `acceptor_not_authorised` (`project-pipeline.js:58`, `agency.js:1879`). Task status transitions enforced by `setTaskStatus`/`advanceTask` (gate_pending when gated phase not approved; ref resolvability for code deliverables) (`agency.js:2440`, `:2665`).

## Verified 2026-12-13

Every claim above was re-read against the tree at commit `0328f2a` — the file, not memory. The
function names are the ones the code carries; the line numbers are the definitions.

| Claim | Where | Verdict |
|---|---|---|
| Project defaults: `name` "Untitled project", `client` "internal", `budgetHours` 480, `status` "registered", `acceptanceCriteria` `[]`, `delivery` `null`, `dueAt` `null`, `handoff` `null` | `createProject` (`agency.js:1562`) | true |
| The project id is `proj_` + six base36 characters; a `handoff` naming an office outside `HANDOFF_OFFICES` is refused by a thrown error, not by a reason code | `agency.js:1565`, `:1592` | true |
| A sprint is named "Sprint N", runs 14 days, is `active` on creation, and ends `startDate + days × 86400000` | `createSprint` (`agency.js:2090`) | true |
| Opening a sprint completes the project's previous active sprint — a project holds one active sprint | `agency.js:2109-2113` | true |
| A sprint is refused on a project in `registered`, `triaged`, `done` or `cancelled` — `illegal_project_transition` | `agency.js:2097-2103` | true |
| A task is created `backlog`, with the estimate defaulted to 8 hours and the points to `max(1, round(hours/4))`; an estimate outside 0.25–200 hours is refused `invalid_estimate_hours` | `createTask` (`agency.js:2178`), `pointsFor` (`:1258`), `validEstimate` (`:1268`) | true |
| A task with no sprint joins its project's active sprint; a task may not join another project's sprint (`sprint_project_mismatch`) | `agency.js:2189-2196` | true |
| The task id is minted from the project's name, the title, the phase and the role — the four fields a document may cite a task by — so the same work mints the same id on another board | `mintTaskId` (`task-id.js:59`), `agency.js:2199-2203` | true |
| The status vocabulary is exactly `backlog, ready, in_progress, review, blocked, done, cancelled`; the open ones are `ready, in_progress, review` | `agency.js:439`, `:412` | true |
| `save()` writes `agency.json.tmp`, fsyncs, renames, and merges a state another writer changed while it was working | `save` (`agency.js:1167`) | true |
| `migrateProject` keeps an unknown status as `legacyStatus`, and `migrateTask` backfills a `kind: 'record'` deliverable marked `migrated: true` for a task closed before P3 existed | `project-pipeline.js:453`, `:497` | true |

Nothing above had to be corrected. One behaviour changed, and it is a change in *when* the office judges, not in what it stores.

### The triage writes nothing before it is judged (SEC-06, 2026-12-13)

`triageProject` (`agency.js:1697`) now judges the whole act before it writes a byte: the caller's authority to write a checklist, then the typed checklist itself, then the stage change the stage machine allows. A triage refused at any step leaves the project exactly as it was — the checklist, the metadata (`goal`, `budgetHours`, `dueAt`, `name`) and the stage are all untouched. Before this change the three writes were judged separately, so a triage the stage machine refused could still have left a checklist and a budget behind it.

One rule now guards both doors. `_checklistAuthority` decides who may write a checklist, and a plain checklist write and a triage are refused by that one rule for that one reason (`caller_required`, `acceptor_not_authorised`). The HTTP route writes nothing itself: it enters the office's authorised write path, which carries the triage.

Harness: `tools/api_trust_boundary_test.js` holds both directions — an accepted triage changes the project, and a refused triage leaves the project on the board and on disk byte-identical.

### Verified 2026-12-13 (second pass)

The board was re-seeded and this model was re-verified against the tree at `43f6a7f`. The tree moved once since the pass above, and the move was in `server.js` only (`43f6a7f`, the health route's spawn window). `agency.js`, `project-pipeline.js` and `task-id.js` are byte-identical to the tree the first pass read, so every pointer into them still resolves to the same line and every claim above still describes the code.

What was re-read, in the file: the twenty pointers in the table above — `createProject` (`agency.js:1562`), the project id (`:1565`), the handoff (`:1592`), `createSprint` (`:2090`), the sprint refusals (`:2097`), the one-active-sprint rule (`:2109`, `:2113`), `createTask` (`:2178`), the sprint join (`:2189`-`:2196`), the minted id (`:2199`-`:2203`), `pointsFor` (`:1258`), `validEstimate` (`:1268`), `OPEN_STATUSES` (`:412`), `STATUSES` (`:439`), `save` (`:1167`), `triageProject` (`:1697`), `migrateProject` (`project-pipeline.js:453`), `migrateTask` (`:497`) and `mintTaskId` (`task-id.js:59`) — and the bodies behind them: the project defaults (`agency.js:1562`-`:1575`), the sprint defaults and its 14-day end date (`:2090`-`:2120`), the task defaults, its 8-hour estimate default and its `sprint_project_mismatch` refusal (`:2178`-`:2210`).

Nothing had to be corrected: no field, default, range, relationship, invariant or error code in this document had drifted.

Harness: `node tools/agency_rules_test.js` (146 passed, 0 failed), `node tools/agency_transition_test.js` (100 passed, 0 failed), `node tools/project_pipeline_test.js` (119 passed, 0 failed), `node tools/sop-consistency-check.js` (323 passed, 0 failed).

### Verified 2026-12-13 (third pass)

Tree SHA verified: `8ae15a9`. Re-read the document against the code at that SHA.

(a) Files and line ranges re-read:
- `agency.js`: `defaultDb` (519-557), `createProject` (1562-1598), project id (1565), handoff (1587-1593), `createSprint` (2090-2127), sprint refusals (2097-2104), one-active-sprint (2107-2112), `closeSprint` (2137-2150), `createTask` (2178-2240), sprint join (2189-2196), minted id (2199-2210), `pointsFor` (1258-1260), `validEstimate` (1268-1271), `MIN_ESTIMATE_HOURS`/`MAX_ESTIMATE_HOURS` (472-473), `OPEN_STATUSES` (412), `STATUSES` (439), `save` (1167-1198), `load` (647-708), `migrateLegacyState`/`migrateRecords`/`migrateRoleDerivation` (719-781), `triageProject` (1697-1751), `_checklistAuthority` (1870-1887), `updateTask` patch validation (3345-3494), `advanceTask` (2378-2429), `defaultRoleForPhase` (1294-1299), `applyStatusTransition`/`markDefect` (2744-2793), `isAcceptor`/`ACCEPTOR_ROLES` (2537-2541, 182).
- `project-pipeline.js`: `PROJECT_STATUSES`/`ACTIVE_ALIAS_STATUSES` (18-29), `migrateProject` (453-487), `migrateTask` (497-516), `validateChecklist`/`normaliseCriterion` (138-177), `canTransition` (344-404), `checkDoneGates` (288-314), `ACCEPTOR_ROLES` (58).
- `task-id.js`: `mintTaskId` (59-69).
- `server.js`: cancel route setting `cancelReason` (4392-4406).

(b) Corrections made in this pass:
1. Line 13: `verifiedAt` annotated as `(ms, absent until verified)` — `normaliseCriterion` does not write it; it appears only after `verifyCriterion` (`agency.js:2024`).
2. Line 62: confirmed checklist acceptor roles are `product_owner_product_manager` and `client` only (`project-pipeline.js:58`, `agency.js:1879`); `orchestrator_lead` is an acceptor for task verdicts (`agency.js:2540`) but not for project checklist writes.

Already present from prior passes and re-verified as accurate: `acceptanceFeedback` on line 25 (`agency.js:2782`), `file:line` pointers on invariants (lines 38-43), `project_not_registered`/`project_mismatch` on lines 56/60, and the remaining field/error-code lists.

(c) Verdict: the model as documented matches the code at `8ae15a9`. Field names and defaults, relationship rules, invariant numbers (P1-P5), persistence/merge behaviour, and validation error codes all resolve to the cited lines. No further drift found.

Harness: `node tools/sop-consistency-check.js` (323 passed, 0 failed) and `node tools/deliverable_ref_check.js`.
