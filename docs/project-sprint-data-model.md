# Project & Sprint Data Model (concise)
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

Source of truth: `agency.js`, `project-pipeline.js`, `docs/design-project-pipeline.md`, `docs/agency-decisions.md`, `docs/sop-virtual-office.md`. This doc defines the core entities used by the Virtual Office board/engine.

## Entities

### Project
Represents the work contract for an initiative.

Key fields (stored in `projects[]`):
- `id` (string, e.g. `proj_*`)
- `name` (string)
- `goal` (string)
- `client` (string, e.g. `internal`)
- `status` (string): pipeline states `registered | triaged | planning | delivering | acceptance | done | cancelled`. `active` is a derived alias for `planning|delivering` (never stored as the canonical status in new state).
- `budgetHours` (number)
- `createdAt` (epoch ms)
- `acceptanceCriteria` (array): typed checklist items `{ id, text, met, metBy[], evidence? }` (falsifiable; required before leaving triage).
- `delivery` (object, optional): `{ summary, items[] }` assembled at acceptance (from task deliverables).
- Lifecycle timestamps/owners (as used): `triagedAt`, `acceptedAt`, `closedAt`, `acceptedBy` (matrix role), `ratified` (boolean).

Notes:
- A project in `registered|triaged` must not have an active sprint (P1). Closing/cancelling a project closes that project’s active sprint (P1b).
- Metrics are project-scoped (P6).

### Sprint
A time-boxed container of work for a single project.

Key fields (stored in `sprints[]`):
- `id` (string, e.g. `sprint_*`)
- `projectId` (string, required)
- `name` (string)
- `goal` (string)
- `startDate` (epoch ms)
- `endDate` (epoch ms)
- `status` (string): e.g. `active`, `completed` (and may be closed with reason)
- `createdAt` (epoch ms)
- `completedAt` (epoch ms, when closed)
- `closedReason` (string, optional)
- `closeSprint()` sets `status='completed'`, stamps `completedAt`, records `closedReason` (and may be triggered by project close).

Notes:
- A sprint belongs to exactly one project (`projectId`). Creating/opening sprints follows pipeline rules (e.g. refuse when project not plannable per SOP/design).
- `activeSprint()` returns only a sprint with `status='active'` for the project context; closed projects do not hand out an active sprint.

### Task
A unit of work inside a project (usually within a sprint).

Key fields (stored in `tasks[]`):
- `id` (string; minted deterministically from work identity)
- `projectId` (string, required)
- `sprintId` (string | null, depending on stage)
- `title` (string)
- `phase` (one of: `Planning, Analysis, Design, Development, Review, Deployment, Operations`)
- `role` (matrix role string; must be eligible for phase)
- `estimateHours` (number, bounded e.g. 0.25–200)
- `points` (derived from estimate)
- `ownerId` (agent id | null)
- `status` (string): `backlog | ready | in_progress | review | blocked | done | cancelled` (task status vocabulary)
- `gates` (object): gate approvals recorded on the task (e.g. `design_approval`, `security_signoff` flow)
- `blockedReason` (string | null)
- `createdAt`, `startedAt`, `completedAt`, `dueAt` (epoch ms / nullable as applicable)
- `deliverable` (object, required before `done` in pipeline model): `{ summary, kind, ref?, evidence? }` (kind examples: `code|doc|decision|config|analysis`). For `code` deliverables, `ref` must be a resolvable commit/ref per engine rules.

## Relationships
- Project (1) — (many) Sprint: `Sprint.projectId = Project.id`.
- Project (1) — (many) Task: `Task.projectId = Project.id`.
- Sprint (1) — (many) Task: `Task.sprintId = Sprint.id` (when assigned to a sprint). 
- Consistency rule (P5): every task’s `projectId` must match its sprint’s `projectId`.
- Ownership/assignment is by role/agent eligibility (phase + role constraints), not a separate entity here.

## Key invariants (data/model-relevant)
- **P1**: Project in `registered|triaged` has no active sprint.
- **P1b**: A sprint never outlives its project; closing/cancelling a project closes its active sprint in the same transition.
- **P2**: Project leaves `triaged` only if `acceptanceCriteria.length > 0` and every criterion has non-empty falsifiable `text`.
- **P3**: Task reaches `done` only if `deliverable.summary` is set (and deliverable rules satisfied, e.g. code ref rules).
- **P4**: Project reaches `done` only if every acceptance criterion is `met === true`, each has at least one `metBy` task, and every referenced task is `done`.
- **P5**: `Task.projectId` must equal `Sprint.projectId` for the task’s sprint.
- **P6**: Metrics are project-scoped (default to active/current project context as defined by API).
- **P7/P8 (enforced at acceptance)**: Acceptor must not be a producer of the delivered work; only authorized roles (e.g. PO/client per policy) may accept/ratify.

## Minimal examples (shape)
```json
{
  "project": {
    "id": "proj_office_build",
    "status": "delivering",
    "budgetHours": 480,
    "acceptanceCriteria": [{ "id": "ac1", "text": "...", "met": false, "metBy": [], "evidence": "" }]
  },
  "sprint": {
    "id": "sprint_1",
    "projectId": "proj_office_build",
    "status": "active",
    "startDate": 0,
    "endDate": 0
  },
  "task": {
    "id": "task_qmrv5c",
    "projectId": "proj_office_build",
    "sprintId": "sprint_1",
    "phase": "Planning",
    "role": "product_owner_product_manager",
    "status": "in_progress",
    "deliverable": null
  }
}
```