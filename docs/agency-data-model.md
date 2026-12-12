# Project & Sprint Data Model

Owner: Product Owner (`product_owner_product_manager`). Source of truth: `agency.js`, `project-pipeline.js`. Persisted in `state/agency.json` (atomic tmp+rename; merged on concurrent writes by `load()`/`save()`).

## Persistence (brief)
- `load()` reads `state/agency.json` if unchanged (size/mtime), else reparses and runs pipeline migrations; bad/absent file yields seeded defaults then saved. (`agency.js`)
- `save()` writes `agency.json.tmp`, fsyncs, renames, updates fingerprint; if disk changed, merges before write. (`agency.js`)
- Seed creates one project (`proj_office_build`, status `delivering`) + one sprint (`sprint_1`) + backlog tasks. (`agency.js`)

## Relationships
- `Project` 1—n `Sprint` by `sprint.projectId`.
- `Project` 1—n `Task` by `task.projectId`. `Task.sprintId` is optional but, if set, must reference a sprint with the same `projectId` (else `sprint_project_mismatch`).
- Tasks default to the project’s active sprint when `sprintId` omitted; if none, `sprintId` may be null. (`agency.js:createTask`, `createSprint`, `activeSprint`)
- A sprint never outlives its project (P1/P1b); a closed project takes no new work.

## Project (`projects[]`)
Created via `createProject` (defaults: `name="Untitled project"`, `client="internal"`, `budgetHours=480`, `status="registered"`, `acceptanceCriteria=[]`, `delivery=null`, `dueAt=null`). (`agency.js`)

**Fields (key):**
- `id` (string, `proj_…`)
- `name`, `goal`, `client` (string)
- `status` (enum): `registered | triaged | planning | delivering | acceptance | done | cancelled`
  - `active` is a derived alias for `planning|delivering`, never stored. (`design-project-pipeline.md` §4)
- `acceptanceCriteria[]` — typed checklist (P2); see below.
- `delivery` (object|null) — stored verbatim on entering `acceptance` if provided (`opts.delivery`); shape caller-defined at write time (e.g. `{summary, items[]}`).
- `budgetHours` (number, default 480), `dueAt` (number|null, ms)
- `triagedAt`, `acceptedAt`, `closedAt`, `createdAt` (number|null, ms)
- `acceptedBy` (matrixRole|null), `ratified` (boolean) — set on `done` (`ratified` true if accepted by `client`)
- `cancelReason` (string|null) — absent until the project is cancelled via the cancel route; records the reason given.
- `legacyStatus` (string) — absent unless repaired by `migrateProject`; holds the status a record carried before migration (never discarded).
- `handoff` (object|null, optional interoffice). If present: `{to, state, partnerProjectId, proposalMessageId, sentAt, deliveryMessageId, deliveredAt, decision, decidedAt, decidedBy, note, evidence, verdictSentAt, createdAt}`. `to ∈ {harbor}`. `state ∈ {requested,proposed,delivered,accepted,rework_requested,rejected}`.

**`acceptanceCriteria[]` entry shape** (normalized by `project-pipeline.normaliseCriterion`; verdict fields written by `verifyCriterion`):
```json
{
  "id": "ac_1",
  "text": "falsifiable single claim",
  "met": false,
  "metBy": ["task_id"],
  "evidence": null,
  "verifiedBy": [],
  "verifiedRole": null,
  "verifiedAt": null
}
```
Notes:
- `normaliseCriterion` resets verdict fields; caller-supplied `met` is ignored (checklist is a plan, verdict is separate). `verifiedAt` is not part of the normalised shape — it is absent until `verifyCriterion` writes it.
- Checklist writes: `setAcceptanceCriteria` replaces after validation; `mergeAcceptanceCriteria` keeps verified entries and appends new ids; `writeAcceptanceCriteria` allowed only to acceptor roles (`product_owner_product_manager`, `client`, `orchestrator_lead`) else `acceptor_not_authorised`. Merge behavior: if caller omits `merge`, merges when any criterion already has `verifiedAt`, else replaces (replacement clears verdicts).
- `verifyCriterion(projectId, criterionId, met, evidence, opts)`: requires authenticated `opts.caller`; cannot verify after project `done`; if `met===true` requires non-empty `evidence` (≤2000 chars); optional `opts.metBy` must reference only this project’s tasks. On verify sets `met`, `evidence`, `metBy`, `verifiedAt`, `verifiedBy` (from caller id/kind), `verifiedRole`. Re-verifying a met+verified criterion as met again is frozen (`criterion_frozen`). Clearing to unmet resets verification fields.
- Leaving `acceptance` back to `planning` clears verdicts (`met=false`, `evidence=null`, `verifiedAt/By/Role` cleared). (`agency.js`)

## Sprint (`sprints[]`)
Created via `createSprint({projectId, name, goal, days})`. Defaults: `name="Sprint N"`, `days=14`, `status="active"`, `startDate=now`, `endDate=startDate+days*86400000`.

**Fields:**
- `id` (string, `sprint_…`), `projectId`
- `name`, `goal` (string)
- `startDate`, `endDate` (number, ms)
- `status`: `active | completed`
- `createdAt` (ms), `completedAt` (ms|null, absent until closed), `closedReason` (string|null, absent until closed; set on explicit/auto close)

Rules (P1/P1b): cannot create a sprint for a project in `registered`/`triaged` or for `done`/`cancelled` projects (`illegal_project_transition`). Opening a new sprint for the same project completes any prior active sprint. `closeSprint` sets `completed` (requires `active`). When a project moves to `done`/`cancelled`, active sprints are closed with reason referencing the project. (`agency.js`)

## Task (`tasks[]`)
Created via `createTask(...)` (engine). Key behaviors: project must exist; `phase` defaults to `Planning` if invalid; `role` validated against roster and phase eligibility; default role from `defaultRoleForPhase` if omitted; `estimateHours` clamped/validated to 0.25–200 (default 8), `points = max(1, round(estimateHours/4))`; `sprintId` defaults to project’s active sprint if not provided, else null (if provided must belong to same project).

**Fields (core):**
- `id` (string, `task_…`), `projectId`, `sprintId` (string|null)
- `title` (string, default `"Untitled task"`), `description` (string|undefined)
- `phase` (enum): `Planning | Analysis | Design | Development | Review | Deployment | Operations`
- `role` (matrixRole string), `estimateHours` (number), `points` (integer)
- `ownerId` (roster id|null), `createdBy` (id|null)
- `status` (enum): `backlog | ready | in_progress | review | blocked | done | cancelled`
- `gates` (object): e.g. `design_approval: 'approved'` plus approver metadata set by `approveGate` (`*_by`, `*_byAgent`, `*_at`)
- `blockedReason` (string|null)
- `deliverable` (object|null): `{ kind, summary, ref, url, at }` (see below). Required to complete task at final phase (P3).
- `acceptanceStatus` (enum): `pending | accepted | changes_requested`
- `acceptanceFeedback` (object|null): `{ reason, at, by }` — set when review is sent back (`changes_requested`); sticky until next submission clears verdict.
- `attachments[]` (object[]): `{ kind, name, summary, at }`, max 8; `kind ∈ {screenshot,file}`; `name` matches `^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$`; `summary` ≤ 280 chars.
- `createdAt`, `startedAt`, `completedAt`, `dueAt` (number|null, ms). `dueAt` set from sprint end when created with a sprint.
- `defect` (boolean), `defectAt` (ms) — absent until written; set when the review lane sends the work back (sticky; not cleared by later acceptance).
- `decisionId` (string|null) — set if a decision is raised for the task.
- `trelloCardId`, `trelloBoardId`, `slackChannel` (optional integration fields).

**Deliverable (`task.deliverable`)**
- Set via `updateTask` patch (validated). `kind` required (non-empty string). `summary` required before closing done in final phase (P3). If `kind === 'code'`, `ref` (commit SHA or resolvable ref) is required and must resolve. Stored as `{kind, summary, ref|null, url|null, at}` (timestamp set on write). A deliverable backfilled by `migrateTask` for a task closed before the field existed additionally carries `migrated: true`.
- `advanceTask` (to final `Operations` phase): requires deliverable with non-empty `summary`; for `code` requires non-empty `ref` and resolvable ref; then sets `status='done'`, `completedAt`, backfills `startedAt` if missing, clears `blockedReason`, resolves escalations.

**Gates/approval (relevant fields)**
- Phase-scoped approvals recorded in `task.gates` by `approveGate` (caller must have `approve` scope and be an approver for that gate/phase). Gates: `Development` → `design_approval` (approvers: `ui_ux_designer`, `product_owner_product_manager`); `Deployment` → `security_signoff` (approvers: `network_and_security`, `security_operations_soc`). Advancing into a gated next phase is blocked (`gate_pending`) until approved. (`agency.js`)

## Key status enums and transitions (brief)
**Project (`project-pipeline.js`):** legal edges include `registered→triaged|cancelled`, `triaged→planning|cancelled`, `planning→delivering|cancelled`, `delivering→acceptance|cancelled`, `acceptance→done|planning|cancelled`, terminal `done/cancelled`. `canTransition` enforces P1 (no active sprint before planning), P2 on leaving triaged to planning (non-empty falsifiable checklist), acceptance/done authorization (PO or client) and P7/P8 checks, plus `checkDoneGates` on `done` (all criteria met, each metBy has done tasks in this project). Moving `acceptance→planning` clears acceptance verdict fields.

**Task:** `backlog→ready` via assignment when eligible/capacity/token budget allow; plain status writes allowed for roles with matrix roles (transition rules enforced by `setTaskStatus`/`applyStatusTransition`). Notable: `in_progress→review` is executor flow into review lane; `review→done` only by acceptor (not executor), requires phase gate approved, deliverable present+valid, ref resolvable (and code ref rules). `review→in_progress` requests changes (sets defect markers). `advanceTask` moves phases (or completes on final phase) with gate checks and deliverable/ref requirements. `cancelTask` removes task/escalations in some paths; status writes to `cancelled` restricted in review contexts by code rules. (`agency.js`)

## Invariants (P1–P9)
- P1: A project in `registered`/`triaged` has no active sprint.
- P1b: A sprint never outlives its project.
- P2: A project leaves `triaged` only if `acceptanceCriteria.length > 0` and every criterion has non-empty falsifiable `text`.
- P3: A task reaches `done` only if `deliverable.summary` is set.
- P4: A project reaches `done` only if every criterion has `met === true`, at least one `metBy` task, and every referenced task is `done`.
- P5: Every task's `projectId` matches its sprint's `projectId`.
- P6: `metrics()` is project-scoped (optional `projectId`, defaults to active project).
- P7: The role that performed a delivery may not accept that delivery.
- P8: Only `product_owner_product_manager` or `client` may accept a project.
- P9: The Orchestrator owns the cross-project delivery timeline.