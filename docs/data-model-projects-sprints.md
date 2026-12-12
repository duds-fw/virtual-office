<!-- office:board-history-record -->
# Data model: Projects, Sprints, Tasks (Virtual Office)

**Status:** canonical spec (task_qmrv5c) · **Date:** 2026-12-12
**Sources:** `agency.js`, `project-pipeline.js`, `docs/agency-decisions.md` (D1–D7)

Code wins. Fields below are as `createProject`/`createSprint`/`createTask` write them.

## 1. Project (`projects[]`) — `agency.js:1562-1598`

| field | type | notes |
|---|---|---|
| `id` | string | `proj_` + 6 base36 |
| `name` | string | default `Untitled project` |
| `goal` | string | default `''` |
| `client` | string | default `internal` |
| `status` | enum | `registered\|triaged\|planning\|delivering\|acceptance\|done\|cancelled` (`active` is derived, never stored) |
| `acceptanceCriteria` | object[] | `{id,text,met,metBy[],evidence,verifiedAt,verifiedBy[],verifiedRole}` |
| `delivery` | object\|null | null until `acceptance` |
| `budgetHours` | number | default 480 |
| `dueAt` | number\|null | |
| `triagedAt`/`acceptedAt`/`closedAt` | number\|null | |
| `acceptedBy` | matrixRole\|null | |
| `ratified` | boolean | true only when acceptor was `client` |
| `createdAt` | number | |
| `handoff` | object\|null | interoffice; absent on self-delivered projects |
| `cancelReason` | string\|null | absent until cancelled (server route) |
| `legacyStatus` | string | absent unless migrated (`migrateProject`) |

## 2. Sprint (`sprints[]`) — `agency.js:1953-1989`

| field | type | notes |
|---|---|---|
| `id` | string | `sprint_` + 6 base36 |
| `projectId` | string | project must exist |
| `name` | string | default `Sprint N` |
| `goal` | string | default `''` |
| `startDate` | number | now at creation |
| `endDate` | number | `start + days*86400000`, default 14 days |
| `status` | enum | `active\|completed` |
| `createdAt` | number | |
| `completedAt` | number\|null | absent until closed |
| `closedReason` | string\|null | absent until closed |

Opening a sprint completes the incumbent (one active per project). A sprint never outlives its project (P1b).

## 3. Task (`tasks[]`) — `agency.js:2041-2098`

| field | type | notes |
|---|---|---|
| `id` | string | `task_` + 6 base36, minted from project name/title/phase/role |
| `projectId` | string | |
| `sprintId` | string\|null | null when no active sprint; must match project (P5) |
| `title` | string | default `Untitled task` |
| `description` | string | `undefined` if not supplied |
| `phase` | enum | `Planning\|Analysis\|Design\|Development\|Review\|Deployment\|Operations` |
| `role` | matrixRole | executing role |
| `estimateHours` | number | 0.25–200, default 8 |
| `points` | number | `max(1, round(hours/4))` |
| `ownerId` | roster id\|null | null = unstaffed; cleared on phase advance |
| `createdBy` | agent id\|null | |
| `status` | enum | `backlog\|ready\|in_progress\|review\|blocked\|done\|cancelled` |
| `gates` | object | `{gateId:'approved', gateId_by, gateId_byAgent, gateId_at}` |
| `blockedReason` | string\|null | free text; cleared on non-blocked status |
| `decisionId` | string\|null | |
| `createdAt` | number | |
| `startedAt` | number\|null | stamped on `in_progress` |
| `completedAt` | number\|null | stamped on close |
| `dueAt` | number\|null | sprint end or null |
| `deliverable` | object\|null | `{kind,summary,ref,url,at}`; `summary` required to close; `code` needs `ref` |
| `acceptanceStatus` | enum | `pending\|accepted\|changes_requested` |
| `attachments` | object[] | `{kind,name,summary,at}`; max 8; kind `screenshot\|file` |
| `trelloCardId` | string\|null | |
| `trelloBoardId` | string\|null | |
| `slackChannel` | string\|null | |
| `defect`/`defectAt` | bool/number | absent until written; sticky |

Seeded backlog writes a narrower record (16 fields, no `description`/`createdBy`/`deliverable`/`attachments`); `migrateTask` backfills `acceptanceStatus` (and `deliverable` for pre-field closed tasks). Treat absent keys as absent, not empty.

## 4. Relations & ownership

- Project 1—N Sprint (`sprint.projectId`)
- Project 1—N Task (`task.projectId`)
- Sprint 1—N Task (`task.sprintId`); `task.projectId === sprint.projectId` (P5)
- Task → owner via `ownerId` (roster); capability via `role` (matrix role)
- Task → deliverable/evidence via `deliverable`, `attachments`, and `acceptanceCriteria[].metBy` (task ids)
- `task.role` derives from phase via `defaultRoleForPhase` unless explicitly set

## 5. Lifecycle / statuses

- Project: `registered → triaged → planning → delivering → acceptance → done` (or `cancelled`); PO/client accept; ratification only by `client` (P8).
- Sprint: `active → completed`; close keeps tasks; project close/cancel closes active sprints (P1b).
- Task: `backlog → ready → in_progress → review → done` (or `blocked`/`cancelled`); `review` exit constrained; direct `done` from ineligible states refused. Gates: Development needs design approval; Deployment needs security sign-off (`GATES`).
- Acceptance criteria verdicts (`met`/`metBy`) are engine-written only; verifier is the authenticated caller.

## 6. Examples (illustrative)

### Project
```json
{"id":"proj_office_build","name":"Build the Virtual Office","goal":"Ship pipeline end-to-end","client":"internal","status":"delivering","budgetHours":480,"dueAt":null,"triagedAt":1796987000000,"acceptedAt":null,"closedAt":null,"acceptedBy":null,"ratified":false,"createdAt":1796986416295,"acceptanceCriteria":[],"delivery":null,"handoff":null}
```

### Sprint
```json
{"id":"sprint_1","projectId":"proj_office_build","name":"Sprint 1 — Foundation","goal":"Core model + gates","startDate":1796986416295,"endDate":1798196016295,"status":"active","createdAt":1796986416295,"completedAt":null,"closedReason":null}
```

### Task
```json
{"id":"task_qmrv5c","projectId":"proj_office_build","sprintId":"sprint_1","title":"Define project & sprint data model","description":"Document entities and invariants.","phase":"Planning","role":"product_owner_product_manager","estimateHours":8,"points":2,"ownerId":"po","createdBy":"po","status":"ready","gates":{},"blockedReason":null,"decisionId":null,"createdAt":1796986416296,"startedAt":null,"completedAt":null,"dueAt":1798196016295,"deliverable":null,"acceptanceStatus":"pending","attachments":[]}
```
```

Let me count lines. Need check ≤180. Let me use wc.<|end|><|start|><|start|>assistant to=shell<|channel|>analysis <|constrain|>xml<|message|><rfl:parameter name="command">
wc -l /home/opencode/virtual-office/docs/data-model-projects-sprints.md