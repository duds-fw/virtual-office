<!-- office:board-history-record -->
# Project & Sprint Data Model (Sprint 1 — Agency Foundation)

**Status:** planning deliverable (task_qmrv5c) · **Source of truth:** `agency.js`, `project-pipeline.js`, `docs/design-project-pipeline.md` · **Date:** 2026-12-13

## 1. Purpose and scope

This document defines the canonical data model for the Virtual Office agency engine: the **project**, **sprint**, and **task** records as implemented in `agency.js`. The server owns this state in memory and persists it to `state/agency.json`; the API is the source of truth (never edit the JSON while the server is running).

## 2. Project record

Created by `createProject()` (`agency.js`). A project starts at `registered`; the stage machine lives in `project-pipeline.js` (`PROJECT_STATUSES`, `canTransition`).

| Field | Type | Default / rule |
|---|---|---|
| `id` | string | `proj_` + 6-char base36 |
| `name` | string | `"Untitled project"` |
| `goal` | string | `""` (the goal; acceptance is a separate checklist) |
| `client` | string | `"internal"` |
| `status` | enum | `"registered"` on create. Values: `registered`, `triaged`, `planning`, `delivering`, `acceptance`, `done`, `cancelled` (`project-pipeline.js`) |
| `acceptanceCriteria` | array | `[]`. Typed checklist, populated at triage; required before leaving `triaged` (P2). Each criterion: one falsifiable claim with `met` (boolean) and `metBy[]` (and evidence/verification fields as used by the pipeline). |
| `delivery` | object\|null | `null`. Written on entering `acceptance` (delivery summary/items). |
| `budgetHours` | number | `Number(budgetHours) \|\| 480` |
| `dueAt` | number\|null | epoch ms or `null` |
| `triagedAt` | number\|null | `null` (set by transition) |
| `acceptedAt` | number\|null | `null` |
| `closedAt` | number\|null | `null` |
| `acceptedBy` | string\|null | `null` |
| `ratified` | boolean | `false` (owner ratification when acceptance changes scope/budget/risk) |
| `createdAt` | number | `Date.now()` |
| `handoff` | object\|null | `null`. Interoffice handoff record (only when handed to a partner office). |
| `createdBy` | string\|null | caller id, if present |

Example:
```json
{
  "id": "proj_a1b2c3",
  "name": "Agency Foundation",
  "goal": "Run projects through a staged pipeline",
  "client": "internal",
  "status": "registered",
  "acceptanceCriteria": [],
  "delivery": null,
  "budgetHours": 480,
  "dueAt": null,
  "triagedAt": null,
  "acceptedAt": null,
  "closedAt": null,
  "acceptedBy": null,
  "ratified": false,
  "createdAt": 1797122193105,
  "handoff": null,
  "createdBy": "orch"
}
```

### Project lifecycle rules
- A project is created as `registered` and cannot be worked until triaged (P1 / pipeline design).
- `transitionProject()` supplies tasks/sprints/criteria context to `pipeline.canTransition()`; the move is refused (not partially applied) when the machine says no.
- A project in `registered` or `triaged` may not have an active sprint (P1). `createSprint()` refuses with `illegal_project_transition`.
- A project in `done` or `cancelled` may not take a new sprint.
- Closing a project (`done`/`cancelled`) closes its active sprints in the same transition (`closeProjectSprints()` writes `completed`, `completedAt`, `closedReason`).
- `active` is a derived alias for `planning|delivering` in progress views, not a stored status.

## 3. Sprint record

Created by `createSprint()` (`agency.js`). Sprints belong to one project.

| Field | Type | Default / rule |
|---|---|---|
| `id` | string | `sprint_` + 6-char base36 |
| `projectId` | string | required; must reference an existing project |
| `name` | string | `"Sprint N"` |
| `goal` | string | `""` |
| `startDate` | number | `Date.now()` |
| `endDate` | number | `startDate + (days\|\|14) * 24h` |
| `status` | enum | `"active"` on create; `"completed"` when closed |
| `createdAt` | number | `Date.now()` |
| `completedAt` | number | set when closed (absent until closed) |
| `closedReason` | string | set by `closeSprint()`/project close (optional) |

Example:
```json
{
  "id": "sprint_9x8y7z",
  "projectId": "proj_a1b2c3",
  "name": "Sprint 1 — Agency Foundation",
  "goal": "Stand up the agency engine",
  "startDate": 1797122193105,
  "endDate": 1798331793105,
  "status": "active",
  "createdAt": 1797122193105
}
```

### Sprint rules
- One active sprint per project: opening a sprint closes the previous active sprint for that project (`completed`, `completedAt` set).
- Cannot open a sprint for an unknown project, or for a project in `registered`/`triaged` (plan first) or `done`/`cancelled` (closed).
- `closeSprint(sprintId, {reason})` explicitly closes an active sprint; it ends the sprint, keeps its tasks, records `closedReason`.
- Project close cascades to active sprints (`closeProjectSprints`).

## 4. Task record

Created by `createTask()` (`agency.js`). A task is the unit of work; it belongs to a project and (optionally) a sprint.

| Field | Type | Default / rule |
|---|---|---|
| `id` | string | deterministic `mintTaskId({projectName,title,phase,role})` (stable across boards for same work) |
| `projectId` | string | required; project must exist |
| `sprintId` | string\|null | given sprint (must belong to same project) else active sprint for project |
| `title` | string | `"Untitled task"` |
| `description` | string | trimmed, optional |
| `phase` | enum | one of `PHASES` (`Planning, Analysis, Design, Development, Review, Deployment, Operations`); default `Planning` |
| `role` | string (matrixRole) | must exist in `ROSTER` and be eligible for phase (`roleEligibleForPhase`); else default for phase |
| `estimateHours` | number | `8` default; must be a valid estimate (`validEstimate`) |
| `points` | number | derived `pointsFor(hours)` |
| `ownerId` | string\|null | assigned owner (staffed role id) |
| `createdBy` | string\|null | caller id |
| `status` | enum | `"backlog"` on create. Values: `backlog, ready, in_progress, review, blocked, done, cancelled` (`STATUSES`) |
| `gates` | object | `{}`; gate verdicts recorded per gate (e.g. `design_approval`, `security_signoff`) |
| `blockedReason` | string\|null | `null` |
| `decisionId` | string\|null | `null` |
| `createdAt` | number | `Date.now()` |
| `startedAt` | number\|null | `null` |
| `completedAt` | number\|null | `null` |
| `dueAt` | number\|null | sprint end date if sprinted |
| `deliverable` | object\|null | `null`. When set: `{kind, summary, ref, ...}`; a code deliverable ref carries the commit (bare SHA for office repo, or `<repo>:<sha>` for a registered external repo). Required to close a task as done (P3). |
| `acceptanceStatus` | string | `"pending"` |
| `attachments` | array | `[]` |
| `trelloCardId` / `trelloBoardId` / `slackChannel` | string\|null | optional integration links |

Example:
```json
{
  "id": "task_qmrv5c",
  "projectId": "proj_office_build",
  "sprintId": "sprint_1",
  "title": "Define project & sprint data model",
  "description": "",
  "phase": "Planning",
  "role": "product_owner_product_manager",
  "estimateHours": 8,
  "points": 2,
  "ownerId": "po",
  "createdBy": "orch",
  "status": "backlog",
  "gates": {},
  "blockedReason": null,
  "decisionId": null,
  "createdAt": 1797122193105,
  "startedAt": null,
  "completedAt": null,
  "dueAt": 1798331793105,
  "deliverable": null,
  "acceptanceStatus": "pending",
  "attachments": [],
  "trelloCardId": null,
  "trelloBoardId": null,
  "slackChannel": null
}
```

### Task lifecycle, gates, and transitions
- Statuses: `backlog → ready → in_progress → review → done` (happy path), with `blocked` and `cancelled` as side states (`STATUSES`).
- `advanceTask()` moves a task forward by phase; gates are checked at phase boundaries. `checkStatusTransition()` enforces allowed moves.
- Gates (`gates` map): `design_approval` required entering Development (signed by `ui_ux_designer` or `product_owner_product_manager`); `security_signoff` required entering Deployment (signed by `network_and_security` or `security_operations_soc`). A pending gate blocks delivery/acceptance until an authorized role signs it.
- A task reaches `done` only with a `deliverable` recorded (P3). A code deliverable's ref must include the commit SHA (or `<repo>:<sha>` for an external repo).
- Review lane: finished work waits in `review` for an acceptor verdict; accepted → `done`, changes requested → `in_progress`. The acceptor must differ from the role that produced the evidence (P7/P8, no self-acceptance).

## 5. Relationships

- **Project 1 — N Sprints** (`sprint.projectId`). One active sprint per project at a time.
- **Project 1 — N Tasks** (`task.projectId`).
- **Sprint 1 — N Tasks** (`task.sprintId`), optional but defaults to the project's active sprint.
- **Integrity:** a task's sprint must belong to the same project (`sprint_project_mismatch` refused). Tasks reference `role` (matrixRole) and `ownerId` (roster id) from the roster.

## 6. Invariants (implemented)

- **P1** No active sprint / no work for a project before it is planned (`registered`/`triaged` cannot open a sprint). Project close closes active sprints.
- **P2** A project cannot leave `triaged` without a typed acceptance checklist (falsifiable criteria, not free text).
- **P3** A task reaches `done` only with a `deliverable` (and a commit ref for code).
- **P4** A project reaches `done` only when every acceptance criterion is met and every referenced task is done.
- **P7/P8** (acceptance) the accepting role differs from the role that produced the evidence; QA verifies, PO accepts, owner ratifies only strategic changes.

(See `project-pipeline.js` for the full P1–P9 set and the transition machine.)

## 7. Source-of-truth note

The live record is the server's in-memory state surfaced by the API (`/api/agency/state`, `/api/agency/workload`, `/api/agency/metrics`, task/project endpoints). `state/agency.json` is server-owned persistence — never read or edit it directly while the server is running. Mutations go through the API; the server rewrites state on tick.
