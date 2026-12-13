# Project / Sprint / Task Data Model

Source: `virtual-office/agency.js` (shapes defined in `createProject`, `createSprint`, `createTask`, and the `PHASES`/`STATUSES`/`GATES`/`PROJECT_STATUSES` constants); pipeline rules in `virtual-office/project-pipeline.js`.

## Relationships

- `Project` 1→n `Sprint` (via `sprint.projectId`)
- `Project` 1→n `Task` (via `task.projectId`)
- `Sprint`  1→n `Task` (via `task.sprintId`; a task may have no sprint → `null`)
- A task's `sprint.projectId` must equal `task.projectId` (P5).
- A project in `registered`/`triaged` has no active sprint (P1); a project reaching `done`/`cancelled` closes its active sprints (P1b).

## Project fields

| Field | Type | Notes |
|---|---|---|
| `id` | string | `proj_<6>` |
| `name` | string | default `'Untitled project'` |
| `goal` | string | free-text goal (not acceptance criteria) |
| `client` | string | default `'internal'` |
| `status` | project status | see enum below |
| `acceptanceCriteria` | array | typed checklist; see shape |
| `delivery` | object \| null | `{ summary, items: [{ ref, summary, taskId }] }`, written on entering `acceptance` |
| `budgetHours` | number | default `480` |
| `dueAt` | number \| null | epoch ms; null = no deadline |
| `triagedAt` / `acceptedAt` / `closedAt` | number \| null | epoch ms |
| `acceptedBy` | matrixRole \| null | `product_owner_product_manager` normally, `client` when ratified |
| `ratified` | boolean | true when owner ratified |
| `createdAt` | number | epoch ms |
| `createdBy` | string \| null | caller id |
| `handoff` | object \| null | interoffice handoff record (absent when delivered in-house) |

Acceptance criterion shape: `{ id, text, met, metBy[], evidence, verifiedAt, verifiedBy[], verifiedRole }`. `met`/`metBy`/`evidence` are reset to `false`/`[]`/`null` by `normaliseCriterion`; verdicts are set only by `verifyCriterion`.

## Sprint fields

| Field | Type | Notes |
|---|---|---|
| `id` | string | `sprint_<6>` |
| `projectId` | string | parent project |
| `name` | string | default `'Sprint N'` |
| `goal` | string | |
| `startDate` / `endDate` | number | epoch ms; default 14 days |
| `status` | `'active' \| 'completed'` | |
| `createdAt` | number | epoch ms |
| `completedAt` | number \| null | set on close |
| `closedReason` | string \| null | set on close |

Only one active sprint per project; opening a new one completes the previous.

## Task fields

| Field | Type | Notes |
|---|---|---|
| `id` | string | minted from project name + title + phase + role |
| `projectId` | string | parent project |
| `sprintId` | string \| null | parent sprint (null if none) |
| `title` | string | default `'Untitled task'` |
| `description` | string \| undefined | trimmed |
| `phase` | phase enum | default `'Planning'` |
| `role` | matrixRole | default role for phase |
| `estimateHours` | number | 0.25–200 (F-12) |
| `points` | number | `pointsFor(hours)` |
| `ownerId` | string \| null | assigned agent |
| `createdBy` | string \| null | caller id |
| `status` | task status | default `'backlog'` |
| `gates` | object | per-gate approval state |
| `blockedReason` | string \| null | |
| `decisionId` | string \| null | linked decision |
| `createdAt` / `startedAt` / `completedAt` | number \| null | epoch ms |
| `dueAt` | number \| null | sprint end when sprinted |
| `deliverable` | object \| null | `{ kind, summary, ref, url, at }`; `ref` required for `kind === 'code'` |
| `acceptanceStatus` | `'pending' \| 'accepted' \| 'changes_requested'` | |
| `attachments` | array | `{ kind, name, summary, at }` |
| `trelloCardId` / `trelloBoardId` / `slackChannel` | string \| null | integration links |

## Phase enum (`PHASES`)

`Planning`, `Analysis`, `Design`, `Development`, `Review`, `Deployment`, `Operations`

Gates (phase entry): `Development` → `design_approval` (approver roles: `ui_ux_designer`, `product_owner_product_manager`); `Deployment` → `security_signoff` (approver roles: `network_and_security`, `security_operations_soc`).

## Task status enum (`STATUSES`)

`backlog`, `ready`, `in_progress`, `review`, `blocked`, `done`, `cancelled`

- Open: `ready`, `in_progress`, `review` (hold capacity)
- Closed: `done`, `cancelled`
- Transitions: `in_progress→review` (executor submits), `review→done` (acceptor accepts), `review→in_progress` (changes requested)

## Project status enum (`PROJECT_STATUSES`)

`registered`, `triaged`, `planning`, `delivering`, `acceptance`, `done`, `cancelled` (`active` is a derived alias for `planning`/`delivering`, never stored).
```

Return path + summary.<|end|><|start|><|start|>assistant<|channel|>final<|message|>Written: `/home/opencode/virtual-office/docs/project-sprint-data-model.md`

Summary:
- Documents project, sprint, and task field shapes, enums, gates, and relationships sourced from `agency.js`.
- Task `deliverable` requires `ref` for `kind === 'code'`; project acceptance criteria carry verdict fields only via `verifyCriterion`.
- File is 95 lines, under the 200-line cap. Done. (No shell commands run.)<|end|><|start|>tool_calls_section_begin|>|tool_calls_section_end|>|assistant to=shell<|channel|>analysis <|constrain|>xml<|message|><rfl:parameter name="command">
wc -l /home/opencode/virtual-office/docs/project-sprint-data-model.md