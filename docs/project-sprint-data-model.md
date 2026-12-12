# Project & Sprint Data Model

Source of truth: `agency.js`, `project-pipeline.js`. Persisted in `state/agency.json`.

## Relationships
- Project 1—n Sprint via `sprint.projectId`.
- Project 1—n Task via `task.projectId`.
- Task.sprintId optional; if set must reference a sprint with same projectId (`sprint_project_mismatch`).
- Task with no sprintId defaults to project's active sprint; else null.
- A sprint never outlives its project (P1/P1b).

## Project (`projects[]`)
Created by `createProject({ name, goal, client, budgetHours, dueAt, handoff })`.

Defaults: `name='Untitled project'`, `goal=''`, `client='internal'`, `status='registered'`, `acceptanceCriteria=[]`, `delivery=null`, `budgetHours=480`, `dueAt=null`, `triagedAt/acceptedAt/closedAt=null`, `acceptedBy=null`, `ratified=false`, `createdAt=now`, `handoff=null`.

Fields:
- `id` (`proj_…`), `name`, `goal`, `client` (string)
- `status` (enum): `registered | triaged | planning | delivering | acceptance | done | cancelled` (`active` is derived alias for planning/delivering, never stored)
- Legal transitions: `registered→triaged→planning→delivering→acceptance→done`; `cancelled` from any live stage; `acceptance→planning` on request changes; `done`/`cancelled` terminal
- `acceptanceCriteria[]`: `{ id, text, met:false, metBy:[], evidence:null, verifiedBy:[], verifiedRole:null }` (verifiedAt added by verifyCriterion)
- `delivery` (object|null): stored on entering acceptance when provided (`opts.delivery`); shape caller-defined, e.g. `{ summary, items:[{ref,summary,taskId}] }`
- `budgetHours` (number), `dueAt` (number|null, ms)
- `triagedAt`, `acceptedAt`, `closedAt`, `createdAt` (ms)
- `acceptedBy` (matrixRole|null), `ratified` (boolean; true if accepted by `client`)
- `handoff` (object|null): interoffice record; `to ∈ {harbor}`; `state ∈ {requested,proposed,delivered,accepted,rework_requested,rejected}`
- `legacyStatus` (optional): original status preserved when an unknown status was normalised on load

## Sprint (`sprints[]`)
Created by `createSprint({ projectId, name, goal, days })`. Returns `{ ok:false, reason, errors }` on invalid/closed/unknown project.

Defaults: `name='Sprint N'`, `goal=''`, `days=14`, `status='active'`, `startDate=now`, `endDate=startDate+days*86400000`, `createdAt=now`.

Fields:
- `id` (`sprint_…`), `projectId`
- `name`, `goal` (string)
- `startDate`, `endDate` (ms)
- `status`: `active | completed`
- `createdAt`, `completedAt` (ms|null), `closedReason` (string|null)

Rules: cannot create for project in `registered`/`triaged`/`done`/`cancelled` (`illegal_project_transition`); opening new sprint completes prior active sprint for same project; `closeSprint` sets `completed` + `completedAt` + `closedReason`; `completedAt`/`closedReason` are unset on an active sprint.

## Task (`tasks[]`)
Created by `createTask({ title, projectId, sprintId, phase, role, estimateHours, ownerId, description, trelloCardId, trelloBoardId, slackChannel }, caller)`.

Defaults: `title='Untitled task'`, `phase='Planning'` if invalid, `role` from `defaultRoleForPhase(phase)` (fallback `business_enablement`) if omitted; a provided invalid/ineligible role is rejected (`invalid_role`/`role_not_eligible`), `estimateHours=8` if omitted (validated 0.25–200), `points=max(1,round(hours/4))`, `status='backlog'`, `gates={}`, `blockedReason=null`, `decisionId=null`, `createdAt=now`, `startedAt/completedAt=null`, `dueAt=sprint.endDate|null`, `deliverable=null`, `acceptanceStatus='pending'`, `attachments=[]`, `ownerId=null`, `createdBy=caller.id|null`, `sprintId` from active sprint if omitted else null.

Fields:
- `id` (`task_…`), `projectId`, `sprintId` (string|null)
- `title`, `description` (string|undefined)
- `phase` (enum): `Planning | Analysis | Design | Development | Review | Deployment | Operations`
- `role` (matrixRole string), `estimateHours` (number), `points` (int)
- `ownerId` (roster id|null), `createdBy` (id|null)
- `status` (enum): `backlog | ready | in_progress | review | blocked | done | cancelled`
- `gates` (object): gate id → `'approved'` plus `*_by`, `*_byAgent`, `*_at` set by approveGate
- `blockedReason` (string|null), `decisionId` (string|null)
- `deliverable` (object|null): `{ kind, summary, ref, url, at }` (+ `migrated:true` if backfilled)
- `acceptanceStatus`: `pending | accepted | changes_requested`
- `acceptanceFeedback` (object|null): `{ reason, at, by }`, set when work is sent back (`changes_requested`)
- `attachments[]`: `{ kind, name, summary, at }`, max 8; kind∈{screenshot,file}
- `createdAt`, `startedAt`, `completedAt`, `dueAt` (ms)
- `defect`/`defectAt` (optional), `trelloCardId`, `trelloBoardId`, `slackChannel`

## Gate shape
GATES (phase→gate):
- Development → `design_approval` (approvers: ui_ux_designer, product_owner_product_manager)
- Deployment → `security_signoff` (approvers: network_and_security, security_operations_soc)

`task.gates` example after approval: `{ design_approval:'approved', design_approval_by:'ui_ux_designer', design_approval_byAgent:'<id>', design_approval_at:<ms> }`.

## Migration (on load)
- `active` status → `delivering`; unknown status → `registered` (original kept in `legacyStatus`).
- Projects missing `acceptanceCriteria`/`delivery`/`dueAt`/`triagedAt`/`acceptedAt`/`closedAt`/`acceptedBy`/`ratified`/`handoff` are backfilled.
- Tasks closed before P3 gain a `migrated:true` deliverable; missing `acceptanceStatus` → `pending`.

## Invariants (summary)
- P1/P1b: no active sprint before planning; sprint never outlives project.
- P2: leaving triage requires non-empty falsifiable acceptance criteria.
- P3: task → `done` requires `deliverable.summary`.
- P4: project → `done` requires all criteria met with `metBy` tasks done.
- P5: task.projectId matches sprint.projectId.
- P7/P8: acceptor must not have produced/verified the delivery; only PO or client accepts.
- P9: Orchestrator owns cross-project timeline.

## API functions (creators)
- `createProject({ name, goal, client, budgetHours, dueAt, handoff })` → project
- `createSprint({ projectId, name, goal, days })` → sprint or `{ ok:false, reason, errors }`
- `createTask({ title, projectId, sprintId, phase, role, estimateHours, ownerId, description, trelloCardId, trelloBoardId, slackChannel }, caller)` → task or `{ ok:false, reason }`
- `activeSprint(projectId)` resolves current sprint for task defaulting.