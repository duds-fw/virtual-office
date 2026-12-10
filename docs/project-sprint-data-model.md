# Project & Sprint Data Model

State is persisted as `state/agency.json` (top-level keys `projects`, `sprints`, `tasks`). Each is an array of records keyed by `id`. Timestamps are epoch ms. The API is the supported surface; the state file is owned by the server.

## Project (`projects[]`)

| Field | Type | Notes |
|---|---|---|
| `id` | string | `proj_<6>` |
| `name` | string | defaults `Untitled project` |
| `goal` | string | free-text outcome; goals, not criteria (P2) |
| `client` | string | default `internal` |
| `status` | enum | `registered\|triaged\|planning\|delivering\|acceptance\|done\|cancelled`; `active` is a derived alias for `planning\|delivering`, never stored |
| `budgetHours` | number | default 480 |
| `dueAt` | number \| null | |
| `acceptanceCriteria` | criterion[] | typed checklist; required before leaving `triaged` (P2) |
| `delivery` | object \| null | `{summary, items[]}`; written on entering `acceptance` |
| `triagedAt` / `acceptedAt` / `closedAt` | number \| null | |
| `acceptedBy` | matrixRole \| null | PO normally; `client` when owner ratified |
| `ratified` | boolean | true when owner ratified |
| `createdAt` | number | |
| `handoff` | object \| null | interoffice request record |
| `cancelReason` | string \| null | set by the cancel route |
| `legacyStatus` | any | preserved only if an unknown status was normalised |

Criterion shape: `{id, text, met, metBy[], evidence, verifiedBy[], verifiedRole, verifiedAt}`. `text` is a single falsifiable claim (P2). Verdict fields are written only by `verifyCriterion` with evidence; `normaliseCriterion` resets them to unverified.

## Sprint (`sprints[]`)

| Field | Type | Notes |
|---|---|---|
| `id` | string | `sprint_<6>` |
| `projectId` | string | must reference an existing project (P5) |
| `name` | string | default `Sprint N` |
| `goal` | string | |
| `startDate` / `endDate` | number | epoch ms; default 14 days |
| `status` | `active\|completed` | one active sprint per project; opening a new one closes the prior |
| `createdAt` | number | |
| `completedAt` | number \| null | |
| `closedReason` | string \| null | set on close (incl. project close) |

## Task / WorkItem (`tasks[]`)

| Field | Type | Notes |
|---|---|---|
| `id` | string | derived from `{projectName, title, phase, role}` |
| `projectId` | string | must match its sprint's project (P5) |
| `sprintId` | string \| null | null when no active sprint (P1) |
| `title` | string | |
| `description` | string \| undefined | |
| `phase` | enum | `Planning\|Analysis\|Design\|Development\|Review\|Deployment\|Operations` |
| `role` | matrixRole | from phase→role table (D5) |
| `estimateHours` | number | 0.25–200 |
| `points` | number | `max(1, round(hours/4))` |
| `ownerId` | agent id \| null | null after phase advance |
| `createdBy` | string \| null | |
| `status` | enum | `backlog\|ready\|in_progress\|review\|blocked\|done\|cancelled` |
| `gates` | object | gate id → `approved` + `_by`, `_byAgent`, `_at` |
| `blockedReason` | string \| null | |
| `decisionId` | string \| null | links to a strategic decision |
| `createdAt` / `startedAt` / `completedAt` / `dueAt` | number \| null | |
| `deliverable` | object \| null | `{kind, summary, ref, url, at}`; required to reach `done` (P3); `kind: code` requires `ref` (commit SHA) |
| `acceptanceStatus` | `pending\|accepted\|changes_requested` | |
| `attachments` | `{kind, name, summary, at}[]` | max 8 |
| `defect` / `defectAt` | boolean / number | sticky defect flag |

## Relations

- `sprint.projectId` → `project.id`; `task.sprintId` → `sprint.id`; `task.projectId` → `project.id`.
- A task may only sit in a sprint of its own project (P5).
- One active sprint per project; opening a sprint completes the incumbent.
- A project in `registered`/`triaged` has no active sprint (P1).

## Statuses / stages

Project stages: `registered → triaged → planning → delivering → acceptance → done`; `cancelled` reachable from every live stage; `acceptance → planning` is request changes. `active` is a derived alias for `planning|delivering`. Task statuses move via `ready`, `in_progress`, `review` (open) and `done`/`cancelled` (closed); `review → done` requires an acceptor who is not the executor and a deliverable (P3).

## Invariants (P1–P9)

- P1: project in `registered`/`triaged` has no active sprint.
- P1b: sprint never outlives its project; project `done`/`cancelled` closes its active sprint.
- P2: project leaves `triaged` only with ≥1 falsifiable criterion.
- P3: task reaches `done` only with `deliverable.summary` (and `ref` for `code`).
- P4: project reaches `done` only when every criterion `met`, each has a `metBy` task, and every referenced task is `done`.
- P5: task `projectId` matches its sprint's `projectId`.
- P6: metrics are project-scoped (`projectId` param).
- P7: accepting role differs from every role that produced a `metBy` task.
- P8: only `product_owner_product_manager` or `client` may accept.
- P9: Orchestrator owns cross-project timeline; no implicit overtaking on shared capacity.