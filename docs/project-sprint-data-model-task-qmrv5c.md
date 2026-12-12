# Project & Sprint Data Model — *Define project & sprint data model*

Source of truth: `agency.js` (`createProject`, `createSprint`, `createTask`, `migrateProject`, `migrateTask`, `load`/`save`) and `project-pipeline.js`. Persisted in `state/agency.json`; `active` is never stored.

## Project (`projects[]`)

Created by `createProject`; defaults `name="Untitled project"`, `client="internal"`, `budgetHours=480`, `status="registered"`, `acceptanceCriteria=[]`, `delivery=null`, `dueAt=null`, `handoff=null`. ID: `proj_` + 6 base36.

Key fields: `id`, `name`, `goal`, `client`, `status`, `acceptanceCriteria[]`, `delivery` (object|null), `budgetHours`, `dueAt`, `triagedAt`, `acceptedAt`, `closedAt`, `acceptedBy` (matrixRole|null), `ratified` (boolean), `createdAt`, `handoff` (object|null), `cancelReason` (string|null, only when cancelled), `legacyStatus` (string, only if migrated).

`status` enum: `registered | triaged | planning | delivering | acceptance | done | cancelled`. `active` is derived (`planning|delivering`), never stored.

`acceptanceCriteria[]`: `{id, text, met, metBy[], evidence, verifiedAt, verifiedBy[], verifiedRole}`. Normalized with verdict fields reset; caller-supplied `met` ignored.

## Sprint (`sprints[]`)

Created by `createSprint({projectId, name, goal, days})`; defaults `name="Sprint N"` (N = sprints.length+1), `days=14`, `status="active"`, `startDate=now`, `endDate=startDate+days*86400000`. ID: `sprint_` + 6 base36.

Fields: `id`, `projectId`, `name`, `goal`, `startDate`, `endDate`, `status` (`active | completed`), `createdAt`, `completedAt` (ms|null, on close), `closedReason` (string|null, on close).

## Task (`tasks[]`)

Created by `createTask(...)`; key defaults: `title="Untitled task"`, `phase="Planning"` if invalid, `estimateHours=8` if unset, `role` from `defaultRoleForPhase` if omitted, `status="backlog"`, `sprintId` = project active sprint if omitted else null, `dueAt` = sprint end or null, `points=max(1, round(hours/4))`. ID: `task_` + 6 base36 minted from project name/title/phase/role. `estimateHours` valid range 0.25–200.

Core fields: `id`, `projectId`, `sprintId` (string|null), `title`, `description` (string|undefined), `phase` (`Planning|Analysis|Design|Development|Review|Deployment|Operations`), `role` (matrixRole), `estimateHours`, `points`, `ownerId` (roster id|null), `createdBy` (id|null), `status` (`backlog|ready|in_progress|review|blocked|done|cancelled`), `gates` (object), `blockedReason` (string|null), `decisionId` (string|null), `createdAt`, `startedAt`, `completedAt`, `dueAt`, `deliverable` (object|null: `{kind,summary,ref,url,at}`; `migrated:true` only when backfilled), `acceptanceStatus` (`pending|accepted|changes_requested`), `attachments` (max 8: `{kind,name,summary,at}`, kind `screenshot|file`, name matches `^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$`, summary ≤280), `defect`/`defectAt` (absent until written, sticky), `trelloCardId`, `trelloBoardId`, `slackChannel`.

## Relationships

- Project 1—N Sprint via `sprint.projectId`.
- Project 1—N Task via `task.projectId`.
- Sprint 1—N Task via `task.sprintId`; `task.projectId === sprint.projectId` (P5).
- Task → owner via `ownerId`; capability via `role`.
- `task.role` derives from phase via `defaultRoleForPhase` unless explicitly set.
- `acceptanceCriteria[].metBy` references task ids.

## Invariants (P1–P5)

- P1: a project in `registered`/`triaged` has no active sprint.
- P1b: a sprint never outlives its project (project `done`/`cancelled` closes active sprints).
- P2: leaving `triaged` requires `acceptanceCriteria.length > 0` and every criterion has non-empty falsifiable text.
- P3: a task reaches `done` only if `deliverable.summary` is set.
- P4: a project reaches `done` only if every criterion has `met===true`, at least one `metBy` task, and every referenced task is `done`.
- P5: every task's `projectId` matches its sprint's `projectId`.

## Persistence and migration

- `load()` reads `state/agency.json` if size/mtime unchanged; otherwise reparses and runs `migrateLegacyState` (pipeline + role derivation). Bad/absent file: quarantine if unreadable, seed defaults, save.
- `save()` writes `agency.json.tmp`, fsyncs, renames, updates fingerprint; merges if disk changed.
- Seed: one project (`proj_office_build`, status `delivering`) + one sprint (`sprint_1`) + backlog tasks.
- `migrateProject`: `active`→`delivering`; unknown status→`registered` (original kept in `legacyStatus`); backfills `acceptanceCriteria`, `delivery`, `dueAt`, `triagedAt`, `acceptedAt`, `closedAt`, `acceptedBy`, `ratified`, `handoff` when undefined.
- `migrateTask`: backfills `acceptanceStatus='pending'`; backfills `deliverable` (with `migrated:true`) for tasks already `done` without one.
- `migrateRoleDerivation`: re-derives `role` for non-closed tasks whose role no roster agent can hold; clears `ownerId` and resets `ready`/`in_progress` to `backlog` if owner no longer eligible.

## Validation rules and error codes

Project/sprint creation: `unknown_project`, `illegal_project_transition` (registered/triaged/done/cancelled for sprints; P1 on active sprint before planning). Sprint close: `unknown_sprint`, `sprint_not_active`.

Task creation: `unknown_project`, `invalid_role`, `role_not_eligible`, `unknown_sprint`, `sprint_project_mismatch`, `invalid_estimate_hours`.

Task updates (patch): `unknown_project`, `unknown_sprint`, `sprint_project_mismatch`, `invalid_role`, `role_not_eligible`, `invalid_estimate_hours`. Deliverable: `kind` required (non-empty string); `summary` required before closing; `code` kind requires resolvable `ref`.

Project transitions (`canTransition`): `illegal_project_transition`, `no_acceptance_criteria`, `criterion_not_falsifiable`, `acceptor_not_authorised`, `self_acceptance`, `acceptance_not_met`. Checklist writes restricted to acceptor roles (`product_owner_product_manager`, `client`, `orchestrator_lead`) else `acceptor_not_authorised`. Task status transitions enforced by `setTaskStatus`/`advanceTask` (gate_pending when gated phase not approved; ref resolvability for code deliverables).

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

Nothing above had to be corrected. One behaviour changed, and it is a change in *when* the
office judges, not in what it stores.

### The triage writes nothing before it is judged (SEC-06, 2026-12-13)

`triageProject` (`agency.js:1697`) now judges the whole act before it writes a byte: the
caller's authority to write a checklist, then the typed checklist itself, then the stage change
the stage machine allows. A triage refused at any step leaves the project exactly as it was —
the checklist, the metadata (`goal`, `budgetHours`, `dueAt`, `name`) and the stage are all
untouched. Before this change the three writes were judged separately, so a triage the stage
machine refused could still have left a checklist and a budget behind it.

One rule now guards both doors. `_checklistAuthority` decides who may write a checklist, and a
plain checklist write and a triage are refused by that one rule for that one reason
(`caller_required`, `acceptor_not_authorised`). The HTTP route writes nothing itself: it enters
the office's authorised write path, which carries the triage.

Harness: `tools/api_trust_boundary_test.js` holds both directions — an accepted triage changes
the project, and a refused triage leaves the project on the board and on disk byte-identical.

### Verified 2026-12-13 (second pass)

The board was re-seeded and this model was re-verified against the tree at `43f6a7f`. The tree
moved once since the pass above, and the move was in `server.js` only (`43f6a7f`, the health
route's spawn window). `agency.js`, `project-pipeline.js` and `task-id.js` are byte-identical to
the tree the first pass read, so every pointer into them still resolves to the same line and
every claim above still describes the code.

What was re-read, in the file: the twenty pointers in the table above — `createProject`
(`agency.js:1562`), the project id (`:1565`), the handoff (`:1592`), `createSprint` (`:2090`),
the sprint refusals (`:2097`), the one-active-sprint rule (`:2109`, `:2113`), `createTask`
(`:2178`), the sprint join (`:2189`-`:2196`), the minted id (`:2199`-`:2203`), `pointsFor`
(`:1258`), `validEstimate` (`:1268`), `OPEN_STATUSES` (`:412`), `STATUSES` (`:439`), `save`
(`:1167`), `triageProject` (`:1697`), `migrateProject` (`project-pipeline.js:453`),
`migrateTask` (`:497`) and `mintTaskId` (`task-id.js:59`) — and the bodies behind them: the
project defaults (`agency.js:1562`-`:1575`), the sprint defaults and its 14-day end date
(`:2090`-`:2120`), the task defaults, its 8-hour estimate default and its
`sprint_project_mismatch` refusal (`:2178`-`:2210`).

Nothing had to be corrected: no field, default, range, relationship, invariant or error code in
this document had drifted.

Harness: `node tools/agency_rules_test.js` (146 passed, 0 failed),
`node tools/agency_transition_test.js` (100 passed, 0 failed),
`node tools/project_pipeline_test.js` (119 passed, 0 failed),
`node tools/sop-consistency-check.js` (323 passed, 0 failed).