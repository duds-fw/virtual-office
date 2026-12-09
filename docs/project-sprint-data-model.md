# Project & Sprint Data Model

State is persisted as `state/agency.json` (top-level keys `projects`, `sprints`, `tasks`). Each is an array of records keyed by `id`. Timestamps are epoch ms.

## Project

| Field | Type | Notes |
|---|---|---|
| `id` | string | `proj_<6>` |
| `name` | string | |
| `goal` | string | free-text outcome; goals (not criteria) live here (P2) |
| `client` | string | default `internal` |
| `status` | enum | `registered\|triaged\|planning\|delivering\|acceptance\|done\|cancelled`; `active` is a derived alias for `planning\|delivering`, never stored |
| `budgetHours` | number | default 480 |
| `dueAt` | number \| null | epoch ms |
| `acceptanceCriteria[]` | criterion[] | typed checklist; required before leaving `triaged` (P2) |
| `delivery` | object \| null | `{summary, items[]}`; written on entering `acceptance` |
| `triagedAt/acceptedAt/closedAt` | number \| null | |
| `acceptedBy` | matrixRole \| null | PO normally; `client` when owner ratified |
| `ratified` | boolean | true when owner ratified |
| `createdAt` | number | |
| `handoff` | object \| null | interoffice request record |
| `legacyStatus` | any? | preserved only if an unknown status was normalised (migrateProject) |

Criterion shape: `{id, text, met, metBy[], evidence, verifiedBy[], verifiedRole}`. `text` is a single falsifiable claim (P2). `met`/verdict are set only by `verifyCriterion` with evidence (P3/P4/P7).

## Sprint

| Field | Type | Notes |
|---|---|---|
| `id` | string | `sprint_<6>` |
| `projectId` | string | must reference an existing project (P5) |
| `name` | string | |
| `goal` | string | |
| `startDate` / `endDate` | number | epoch ms; default 14 days |
| `status` | `active\|completed` | one active sprint per project; opening a new one closes the prior |
| `createdAt` | number | |
| `completedAt` | number \| null | |
| `closedReason` | string \| null | set on close (incl. project close) |

## Task

| Field | Type | Notes |
|---|---|---|
| `id` | string | derived from `{projectName, title, phase, role}` |
| `projectId` | string | must match its sprint's project (P5) |
| `sprintId` | string \| null | null when no active sprint (P1) |
| `title` | string | |
| `description` | string \| undefined | |
| `phase` | enum | `Planning\|Analysis\|Design\|Development\|Review\|Deployment\|Operations` |
| `role` | matrixRole | from phase→role table (D5); preserved across phases when eligible |
| `estimateHours` | number | 0.25–200 |
| `points` | number | `max(1, round(hours/4))` |
| `ownerId` | agent id \| null | null after phase advance (D1) |
| `createdBy` | string \| null | |
| `status` | enum | `backlog\|ready\|in_progress\|review\|blocked\|done\|cancelled` |
| `gates` | object | gate id → `approved` + `_by`, `_byAgent`, `_at` |
| `blockedReason` | string \| null | |
| `decisionId` | string \| null | links to a strategic decision |
| `createdAt/startedAt/completedAt/dueAt` | number \| null | |
| `deliverable` | object \| null | `{kind, summary, ref, url, at}`; required to reach `done` (P3); `kind: code` requires `ref` (commit SHA) |
| `acceptanceStatus` | `pending\|accepted\|changes_requested` | |
| `attachments[]` | `{kind, name, summary, at}` | max 8 |
| `defect` / `defectAt` | boolean / number | sticky defect flag (changes requested) |
| `trelloCardId/trelloBoardId/slackChannel` | string \| null | |

## Invariants affecting the model

- P1: a project in `registered`/`triaged` has no active sprint (`createSprint` refuses).
- P1b: a sprint never outlives its project; project `done`/`cancelled` closes its active sprint; `activeSprint()` returns only `active` sprints.
- P2: project leaves `triaged` only with ≥1 falsifiable criterion.
- P3: task reaches `done` only with `deliverable.summary`.
- P4: project reaches `done` only when every criterion `met`, each has a `metBy` task, and every referenced task is `done`.
- P5: task `projectId` matches its sprint's `projectId`.
- P6: metrics are project-scoped (`projectId` param).
- P7: accepting role differs from every role that produced a `metBy` task.
- P8: only `product_owner_product_manager` or `client` may accept.
- P9: Orchestrator owns cross-project timeline; no implicit overtaking on shared capacity.

## Example project

```json
{
  "id": "proj_office_build",
  "name": "Build the Virtual Office to work like a real agency",
  "goal": "Transform the 3D virtual office into a real agency",
  "client": "internal",
  "status": "delivering",
  "budgetHours": 480,
  "dueAt": null,
  "acceptanceCriteria": [
    { "id": "ac_1", "text": "The GET /api/agency/state endpoint returns a projects array", "met": false, "metBy": [], "evidence": null, "verifiedBy": [], "verifiedRole": null }
  ],
  "delivery": null,
  "triagedAt": 1732400000000,
  "acceptedAt": null,
  "closedAt": null,
  "acceptedBy": null,
  "ratified": false,
  "createdAt": 1732400000000,
  "handoff": null
}
```

## Example task

```json
{
  "id": "task_qmrv5c",
  "projectId": "proj_office_build",
  "sprintId": "sprint_1",
  "title": "Define project & sprint data model",
  "phase": "Planning",
  "role": "product_owner_product_manager",
  "estimateHours": 8,
  "points": 2,
  "ownerId": null,
  "status": "backlog",
  "gates": {},
  "blockedReason": null,
  "decisionId": null,
  "createdAt": 1732400000000,
  "startedAt": null,
  "completedAt": null,
  "dueAt": 1733700000000,
  "deliverable": null,
  "acceptanceStatus": "pending",
  "attachments": []
}
```