# Project / Sprint / Task Engine — implemented contract

Sources: `agency.js`, `project-pipeline.js`; HTTP wiring in `server.js`.

## 1. State container

`state/agency.json` is loaded into a single in-memory `db` with collections
`projects`, `sprints`, `tasks`, `escalations`, `decisions`, `standups`,
`activity` (`defaultDb`, `agency.js`). `load()` refreshes from disk when the
file's size/mtime changes; the first load runs `migrateLegacyState` once. Reads
never write (`F-17`); `metrics()`/`state()` derive escalations in memory only.

## 2. Project record (`createProject`, `agency.js`)

`id`, `name`, `goal`, `client` (default `internal`), `status` (default
`registered`), `acceptanceCriteria: []`, `delivery: null`, `budgetHours`
(default 480), `dueAt` (null/Number), `triagedAt`, `acceptedAt`, `closedAt`,
`acceptedBy`, `ratified` (boolean), `createdAt`, `handoff` (null or an
interoffice record).

## 3. Sprint record (`createSprint`, `closeSprint`, `agency.js`)

`id`, `projectId`, `name`, `goal`, `startDate`, `endDate`
(`now + days*24h`, default 14 days), `status` (`active`/`completed`),
`createdAt`, `completedAt`, `closedReason` (on explicit close).
Opening a sprint closes any prior active sprint for that project; a sprint
cannot be opened for a project still `registered`/`triaged` (`P1`).

## 4. Task record (`createTask`, `agency.js`)

`id`, `projectId`, `sprintId`, `title`, `description`, `phase`
(default `Planning`), `role` (matrix role), `estimateHours`,
`points` (`max(1, round(hours/4))`), `ownerId`, `createdBy`, `status`
(`backlog`), `gates: {}`, `blockedReason`, `createdAt`, `startedAt`,
`completedAt`, `dueAt` (sprint end or null), `deliverable: null`,
`acceptanceStatus: 'pending'`, `attachments: []`.

Phases (`agency.js`): `Planning Analysis Design Development Review Deployment
Operations`. Default role per phase is `PHASE_ROLE`; only a role eligible for
the phase may own a task.

## 5. Project pipeline (project-pipeline.js)

Stages: `registered triaged planning delivering acceptance done`, plus
`cancelled`; `done`/`cancelled` are terminal.

Legal transitions (`PROJECT_TRANSITIONS`):
- `registered -> triaged, cancelled`
- `triaged -> planning, cancelled`
- `planning -> delivering, cancelled`
- `delivering -> acceptance, cancelled`
- `acceptance -> done, planning, cancelled`

`active` is a derived alias for `planning`/`delivering` and is never stored
(`isActiveAlias`); migration maps legacy `active -> delivering`. `migrateProject`
also normalises unknown statuses to `registered` (kept as `legacyStatus`),
backfills `delivery/dueAt/.../handoff/ratified`.

## 6. Invariants

- **P1** A project that is `registered`/`triaged` has no active sprint
  (`checkNoActiveSprintBeforePlanning`; `createSprint` refuses).
- **P2** A project may leave `triaged` only with a typed acceptance
  checklist of falsifiable claims (`validateChecklist`,
  `isFalsifiableCriterion`; one sentence, 12-300 chars, no goal/comparative
  language, names a checkable subject). `normaliseCriterion` resets every
  verdict field (`met: false`, `metBy: []`, `evidence: null`) — the checklist
  is a plan, not a self-asserted verdict.
- **P3** A task reaches `done` only with a deliverable naming what it
  produced (`advanceTask`, `checkStatusTransition`); a `code` deliverable also
  requires `ref` (commit SHA). Legacy tasks closed before P3 get a
  `migrated: true` `record` deliverable (`migrateTask`).
- **P4** A project reaches `done` only when every criterion is `met`, every met
  criterion has non-empty `metBy`, and every referenced task is `done` and
  belongs to the same project (`checkDoneGates`).
- **P7/P8** Only an acceptor may accept (`P8`: `product_owner_product_manager`
  or `client` for projects; `client`/`orchestrator_lead`/`product_owner_product_manager`
  for the task review lane); the accepting role may not have produced the
  evidence (`wouldSelfAccept` compares it with the `metBy` task roles).
- Acceptance verdicts freeze: a met criterion cannot be re-pointed at new
  evidence; re-verifying after `done` is refused (`criterion_frozen`).
- Requesting changes (`acceptance -> planning`) clears `acceptedAt/by`,
  `ratified`, and resets every criterion to unmet.

## 7. Acceptance verification (`verifyCriterion`, `agency.js`)

`verifyCriterion(projectId, criterionId, met, evidence, opts)` requires a
non-blank evidence string (<= 2000 chars) when `met === true`; `metBy` tasks
must exist and belong to the project; met criteria record `verifiedAt` and
`verifiedBy`. Server route: `POST /api/agency/project/:id/verify`.

## 8. Task status lifecycle (`agency.js`)

Statuses: `backlog ready in_progress review blocked done cancelled`
(`STATUSES`). The acceptance lane has only three legal writes
(`STATUS_TRANSITIONS`):
- `in_progress -> review`: `executor_submits`
- `review -> done`: `acceptor_accepts`
- `review -> in_progress`: `changes_requested`

`checkStatusTransition` enforces acceptor vs executor, per-phase gate approval,
and deliverable presence for `done`. `applyStatusTransition` sets
`acceptanceStatus` (`pending` on submit, `accepted` on accept,
`changes_requested` when sent back).

`advanceTask` walks pipeline phases: at the last phase it requires a
deliverable (and commit SHA for `code`) then sets `done`; otherwise it advances
to the next phase only if that phase's gate is approved (`GATES`), updating
`phase`/`role` and setting status to `ready`. If the gate is pending, the task
becomes `blocked` (`gate_pending`). Gate approval is via `approveGate`.

## 9. Gates (`GATES`, `agency.js`)

- `Development`: gate `design_approval`, approver roles `ui_ux_designer`,
  `product_owner_product_manager`.
- `Deployment`: gate `security_signoff`, approver roles `network_and_security`,
  `security_operations_soc`.

A gate record stores `approved`, `_by`, `_byAgent`, `_at`. `approveGate`
requires an agent with the `approve` scope and a role in `approverRoles`.

## 10. Capacity accounting (`agency.js`)

- Estimates must be finite and within `0.25..200` hours (`validEstimate`);
  `assignTask`/`updateTask` reuse this.
- `workload()` sums `estimateHours` of tasks in `OPEN_STATUSES` (`ready`,
  `in_progress`, `review`) owned by an agent against `capacityHours`;
  reports `loadHours`, `freeHours`, `utilization`, plus per-role token
  state (`roleTokenState`: used/capacity/exhausted).
- Role daily token budget defaults to 4 000 000 (`ROLE_TOKEN_BUDGET`);
  `UNLIMITED_TOKEN_ROLES` (orchestrator lead) is uncapped. When a role's
  budget is exhausted, assignment blocks the task, records an escalation and
  journal event.
- `dispatchBacklog`/`eligibleStaff` assign work by most free capacity first
  to eligible (non-manager, phase-capable, subagent-bearing) agents.
- Velocity/lead time/SLA metrics are derived per project/sprint
  (`metrics`).

## 11. Deliverables and review states

- Project: `delivery` is written when transitioning to `acceptance`
  (`opts.delivery = { summary, items[] }`), allowed from `planning` (server's
  `deliver` action first moves `planning -> delivering`).
- Task: `deliverable` shape `{ kind, summary, ref, url, at, migrated? }`;
  `acceptanceStatus` cycles `pending` -> `accepted` (on review accept) or
  `changes_requested` (on return to `in_progress`).
- Project `ratified` is set `true` when `actingRole === 'client'` on `done`;
  owner ratification is required only when scope/budget/risk changes (P8).

## 12. Server usage (`server.js`)

Routes: `POST /api/agency/project` (create); `GET /api/agency/project/:id`
(detail); `GET /api/agency/projects`, `/timeline`; `POST .../:id/triage`,
`acceptance-criteria`, `handoff`, `plan`, `deliver`, `verify`, `accept`,
`ratify`, `cancel`. Sprints: `POST /api/agency/sprint` (+ `close`). Tasks
via `/api/agency/task/:id` (status/PATCH). The state endpoint returns
`projects`, `sprints`, `tasks`, `roster` (workload), `metrics`, `standups`.
All rules live in `agency.js`/`project-pipeline.js`; routes only translate
HTTP bodies into these calls and report `{ ok, reason, errors }` verbatim.

## 13. Migration on load (`migrateLegacyState`, `migrateRoleDerivation`)

Repairs old state: project `active -> delivering`, unknown statuses to
`registered` with `legacyStatus`; task roles re-derived if unstaffable; task
`acceptanceStatus` backfilled to `pending`; closed tasks without a
deliverable get an honest `migrated` deliverable. Runs once per process.

## Re-verification 2026-11-09 (task_lsf9qm)

- Re-checked project/sprint/task engine behavior against agency.js and project-pipeline.js; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; implementation consistent with documented contract.