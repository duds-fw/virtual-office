# Project, Sprint, and Task Data Model (Defined)

**Status:** defined (for Virtual Office board)  
**Owner:** Product Owner (po)  
**Last updated:** 2026-12-06  

This document defines the canonical data model for **Project → Sprint → Task** in the Virtual Office (`agency.js` + `project-pipeline.js`). It is the reference for implementation and acceptance.

## Entities overview

- **Project** (`projects[]`): top-level unit of work with goal, budget, dates, stage/status, acceptance criteria, and optional interoffice handoff.
- **Sprint** (`sprints[]`): time-boxed container inside a project (usually 14 days). One active sprint per project at a time (engine closes prior active sprint when opening a new one).
- **Task** (`tasks[]`): executable work item in a project and optionally in a sprint, with phase, role, owner, status, estimate, deliverable, gates.

Relations:
- `sprint.projectId → project.id`
- `task.projectId → project.id`
- `task.sprintId → sprint.id` (nullable; if set must belong to same project)

## Project

Key fields (see `agency.js#createProject`, `transitionProject`, `project-pipeline.js`):
- `id` (string, e.g. `proj_...`), `name`, `goal`, `client`
- `status` (pipeline enum): `registered | triaged | planning | delivering | acceptance | done | cancelled`  
  `active` is a derived view (`planning|delivering`), never stored as the stored status value in the pipeline sense.
- `acceptanceCriteria[]`: array of criteria objects used by acceptance gates (P2/P4 rules enforced in pipeline).
- `delivery` (object|null): delivery summary/metadata set when entering/handling acceptance flow (engine stores caller-provided shape).
- `budgetHours`, `dueAt`
- Timestamps/actors: `triagedAt`, `acceptedAt`, `closedAt`, `acceptedBy`, `ratified`, `createdAt`
- `handoff` (object|null): interoffice handoff record when used.
- Optional `cancelReason` (set by cancel flow), `legacyStatus` may appear transiently during migration.

Transitions (enforced by `project-pipeline.js`): `registered→triaged|cancelled`, `triaged→planning|cancelled`, `planning→delivering|cancelled`, `delivering→acceptance|cancelled`, `acceptance→done|planning|cancelled`; `done`/`cancelled` terminal.

Core invariants (enforced):
- `cancelled` allowed from any live stage; `done`/`cancelled` terminal.
- Leaving `triaged → planning` requires a non-empty, falsifiable acceptance checklist (P2).
- Reaching `done` requires all criteria met and all referenced tasks done/belonging to project (P4) (via `canTransition` checks).
- A project in `registered|triaged` must not have an active sprint (P1).

## Sprint

Key fields (see `agency.js#createSprint`, `closeSprint`, `closeProjectSprints`):
- `id` (`sprint_...`), `projectId`, `name`, `goal`
- `startDate`, `endDate` (ms). Default duration 14 days.
- `status`: `active | completed`
- `createdAt`, `completedAt?`, `closedReason?`

Invariants:
- One active sprint per project (creating a new sprint closes the prior active sprint for that project).
- A closed project (`done|cancelled`) must not receive a new sprint (P1b); active sprints are closed when project closes.

## Task

Key fields (see `agency.js#createTask`, `updateTask`, `setTaskStatus`, `advanceTask`, `assignTask`):
- Identity: `id` (`task_...`), `projectId`, `sprintId` (nullable)
- Work: `title`, `description`, `phase` (Planning|Analysis|Design|Development|Review|Deployment|Operations), `role` (matrix role)
- Sizing: `estimateHours` (0.25–200, default 8), `points` (derived)
- Ownership/status: `ownerId` (roster id or null), `createdBy`, `status` (`backlog|ready|in_progress|review|blocked|done|cancelled`)
- Gates: `gates{}` (phase gate approvals recorded as `design_approval`, `security_signoff` etc.)
- Flow timestamps: `createdAt`, `startedAt?`, `completedAt?`, `dueAt?`
- Outputs: `deliverable` (object|null, with `kind/summary/ref/url/at`; code deliverables require resolvable `ref` to close in normal paths), `attachments[]`
- Acceptance/review: `acceptanceStatus` (`pending|accepted|changes_requested`), `blockedReason?`, `defect?`, `defectAt?`
- Links: `decisionId` (nullable; set when a decision names the task), optional integration refs (`trelloCardId`, `trelloBoardId`, `slackChannel`).

Key rules:
- Task must belong to an existing project; if `sprintId` set, sprint must exist and belong to same project.
- Status transitions are enforced by authority rules (`STATUS_AUTHORITY`); named lane transitions are `in_progress→review` (executor submits), `review→done` (acceptor accepts), `review→in_progress` (changes requested). Completion outside the review lane goes through `advanceTask` (phase/gate rules).
- Phase advancement is stepwise via `advanceTask`; gating applies (e.g. `design_approval` before entering Development context per gate rules, `security_signoff` before Deployment). Owner cleared on advance.
- Assignment respects role eligibility, phase eligibility, manager/subagent constraints, and capacity/token budget rules.

## Persistence (summary)

- Board state: `<state dir>/agency.json`, managed by `office-paths.js` (`STATE_DIR`, `OFFICE_ROOT`, etc.). `save()` uses temp+rename and merges concurrent writer changes against a base snapshot.
- API is the supported mutation surface; agents are instructed not to edit `state/agency.json` directly while server runs.

## References (code)

- `agency.js` (create/load/save, projects/sprints/tasks, transitions, capacity)
- `project-pipeline.js` (stage machine, checklist validation, migration helpers)
- `docs/agency-data-model.md` (longer companion)
- `docs/design-project-pipeline.md` (pipeline design)