# Project & Sprint Data Model (Virtual Office)

This document defines the concrete data model for **Project**, **Sprint**, and how **Task** references them, as implemented in `agency.js` / `project-pipeline.js` (source of truth in code). It is written for engineers and agents working in this repo.

## Entities overview

- **Project** (`d.projects[]`): top-level delivery unit with a lifecycle (pipeline stages), budget, optional due date, and acceptance contract.
- **Sprint** (`d.sprints[]`): time-boxed planning container for a single project; at most one **active** sprint per project at a time (engine closes prior active sprint when creating/opening a new active one in practice).
- **Task** (`d.tasks[]`): unit of work assigned to a phase/role, optionally in a sprint and always tied to a project.

Relationships:
- `Project 1 — N Sprint` via `Sprint.projectId`
- `Project 1 — N Task` via `Task.projectId`
- `Sprint 0..1 — N Task` via `Task.sprintId` (tasks may be unassigned to a sprint in edge cases; engine prefers assigning to active sprint when omitted)
- `Task` may carry a `deliverable` and appears in `Project.acceptanceCriteria[].metBy[]` when used as evidence

---

## Project

Stored in `agency.json.projects[]` (array, newest/unshifted first in code).

### Fields

| Field | Type | Required | Default (on create) | Notes |
|---|---|---|---|---|
| `id` | string | yes | `proj_<rand6>` | Unique id |
| `name` | string | yes | `"Untitled project"` | Display name |
| `goal` | string | no | `""` | Free text goal |
| `client` | string | no | `"internal"` | Client/owner label |
| `status` | string | yes | `"registered"` | Stored status from pipeline set (see below). **Not** stored as `"active"`; `"active"` is derived |
| `acceptanceCriteria` | array | yes | `[]` | `AcceptanceCriterion[]` (typed checklist). Must satisfy P2 before leaving `triaged` |
| `delivery` | object \| null | yes | `null` | Written when entering `acceptance` (shape below) |
| `budgetHours` | number | yes | `480` (if falsy) | `Number(budgetHours) || 480` on create |
| `dueAt` | number \| null | no | `null` | Epoch ms or `null` |
| `triagedAt` | number \| null | no | `null` | Epoch ms set on transition to `triaged` |
| `acceptedAt` | number \| null | no | `null` | Epoch ms set on transition to `done` |
| `closedAt` | number \| null | no | `null` | Epoch ms set on `done` or `cancelled` |
| `acceptedBy` | string \| null | no | `null` | Matrix role of acceptor (typically `product_owner_product_manager` or `client`) |
| `ratified` | boolean | yes | `false` | `true` if accepted by `client` in that flow |
| `createdAt` | number | yes | `Date.now()` | Epoch ms |
| `handoff` | object \| null | no | `null` | Optional interoffice handoff record (see Interoffice handoff) |

### Project status (pipeline)

Stored values (`project-pipeline.PROJECT_STATUSES`):  
`registered`, `triaged`, `planning`, `delivering`, `acceptance`, `done`, `cancelled`.

Derived: `active` alias is true when status is in `planning` or `delivering` (`pipeline.isActiveAlias`). APIs may expose `active: boolean` for convenience.

Legal transitions (summary):  
`registered → triaged|cancelled`, `triaged → planning|cancelled`, `planning → delivering|cancelled`, `delivering → acceptance|cancelled`, `acceptance → done|planning|cancelled`, `done/cancelled → none`.

### AcceptanceCriterion (element of `acceptanceCriteria[]`)

Normalised shape (see `project-pipeline.normaliseCriterion` / `validateChecklist`):

| Field | Type | Notes |
|---|---|---|
| `id` | string | e.g. `ac_1` if omitted on input |
| `text` | string | Trimmed; must be a **falsifiable** claim (P2) — single sentence, length/goal/qualifier rules, must reference a checkable subject |
| `met` | boolean | Verdict; set via verification flow, not trusted from arbitrary client writes in the normal path |
| `metBy` | string[] | Task IDs that evidence the criterion |
| `evidence` | string \| null | How checked; required in practice when marked met by verification rules |
| `verifiedAt` | number \| null (optional in practice) | Set when verified true |
| `verifiedBy` | string[] (optional) | Verifier identity recorded by system |
| `verifiedRole` | string \| null (optional) | Matrix role of verifier |

**P2 (triage exit):** leaving `triaged` requires `acceptanceCriteria.length > 0` and every criterion to have non-empty falsifiable `text` (enforced by pipeline/transition logic).

### Project `delivery` (written on entering `acceptance`)

Shape is set by callers (e.g. `transitionProject` may accept `opts.delivery` in code paths that use it). Conceptually:

```json
{
  "summary": "overall delivery write-up",
  "items": [{ "ref": "path/or/url", "summary": "...", "taskId": "task_..." }]
}
```

The engine stores whatever object is provided when transitioning into `acceptance` in the current implementation path that passes it; treat as opaque record assembled from task deliverables.

### Interoffice handoff (optional)

If present on a project handed to a partner office, `handoff` follows the bridge model in `agency.js` (states: `requested|proposed|delivered|accepted|rework_requested|rejected`). Fields include `to`, `state`, partner/delivery message ids, timestamps, `decision`, `decidedBy`, `note`, `evidence`, etc. (see `newHandoff` / `recordHandoff` in `agency.js`).

---

## Sprint

Stored in `agency.json.sprints[]`.

### Fields

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | string | yes | `sprint_<rand6>` | Unique id |
| `projectId` | string | yes | resolved project id | Must reference an existing project; tasks in this sprint must match project (enforced) |
| `name` | string | yes | `Sprint N` pattern | Display name |
| `goal` | string | no | `""` | Sprint goal |
| `startDate` | number | yes | `Date.now()` | Epoch ms |
| `endDate` | number | yes | `startDate + days*24h` | `days` defaults to 14 if omitted/invalid in `createSprint` |
| `status` | string | yes | `"active"` on create | Common values: `active`, `completed` (closed by engine/rules) |
| `createdAt` | number | yes | `Date.now()` | Epoch ms |
| `completedAt` | number \| null | set on close | — | Set when closed |
| `closedReason` | string \| null | optional | — | Set by `closeSprint` / project close flows when applicable |

### Rules (relevant to model)

- `createSprint({ projectId, ... })` refuses if project is unknown, or if project status is `registered`/`triaged` (P1 context), or if project is `done`/`cancelled`.
- Creating/activating a new sprint for a project closes other active sprints for that project (`status: 'completed'`, `completedAt` set) in the current behavior described in code comments.
- `closeSprint` requires the sprint to be `active`; sets `completed`, `completedAt`, optional `closedReason`.
- A project reaching `done`/`cancelled` closes its active sprints (see `closeProjectSprints`).

---

## Task (fields relevant to Project/Sprint)

Stored in `agency.json.tasks[]`. Key fields:

| Field | Type | Notes |
|---|---|---|
| `id` | string | Minted via `mintTaskId(...)` from (project name, title, phase, role) + collision suffix; stable naming intent |
| `projectId` | string | Required; must exist. Derived from sprint when sprint given |
| `sprintId` | string \| null | Set when assigned to a sprint; must belong to same `projectId` |
| `title`, `description` | string | |
| `phase` | string | One of `PHASES` (Planning, Analysis, Design, Development, Review, Deployment, Operations) |
| `role` | string (matrixRole) | Must be eligible for phase; defaulted by phase table if omitted |
| `estimateHours` | number | Validated by `validEstimate` |
| `points` | number | `pointsFor(estimateHours)` |
| `ownerId` | string \| null | Assigned agent id |
| `createdBy` | string \| null | Caller id if provided |
| `status` | string | Board lifecycle (backlog/ready/in_progress/review/blocked/done etc., per engine) |
| `deliverable` | object \| null | Required shape before `done` in many paths (P3): at minimum `summary` (string). May include `kind`, `ref`, `evidence` per conventions; `kind === 'code'` often requires `ref` (commit SHA / qualified ref rules per `deliverable-ref`) |
| `acceptanceStatus` | string | e.g. `pending|accepted|changes_requested` (per workflow) |
| `attachments` | array | Task evidence attachments (managed separately) |
| `dueAt` | number \| null | Often copied from sprint end |
| `createdAt`, `startedAt`, `completedAt` | number \| null | Epoch ms |

**P3/P4 (pipeline):** a task cannot be marked `done` without a valid deliverable per engine rules; a project cannot reach `done` until every acceptance criterion is met, has at least one `metBy` task, and every referenced task is `done` (enforced in transition logic).

---

## Invariants (cross-entity, selected)

- **P1**: No active sprint for projects in `registered`/`triaged`; closing project closes active sprints.
- **P2**: Checklist falsifiable before leaving `triaged`.
- **P3**: Task needs deliverable summary (and code rules for ref) before `done`.
- **P4**: Project `done` requires all criteria met with `metBy` pointing to done tasks.
- **P5**: `Task.sprintId` sprint’s `projectId` equals `Task.projectId`.
- **P6**: Metrics are project-scoped (e.g. `?projectId=`).
- **P7/P8**: Acceptance/ratification roles and self-acceptance rules (see `project-pipeline` / `agency.js`).

---

## File locations (code)

- `agency.js`: load/save `state/agency.json`, `createProject`, `transitionProject`, `setAcceptanceCriteria`/merge/verify, `createSprint`, `closeSprint`, `createTask`, `projectDetail`, `listProjects`, metrics/timeline helpers.
- `project-pipeline.js`: statuses, transitions, checklist validation/falsifiability, acceptance guards, progress helpers.
- `deliverable-ref.js`: validates deliverable `ref` (including code commit refs).
- `docs/design-project-pipeline.md`: full design narrative and rationale.
