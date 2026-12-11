# Project & Sprint Data Model (Virtual Office)

**Status:** concise reference (derived from `agency.js`, `docs/design-project-pipeline.md`, `docs/agency-decisions.md`)  
**Scope:** current runtime model in `agency.js` + pipeline rules referenced by it. Not a proposal.

## Entities

### Project (`d.projects[]`)

Created via `createProject(...)` (status starts at `registered`).

Key fields (from `agency.js`):
- `id` (string, e.g. `proj_…`)
- `name`, `goal`, `client` (defaults: `"Untitled project"`, `""`, `"internal"`)
- `status`: pipeline statuses include `registered|triaged|planning|delivering|acceptance|done|cancelled` (see `docs/design-project-pipeline.md`). `transitionProject` enforces allowed moves via the pipeline rules.
- `acceptanceCriteria[]`: typed checklist `{ id, text, met, metBy[], evidence, ... }`. Written/merged via `writeAcceptanceCriteria` / `mergeAcceptanceCriteria`; verified via `verifyCriterion`.
- `delivery`: object set when entering `acceptance` (via `transitionProject` opts) or assembled contextually; shape per design doc (`{ summary, items[] }`).
- `budgetHours` (number, default 480), `dueAt` (ms or null)
- `triagedAt`, `acceptedAt`, `closedAt`, `acceptedBy`, `ratified` (booleans/fields as in code)
- `handoff` (nullable object) when project is handed to an interoffice partner (validated against known offices)
- `createdAt`

Notes:
- `projectDetail` / `listProjects` add derived `active` (alias via pipeline) and progress fields for API/board consumers.
- Closing to `done`/`cancelled` closes active sprints for that project in the same transition (`closeProjectSprints`).

### Sprint (`d.sprints[]`)

Created via `createSprint({ projectId, name, goal, days })`.
- `id` (e.g. `sprint_…`), `projectId` (required; must exist)
- `name`, `goal`
- `startDate`, `endDate` (default 14 days), `createdAt`
- `status`: `active` / `completed` (plus `closedReason`, `completedAt` when closed)
- Behavior: creating a sprint for a project demotes any existing active sprint of that project to `completed` (close-and-roll). `createSprint` refuses if project is `registered|triaged` or `done|cancelled` (P1 and closed-project guard). `closeSprint(sprintId, {reason})` explicitly completes an active sprint.

### Task (`d.tasks[]`) (relevant subset)

Created via `createTask(...)` (enforces sprint/project binding in practice: sprint’s `projectId` must match task context rules; see code/tests).
Common fields (as used across codebase): `id`, `projectId`, `sprintId`, `title`, `description`, `phase`, `role`, `estimateHours`, `points`, `ownerId`, `status`, `gates`, `blockedReason`, `deliverable`, `acceptanceStatus`, `attachments`, timestamps (`createdAt`, `startedAt`, `completedAt`, `dueAt`), etc.

Deliverable (when required to finish work): `deliverable` object (see pipeline doc) — e.g. `{ summary, kind, ref?, evidence? }`. A task may not reach `done` without required deliverable/acceptance rules enforced by status/advance logic (P3).

## Relationships

- **Project 1—N Sprint** (by `sprint.projectId`). A project typically has at most one active sprint at a time (enforced by close-and-roll).
- **Project 1—N Task** (`task.projectId`). **Sprint 1—N Task** (`task.sprintId`) with binding: task’s project must align with sprint’s project (mismatch refused).
- **Task** may reference acceptance via `deliverable` and `acceptanceStatus`; **Project.acceptanceCriteria[].metBy[]** references task IDs that evidence a criterion.
- Cross-project sequencing/capacity is owned by Orchestrator (P9); metrics are project-scoped where applicable.

## Invariants (from design + code)

- **P1**: projects in `registered`/`triaged` may not have an active sprint (enforced in `createSprint` / transitions).
- **P1b**: a project leaving board (`done`/`cancelled`) closes its active sprints in the same transition.
- **P2**: cannot leave `triaged` without non-empty, falsifiable acceptance criteria (enforced by pipeline/transition checks).
- **P3**: task cannot reach `done` without required `deliverable.summary` (enforced by status/advance logic).
- **P4**: project cannot reach `done` unless every acceptance criterion `met === true`, has evidence via `metBy`/evidence rules as enforced, and referenced tasks are `done` (enforced by pipeline).
- **P5**: `task.projectId` must match `sprint.projectId` when a sprint is assigned.
- **P7/P8**: self-acceptance forbidden; only authorised acceptors (e.g. PO/client per policy) may accept/ratify as designed.
- **P9**: Orchestrator owns cross-project delivery timeline under shared capacity.

## Lifecycle notes (Planning → Delivery → Acceptance → Done)

- **Registration → Triage**: project created as `registered`; PO scopes triage (criteria, budget, deadlines) then transitions to `triaged` (P2 applies).
- **Triage → Planning**: after triage, planning opens sprints/tasks (`createSprint` allowed once past triage rules). Tasks assigned to phases/roles with estimates.
- **Planning → Delivering**: work proceeds via task status/advance rules; gates (e.g. design approval, security sign-off) apply per phase rules.
- **Delivering → Acceptance**: `transitionProject(..., 'acceptance', { delivery })` / delivery assembly path; QA verifies criteria (`verifyCriterion`), PO accepts/requests changes per RACI.
- **Acceptance → Done (or back)**: done requires all criteria met and related task/deliverable invariants satisfied; changes requested may move back toward delivery/planning per transition rules. `done`/`cancelled` close sprints.
- **Done/Cancelled**: terminal; `closedAt`/`acceptedAt`/`acceptedBy`/`ratified` recorded as applicable.

## Non-goals (this doc)

- API endpoint shapes beyond what is implied here (see `docs/design-project-pipeline.md` §5).
- Full transition matrix for every status (see pipeline code/tests).
- UI rendering details (see console files / design notes).
- Historical sprint rows cleanup policy beyond code behavior described above.
