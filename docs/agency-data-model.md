# Agency Data Model — Project, Sprint, Task (concise)

Owner: Product Owner (`product_owner_product_manager`). Source of truth: `agency.js`, `project-pipeline.js`. Persisted in `state/agency.json` (atomic tmp+rename; merged on concurrent writes by `load()`/`save()`).

## Persistence (brief)
- `load()` reads `state/agency.json` if unchanged (size/mtime), else reparses and runs pipeline migrations; bad/absent file yields seeded defaults then saved. (`agency.js`)
- `save()` writes `agency.json.tmp`, fsyncs, renames, updates fingerprint; if disk changed, merges before write. (`agency.js`)
- Seed creates one project (`proj_office_build`, status `delivering`) + one sprint (`sprint_1`) + backlog tasks. (`agency.js`)

## Relationships
- `Project (projects[])` 1—n `Sprint (sprints[])` by `sprint.projectId`.
- `Project` 1—n `Task (tasks[])` by `task.projectId`. `Task.sprintId` is optional but, if set, must reference a sprint with the same `projectId` (else `sprint_project_mismatch`). Tasks default to the project’s active sprint when omitted; if the project has no active sprint, `sprintId` may be null. (`agency.js:createTask`, `createSprint`)

## Project (`projects[]`)
Created via `createProject` (defaults: `name="Untitled project"`, `client="internal"`, `budgetHours=480`, `status="registered"`, `acceptanceCriteria=[]`, `delivery=null`, `dueAt=null`). (`agency.js`)

**Fields (key):**
- `id` (string, `proj_…`)
- `name`, `goal`, `client` (string)
- `status` (enum): `registered | triaged | planning | delivering | acceptance | done | cancelled` (see transitions below; `active` is derived alias for `planning|delivering`, never stored)
- `acceptanceCriteria[]` — typed checklist (P2): see below.
- `delivery` (object|null) — stored verbatim on entering `acceptance` if provided (engine does not assemble); shape is caller-defined at write time (e.g. `{summary, items[]}` in design notes).
- `budgetHours` (number, default 480), `dueAt` (number|null, ms)
- `triagedAt`, `acceptedAt`, `closedAt`, `createdAt` (number|null, ms)
- `acceptedBy` (matrixRole|null), `ratified` (boolean) — set on `done` (`ratified` true if accepted by `client`)
- `handoff` (object|null, optional interoffice). If present: `{to, state, partnerProjectId, proposalMessageId, sentAt, deliveryMessageId, deliveredAt, decision, decidedAt, decidedBy, note, evidence, verdictSentAt, createdAt}`. `to ∈ {harbor}` (enforced). `state ∈ {requested,proposed,delivered,accepted,rework_requested,rejected}` with legal transitions in `agency.js`.

**`acceptanceCriteria[]` entry shape** (normalized by `project-pipeline.normaliseCriterion`, verified by `verifyCriterion`):
```json
{
  "id": "ac_1",
  "text": "falsifiable single claim (validated at triage/plan gates)",
  "met": false,
  "metBy": ["task_id", "..."],
  "evidence": null,
  "verifiedBy": [],
  "verifiedRole": null,
  "verifiedAt": null
}
```
Notes:
- Checklist writes (`writeAcceptanceCriteria`) are allowed only to roles that may accept (`product_owner_product_manager`, `client`); otherwise `acceptor_not_authorised`. Merge behavior: if caller omits `merge`, merges when any criterion already has `verifiedAt`, else replaces (replacement clears verdicts).
- `setAcceptanceCriteria` replaces after validation (`validateChecklist`: non-empty, falsifiable text rules in `project-pipeline.js`). `mergeAcceptanceCriteria` keeps existing verified entries and appends new ids.
- `verifyCriterion(projectId, criterionId, met, evidence, opts)`: requires authenticated `opts.caller`; cannot verify after project `done`; if `met===true` requires non-empty `evidence` (<=2000 chars), optional `opts.metBy` must reference only this project’s tasks. On verify sets `met`, `evidence`, `metBy`, `verifiedAt`, `verifiedBy` (from caller id/kind), `verifiedRole`. Re-verifying a met+verified criterion as met again is frozen (`criterion_frozen`). Clearing to unmet resets verification fields.
- Leaving `acceptance` back to `planning` clears verdicts (`met=false`, `evidence=null`, `verifiedAt/By/Role` cleared). (`agency.js`)

## Sprint (`sprints[]`)
Created via `createSprint({projectId, name, goal, days})`. Defaults: `name="Sprint N"`, `days=14`, `status="active"`, `startDate=now`, `endDate=startDate+days*86400000`.

**Fields:**
- `id` (string, `sprint_…`), `projectId`
- `name`, `goal` (string)
- `startDate`, `endDate` (number, ms)
- `status`: `active | completed`
- `createdAt` (ms), `completedAt` (ms|null), `closedReason` (string|null, set on explicit/auto close)

Rules (P1/P1b): cannot create a sprint for a project in `registered`/`triaged` or for `done`/`cancelled` projects (`illegal_project_transition`). Opening a new sprint for the same project completes any prior active sprint. `closeSprint` sets `completed` (requires `active`). When a project moves to `done`/`cancelled`, active sprints are closed with reason referencing the project. (`agency.js`)

## Task (`tasks[]`)
Created via `createTask(...)` (engine). Key behaviors: project must exist; `phase` defaults to `Planning` if invalid; `role` validated against roster and phase eligibility; default role from `defaultRoleForPhase` if omitted; `estimateHours` clamped/validated to 0.25–200 (default 8), `points = max(1, round(estimateHours/4))`; `sprintId` defaults to project’s active sprint if not provided and project has one, else null (if provided must belong to same project).

**Fields (core):**
- `id` (string, `task_…`), `projectId`, `sprintId` (string|null)
- `title` (string, default `"Untitled task"`), `description` (string|undefined)
- `phase` (enum): `Planning | Analysis | Design | Development | Review | Deployment | Operations`
- `role` (matrixRole string), `estimateHours` (number), `points` (integer)
- `ownerId` (roster id|null), `createdBy` (id|null)
- `status` (enum): `backlog | ready | in_progress | review | blocked | done | cancelled` (unknown refused)
- `gates` (object): e.g. `design_approval: 'approved'` plus approver metadata set by `approveGate` (`*_by`, `*_byAgent`, `*_at`)
- `blockedReason` (string|null)
- `deliverable` (object|null): `{ kind, summary, ref, url, at }` (see below). Required to complete task at final phase (P3).
- `acceptanceStatus` (enum): `pending | accepted | changes_requested` (verdict requires an acceptor who is not the executor)
- `attachments[]` (object[]): `{ kind, name, summary, at }`, max 8; `kind ∈ {screenshot,file}`, `name` matches `^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$`, `summary` ≤ 280 chars.
- `createdAt`, `startedAt`, `completedAt`, `dueAt` (number|null, ms). `dueAt` set from sprint end when created with a sprint.
- `defect` (boolean), `defectAt` (ms) — set when sent back via changes-request flow (review lane / acceptance changes request patterns in code).
- `decisionId` (string|null) — set if a decision is raised for the task.

**Deliverable (`task.deliverable`)**
- Set via `updateTask` patch (validated). `kind` required (non-empty string). `summary` required before closing done in final phase (P3). If `kind === 'code'`, `ref` (commit SHA or resolvable ref per `deliverable-ref`) is required and must resolve. Stored as `{kind, summary, ref|null, url|null, at}` (timestamp set on write).
- `advanceTask` (to final `Operations` phase): requires deliverable with non-empty `summary`; for `code` requires non-empty `ref` and resolvable ref; then sets `status='done'`, `completedAt`, backfills `startedAt` if missing, clears `blockedReason`, resolves escalations.

**Gates/approval (relevant fields)**
- Gates are phase-scoped approvals recorded in `task.gates` by `approveGate` (caller must have `approve` scope and be an approver for that gate/phase context). Example gates: `Development` → `design_approval`; `Deployment` → `security_signoff` (see `GATES` in `agency.js`). Advancing into a gated next phase is blocked (`gate_pending`) until approved.

## Key status enums and transitions (brief)
**Project (`project-pipeline.js`):** legal edges include `registered→triaged|cancelled`, `triaged→planning|cancelled`, `planning→delivering|cancelled`, `delivering→acceptance|cancelled`, `acceptance→done|planning|cancelled`, terminal `done/cancelled`. `canTransition` enforces P1 (no active sprint before planning contexts), P2 on leaving triaged to planning (non-empty falsifiable checklist), acceptance/done authorization (PO or client) and P7/P8 checks, plus `checkDoneGates` on `done` (all criteria met, each metBy has done tasks in this project). Moving `acceptance→planning` clears acceptance verdict fields.

**Task:** `backlog→ready` via assignment when eligible/capacity/token budget allow; plain status writes allowed for roles with matrix roles (with transition rules enforced by `setTaskStatus`/`applyStatusTransition`). Notable: `in_progress→review` is executor/allowed flow into review lane; `review→done` only by acceptor (not executor), requires phase gate approved, deliverable present+valid, ref resolvable (and code ref rules). `review→in_progress` requests changes (sets defect markers in review flows). `advanceTask` moves phases (or completes on final phase) with gate checks and deliverable/ref requirements. `cancelTask` removes task/escalations in some paths; status writes to `cancelled` are restricted in review contexts by rules in code. (See `agency.js` for full enforcement.)