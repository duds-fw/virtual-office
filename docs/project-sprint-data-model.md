# Project & Sprint Data Model (Virtual Office)

Source of truth references (verifiable): `agency.js`, `docs/design-project-pipeline.md`, `docs/agency-decisions.md`.

## Entities

### Project (`projects[]`)
Key fields (from pipeline design + engine behavior):
- `id` (e.g. `proj_...`), `name`, `summary`, `status` (pipeline): `registered | triaged | planning | delivering | acceptance | done | cancelled` (engine may also treat `active` as a derived alias for `planning|delivering` in some readers; see design doc §4).
- Intake/scope: `goal`, `budgetHours`, `dueAt` (null = no deadline), `triagedAt`, `acceptedAt`, `closedAt`.
- Acceptance (typed checklist, P2): `acceptanceCriteria[]` entries shaped like `{ id, text, met, metBy[], evidence }` (binary/falsifiable). `delivery` object assembled on entering acceptance: `{ summary, items[] }` (from task deliverables).
- Ownership/ratification hints used by process: `acceptedBy` (matrix role), `ratified` (boolean) when owner ratified vs PO accepted (see decisions).
- Pipeline is enforced by `project-pipeline.js` / engine transitions (not all fields shown above exhaustively in snippets).

### Sprint (`sprints[]`)
- `id` (e.g. `sprint_...`), `projectId`, `name`, `goal`, `startDate`, `endDate` (ISO/date strings as used by API), `status` (e.g. `active|completed` per close-and-roll behavior in D4), timestamps like `completedAt`, `closedReason` when closed by project closure rules.
- Rules (D4, P1/P1b): creating a sprint for a project that already has an active sprint is close-and-roll (demote incumbent to completed with stamp) or rejected with `409 duplicate_active_sprint` depending on intent; a sprint never outlives its project (closing project closes active sprint in same transition); `activeSprint()` returns only active sprint for the project context.

### Task (`tasks[]`)
Key fields (engine + pipeline):
- Identity/scope: `id`, `projectId`, `sprintId` (when assigned), `title`, `phase` (one of `PHASES`: Planning, Analysis, Design, Development, Review, Deployment, Operations), `role` (matrix role owner), `ownerId`, `estimateHours`, `points`.
- Lifecycle: `status` follows board/transition rules (see `STATUS_TRANSITIONS`/`checkStatusTransition` in `agency.js`); work moves through phases per pipeline and gates (`GATES`: Development requires design approval; Deployment requires security sign-off).
- Deliverable (required before done in normal flow): `deliverable` object, e.g. `{ summary, kind, ref, evidence }` (kind in practice includes `code|doc|decision|config|analysis` per design notes). Acceptance-related: `acceptanceStatus` (`pending|accepted|changes_requested`) and review/acceptance rules (executor cannot accept own work; acceptors per `ACCEPTOR_ROLES`).
- Tracking: `createdAt`, `startedAt`, `completedAt`, `dueAt`, `blockedReason`/structured causes as modeled, `gates` state, escalations context as applicable.

## Relationships
- Project 1—N Sprints (`sprints[].projectId`).
- Sprint 1—N Tasks (`tasks[].sprintId`, and tasks carry `projectId`; `createTask` enforces `sprint.projectId === task.projectId` and derives project context from sprint when provided).
- Tasks are phase/role-gated and may reference acceptance criteria via `metBy` on project criteria when closing the loop.

## Statuses/phases (pipeline-relevant)
- Project statuses: `registered → triaged → planning → delivering → acceptance → done` (plus `cancelled` from non-terminal). See `docs/design-project-pipeline.md` §2, §4.
- Task phases are the fixed `PHASES` list above; gates apply on entering Development/Deployment.
- “Done” requires deliverable evidence per P3 and project completion requires all criteria met and referenced tasks done per P4 (design invariants).

## Storage (notes)
- Server owns state in memory and persists to disk under the office state directory (e.g. `state/agency.json`); clients must use the HTTP API (do not edit state files while server runs). This document does not duplicate file layouts beyond pointing to `agency.js`/state ownership.