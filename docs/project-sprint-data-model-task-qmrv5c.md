<!-- office:board-history-record -->
# Project & Sprint Data Model — task_qmrv5c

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