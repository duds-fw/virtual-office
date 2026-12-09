# Project & Sprint Data Model

Owner: Product Owner (`product_owner_product_manager`). Source of truth: `agency.js`, `project-pipeline.js`. Persisted in `state/agency.json` (atomic tmp+rename; merged on concurrent writes by `load()`/`save()`). Server owns the file while running — do not hand-edit under a live server.

## 1. Current data model in code

- State shape: `{ projects[], sprints[], tasks[], escalations[], decisions[], standups[], activity[], lessons[], agentSessions{}, createdAt }` (`agency.js:defaultDb`, `MERGE_TARGETS`).
- `Project` (`projects[]`) is created by `createProject()` with status `registered`; a sprint is created by `createSprint()`; a task by `createTask()`.
- Relationships: Project 1—n Sprint (`sprint.projectId`); Project 1—n Task (`task.projectId`); Task.sprintId optional but, if set, must reference a sprint with the same `projectId` (`sprint_project_mismatch`).
- `activeSprint(projectId)` returns only a sprint with `status === 'active'`.
- Migration runs on every read (`migrateLegacyState`): maps legacy `active` → `delivering`, fills missing fields, preserves unknown statuses as `legacyStatus`.

## 2. Proposed canonical fields

### Project (`projects[]`)

| Field | Type | Req/Opt | Default | Notes |
|---|---|---|---|---|
| `id` | string | required | generated `proj_<6>` | unique |
| `name` | string | required | `'Untitled project'` | |
| `goal` | string | required | `''` | goals that are not falsifiable belong here (P2) |
| `client` | string | required | `'internal'` | |
| `status` | enum | required | `'registered'` | `registered \| triaged \| planning \| delivering \| acceptance \| done \| cancelled`; `active` is derived, never stored |
| `acceptanceCriteria` | array | required | `[]` | typed checklist; required non-empty before leaving `triaged` (P2) |
| `delivery` | object\|null | optional | `null` | written on entering `acceptance`; shape `{ summary, items[] }`, items `{ ref, summary, taskId }` |
| `budgetHours` | number | required | `480` | |
| `dueAt` | number\|null | optional | `null` | ms epoch |
| `triagedAt` | number\|null | optional | `null` | set on `→ triaged` |
| `acceptedAt` | number\|null | optional | `null` | set on `→ done` |
| `closedAt` | number\|null | optional | `null` | set on `done`/`cancelled` |
| `acceptedBy` | matrixRole\|null | optional | `null` | set on `done` |
| `ratified` | boolean | required | `false` | true when accepted by `client` |
| `createdAt` | number | required | `Date.now()` | ms epoch |
| `handoff` | object\|null | optional | `null` | interoffice record; shape `{ to, state, partnerProjectId, proposalMessageId, sentAt, deliveryMessageId, deliveredAt, decision, decidedAt, decidedBy, note, evidence, verdictSentAt, createdAt }`; `to ∈ {harbor}` |
| `legacyStatus` | string | optional | absent | present only after migration of an unknown status |

Acceptance criterion entry (normalized by `project-pipeline.normaliseCriterion`):

```json
{ "id": "ac_1", "text": "falsifiable single claim", "met": false, "metBy": [], "evidence": null,
  "verifiedBy": [], "verifiedRole": null, "verifiedAt": null }
```

Verdict fields (`met`, `metBy`, `evidence`, `verified*`) are written only by `verifyCriterion`; caller-supplied `met` is ignored at normalise time.

### Sprint (`sprints[]`)

| Field | Type | Req/Opt | Default | Notes |
|---|---|---|---|---|
| `id` | string | required | generated `sprint_<6>` | unique |
| `projectId` | string | required | from input or first project | must reference an existing project |
| `name` | string | required | `` `Sprint N` `` | |
| `goal` | string | required | `''` | |
| `startDate` | number | required | `Date.now()` | ms epoch |
| `endDate` | number | required | `startDate + days*86400000` | ms epoch |
| `status` | enum | required | `'active'` | `active \| completed` |
| `createdAt` | number | required | `Date.now()` | ms epoch |
| `completedAt` | number\|null | optional | absent until closed | ms epoch |
| `closedReason` | string\|null | optional | absent until closed | reason on explicit/auto close |

### Task (`tasks[]`) — summary

Core fields: `id`, `projectId`, `sprintId` (string\|null), `title`, `description` (string\|undefined), `phase` (enum of `PHASES`), `role` (matrixRole), `estimateHours` (0.25–200, default 8), `points` (integer, `max(1, round(hours/4))`), `ownerId` (roster id\|null), `createdBy` (id\|null), `status` (`backlog \| ready \| in_progress \| review \| blocked \| done \| cancelled`), `gates` (object), `blockedReason` (string\|null), `decisionId` (string\|null), `createdAt/startedAt/completedAt/dueAt` (number\|null), `deliverable` (object\|null), `acceptanceStatus` (`pending \| accepted \| changes_requested`), `attachments[]` (max 8), integration fields `trelloCardId`, `trelloBoardId`, `slackChannel`. `deliverable` required before `done` (P3); for `kind === 'code'`, `ref` must carry a commit SHA or resolvable ref.

## 3. Invariants

- P1: A project in `registered`/`triaged` has no active sprint.
- P1b: A sprint never outlives its project (closed on `done`/`cancelled`).
- P2: A project leaves `triaged` only if `acceptanceCriteria.length > 0` and every criterion has non-empty falsifiable `text`.
- P3: A task reaches `done` only if `deliverable.summary` is set.
- P4: A project reaches `done` only if every criterion `met === true`, at least one `metBy`, and every referenced task is `done`.
- P5: Every task's `projectId` matches its sprint's `projectId`.
- P6: `metrics()` is project-scoped (optional `projectId`).
- P7: The delivery role may not accept that delivery.
- P8: Only `product_owner_product_manager` or `client` may accept.
- P9: The Orchestrator owns the cross-project delivery timeline.

Legal project transitions: `registered→triaged|cancelled`, `triaged→planning|cancelled`, `planning→delivering|cancelled`, `delivering→acceptance|cancelled`, `acceptance→done|planning|cancelled`; terminal `done`/`cancelled`.

## 4. Migration / compat notes

- `migrateProject()` (`project-pipeline.js`): `active` → `delivering`; unknown status → `registered` with original preserved in `legacyStatus` (never discarded); missing fields backfilled (`acceptanceCriteria`, `delivery`, `dueAt`, `triagedAt`, `acceptedAt`, `closedAt`, `acceptedBy`, `ratified`, `handoff`).
- `migrateTask()`: backfills `acceptanceStatus='pending'`; for a task already `done` with no `deliverable`, backfills a `migrated: true` deliverable recording that no deliverable was recorded at the time (does not invent one).
- `migrateLegacyState()` applies both to every loaded state and saves only if changed; idempotent.
- `migrateRoleDerivation()` re-derives role for non-closed tasks whose role no agent can hold; closed tasks keep their role.
- `active` remains a derived alias (`planning`/`delivering`) for readers; never stored.

## 5. Acceptance checks (falsifiable)

- `createProject()` returns a record whose `status === 'registered'` and `acceptanceCriteria === []` and `delivery === null`.
- `isProjectStatus('active')` is `false` (derived alias only).
- `createSprint()` for a project in `registered`/`triaged`/`done`/`cancelled` returns `{ ok: false, reason: 'illegal_project_transition' }`.
- `migrateProject({ status: 'active' })` sets `status === 'delivering'` and returns `changed === true`.
- `migrateProject({ status: 'foo' })` sets `status === 'registered'` and `legacyStatus === 'foo'`.
- `normaliseCriterion({ text: '...' })` returns `met === false`, `metBy === []`, `evidence === null` regardless of caller input.
- `validateChecklist([])` returns `{ ok: false, reason: 'no_acceptance_criteria' }`.
- `checkDoneGates(project, tasksById)` returns `{ ok: false }` when any criterion has `met !== true` or `metBy` empty or references a non-done task.
- `transitionProject(id, 'done', { actingRole })` requires `actingRole ∈ {product_owner_product_manager, client}` else `acceptor_not_authorised`.
- `activeSprint(closedProjectId)` returns `null`.