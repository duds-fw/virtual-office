# Project / Sprint / Task Engine — implemented contract
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

Task: Implement project/sprint/task engine (`se`, Development phase) — re-verified
against the code on 2026-11-09.

Sources: `agency.js`, `project-pipeline.js`; HTTP wiring in `server.js`.
Citations are `file:line` against the current sources.

## 1. State container

`state/agency.json` (`agency.js:22`) is loaded into a single in-memory `db`
with collections `projects`, `sprints`, `tasks`, `escalations`, `decisions`,
`standups`, `activity`, plus `agentSessions` and `createdAt`
(`defaultDb`, `agency.js:443`). `load()` (`agency.js:527`) refreshes from disk
when the file's size/mtime changes; the first load runs `migrateLegacyState`
once (`agency.js:543-546`). Reads never write (`F-17`): `metrics()`
(`agency.js:2170`) and `state()` (`agency.js:2306`) derive escalation levels in
memory only.

## 2. Project record (`createProject`, `agency.js:1090`)

`id`, `name` (default `Untitled project`), `goal`, `client` (default
`internal`), `status` (default `registered`), `acceptanceCriteria: []`,
`delivery: null`, `budgetHours` (default 480), `dueAt` (null/Number),
`triagedAt`, `acceptedAt`, `closedAt`, `acceptedBy`, `ratified` (boolean),
`createdAt`, `handoff` (null or an interoffice record). A `handoff` argument
must name a known partner (`HANDOFF_OFFICES`, `agency.js:971`); the record is
built by `newHandoff` (`agency.js:1010`) and advanced by `recordHandoff`
(`agency.js:1041`) through the handoff states in `agency.js:985-1007`.

Stage changes go through `transitionProject` (`agency.js:1139`), which asks
`pipeline.canTransition` (`project-pipeline.js:256`) and refuses the move
whole when the verdict is not ok.

## 3. Sprint record (`createSprint`, `closeSprint`, `agency.js:1375`, `agency.js:1417`)

`id`, `projectId`, `name` (default `Sprint N`), `goal`, `startDate`, `endDate`
(`now + days*24h`, default 14 days), `status` (`active`/`completed`),
`createdAt`, `completedAt`, `closedReason` (on explicit close). Opening a
sprint closes any prior active sprint for that project (`agency.js:1387-1392`);
a sprint cannot be opened for a project still `registered`/`triaged` (`P1`,
`agency.js:1382-1384`). `closeSprint` refuses a sprint that is not active
(`sprint_not_active`).

## 4. Task record (`createTask`, `agency.js:1434`)

`id`, `projectId`, `sprintId`, `title`, `description`, `phase` (default
`Planning`), `role` (matrix role), `estimateHours` (default 8), `points`
(`max(1, round(hours/4))`, `agency.js:799`), `ownerId`, `createdBy`, `status`
(`backlog`), `gates: {}`, `blockedReason`, `createdAt`, `startedAt`,
`completedAt`, `dueAt` (sprint end or null), `deliverable: null`,
`acceptanceStatus: 'pending'`, `attachments: []`.

Phases (`agency.js:85`): `Planning Analysis Design Development Review
Deployment Operations`. Default role per phase is `PHASE_ROLE`
(`agency.js:97`); only a role eligible for the phase may own a task
(`roleEligibleForPhase`, `agency.js:815`; refused as `role_not_eligible`).

## 5. Project pipeline (`project-pipeline.js`)

Stages: `registered triaged planning delivering acceptance done`, plus
`cancelled`; `done`/`cancelled` are terminal (`project-pipeline.js:18-26`).

Legal transitions (`PROJECT_TRANSITIONS`, `project-pipeline.js:37`):
- `registered -> triaged, cancelled`
- `triaged -> planning, cancelled`
- `planning -> delivering, cancelled`
- `delivering -> acceptance, cancelled`
- `acceptance -> done, planning, cancelled`

`active` is a derived alias for `planning`/`delivering` and is never stored
(`isActiveAlias`, `project-pipeline.js:69`); migration maps legacy
`active -> delivering`. `migrateProject` (`project-pipeline.js:385`) also
normalises unknown statuses to `registered` (kept as `legacyStatus`),
backfills `delivery/dueAt/.../handoff/ratified`.

## 6. Invariants

- **P1** A project that is `registered`/`triaged` has no active sprint
  (`checkNoActiveSprintBeforePlanning`, `project-pipeline.js:232`;
  `createSprint` refuses).
- **P2** A project may leave `triaged` only with a typed acceptance
  checklist of falsifiable claims (`validateChecklist`,
  `project-pipeline.js:138`; `isFalsifiableCriterion`,
  `project-pipeline.js:100`: one sentence, 12-300 chars, no goal/comparative
  language, names a checkable subject). `normaliseCriterion`
  (`project-pipeline.js:165`) resets every verdict field (`met: false`,
  `metBy: []`, `evidence: null`) — the checklist is a plan, not a
  self-asserted verdict.
- **P3** A task reaches `done` only with a deliverable naming what it
  produced (`advanceTask`, `agency.js:1610-1633`; `checkStatusTransition`,
  `agency.js:1807-1816`); a `code` deliverable also requires `ref` (commit
  SHA). Legacy tasks closed before P3 get a `migrated: true` `record`
  deliverable (`migrateTask`, `project-pipeline.js:429`).
- **P4** A project reaches `done` only when every criterion is `met`, every
  met criterion has non-empty `metBy`, and every referenced task is `done`
  and belongs to the same project (`checkDoneGates`,
  `project-pipeline.js:200`).
- **P7/P8** Only an acceptor may accept (`P8`: `product_owner_product_manager`
  or `client` for projects, `project-pipeline.js:58`; `client`/
  `orchestrator_lead`/`product_owner_product_manager` for the task review
  lane, `agency.js:148`); the accepting role may not have produced the
  evidence (`wouldSelfAccept`, `project-pipeline.js:181`, compares it with the
  `metBy` task roles).
- Acceptance verdicts freeze: a met criterion cannot be re-pointed at new
  evidence and re-verifying after `done` is refused (`criterion_frozen`,
  `agency.js:1260-1276`).
- Requesting changes (`acceptance -> planning`) clears `acceptedAt/by`,
  `ratified`, and resets every criterion to unmet (`agency.js:1178-1186`).

## 7. Acceptance verification (`verifyCriterion`, `agency.js:1251`)

`verifyCriterion(projectId, criterionId, met, evidence, opts)` requires a
caller (`opts.caller`) and refuses without one (`caller_required`); it
requires a non-blank evidence string (<= 2000 chars) when `met === true`;
`metBy` tasks must exist and belong to the project; met criteria record
`verifiedAt`, `verifiedBy` and `verifiedRole` from that caller — the verifier
is never a name in the request body. Server route:
`POST /api/agency/project/:id/verify` (`server.js:3871-3882`).

## 8. Task status lifecycle (`agency.js`)

Statuses: `backlog ready in_progress review blocked done cancelled`
(`STATUSES`, `agency.js:375`). The acceptance lane has only three legal
writes (`STATUS_TRANSITIONS`, `agency.js:401`):
- `in_progress -> review`: `executor_submits`
- `review -> done`: `acceptor_accepts`
- `review -> in_progress`: `changes_requested`

`checkStatusTransition` (`agency.js:1767`) enforces acceptor vs executor
(`isAcceptor`/`isExecutor`, `agency.js:1749-1758`), per-phase gate approval
(`agency.js:1793-1802`), and deliverable presence for `done`; a `done` write
outside the lane is refused as `completion_requires_advance`.
`applyStatusTransition` (`agency.js:1858`) sets `acceptanceStatus` (`pending`
on submit, `accepted` on accept, `changes_requested` when sent back, and
`pending` again when work returns to `in_progress`).

`advanceTask` (`agency.js:1602`) walks pipeline phases: at the last phase it
requires a deliverable (and commit SHA for `code`) then sets `done`;
otherwise it advances to the next phase only if that phase's gate is approved
(`GATES`), updating `phase`/`role`, setting status to `ready` and clearing
`ownerId` (`agency.js:1655-1660`). If the gate is pending, the task becomes
`blocked` (`gate_pending`). Gate approval is via `approveGate`
(`agency.js:1942`).

## 9. Gates (`GATES`, `agency.js:108`)

- `Development`: gate `design_approval`, approver roles `ui_ux_designer`,
  `product_owner_product_manager`.
- `Deployment`: gate `security_signoff`, approver roles `network_and_security`,
  `security_operations_soc`.

A gate record stores `approved` plus `_by`, `_byAgent`, `_at`
(`agency.js:1986-1990`). `approveGate` requires an agent with the `approve`
scope and a role in `approverRoles` (`role_not_approver`).

## 10. Capacity accounting (`agency.js`)

- Estimates must be finite and within `0.25..200` hours (`validEstimate`,
  `agency.js:809`); `assignTask`/`updateTask` reuse this.
- `workload()` (`agency.js:935`) sums `estimateHours` of tasks in
  `OPEN_STATUSES` (`ready`, `in_progress`, `review`, `agency.js:348`) owned by
  an agent against `capacityHours`; reports `loadHours`, `freeHours`,
  `utilization`, plus per-role token state as `tokenToday`, `tokenCapacity`,
  `tokenUtilization`, `tokenExhausted` (from `roleTokenState`,
  `agency.js:189`).
- Role daily token budget defaults to 4 000 000 (`ROLE_TOKEN_BUDGET`,
  `agency.js:168`); `UNLIMITED_TOKEN_ROLES` (orchestrator lead) is uncapped
  (`agency.js:186`). When a role's budget is exhausted, assignment blocks the
  task, records an escalation and a journal event (`agency.js:1494-1509`).
- `dispatchBacklog` (`agency.js:1562`) / `eligibleStaff`
  (`agency.js:876`) assign work by most free capacity first to eligible
  (non-manager, phase-capable, subagent-bearing) agents
  (`agentEligibleForTask`, `agency.js:860`).
- Velocity/lead time/SLA metrics are derived per project/sprint
  (`metrics`, `agency.js:2170`).

## 11. Deliverables and review states

- Project: `delivery` is written when transitioning to `acceptance`
  (`opts.delivery = { summary, items[] }`, `agency.js:1164-1166`), allowed
  from `planning` (the server's `deliver` action first moves
  `planning -> delivering`, `server.js:3129-3133`).
- Task: `deliverable` shape `{ kind, summary, ref, url, at, migrated? }`
  (`updateTask`, `agency.js:2418-2424`); `acceptanceStatus` cycles
  `pending` -> `accepted` (on review accept) or `changes_requested` (on return
  to `in_progress`).
- `updateTask` (`agency.js:2330`) may also set `acceptanceStatus`, but only
  an acceptor may set a verdict other than `pending`, and never the executor's
  own work (`agency.js:2379-2398`); a `phase` change is refused unless it is
  the next phase and its gate is approved (`phase_change_requires_advance`,
  `agency.js:2355-2366`).
- Project `ratified` is set `true` when `actingRole === 'client'` on `done`
  (`agency.js:1171`); owner ratification is required only when scope/budget/
  risk changes (P8).

## 12. Server usage (`server.js`)

Projects: `POST /api/agency/project` (create, `server.js:2944`); `GET
/api/agency/project/:id` (detail, `server.js:2962`); `GET
/api/agency/projects`, `/api/agency/timeline` (`server.js:2978`,
`server.js:2984`); `POST .../:id/triage`, `acceptance-criteria`, `handoff`,
`plan`, `deliver`, `verify`, `accept`, `ratify`, `cancel` (`server.js:3049`,
`3078`, `3092`, `3100`, `3110`, `3140`, `3149`, `3163`, `3174`).

Sprints: `POST /api/agency/sprint` (`server.js:2904`), `POST
/api/agency/sprint/:id/close` (`server.js:2920`).

Tasks: `POST /api/agency/task` (create and auto-assign unless `assign:false`,
`server.js:2733`), `POST /api/agency/assign` (`server.js:2747`), `POST
/api/agency/advance` (`server.js:2762`), `POST /api/agency/approve`
(`server.js:2778`), `POST /api/agency/task/:id/status`
(`server.js:2865`), `PATCH /api/agency/task/:id` (`server.js:2846`), `DELETE
/api/agency/task/:id` (cancel, `server.js:2841`), `GET
/api/agency/task/:id/attachment/:name` (`server.js:2807`).

The state endpoint returns `phases`, `gates`, `escalationPath`, `projects`,
`sprints`, `tasks`, `roster` (workload), `escalations`, `activity`, `metrics`
and `standup` (`agency.js:2310-2326`). All rules live in
`agency.js`/`project-pipeline.js`; routes only translate HTTP bodies into
these calls and report `{ ok, reason, errors }` verbatim.

## 13. Migration on load (`migrateLegacyState`, `agency.js:599`; `migrateRoleDerivation`, `agency.js:572`)

Repairs old state: project `active -> delivering`, unknown statuses to
`registered` with `legacyStatus`; task roles re-derived if unstaffable; task
`acceptanceStatus` backfilled to `pending`; closed tasks without a
deliverable get an honest `migrated` deliverable. Runs once per process
(`migrated` flag, `agency.js:439`).

## Re-verification 2026-11-09

- Re-checked project/sprint/task engine behavior against agency.js and project-pipeline.js; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; implementation consistent with documented contract.

## Re-verification 2026-11-09 (task_wjb0gl)

- Re-checked the state container and load/migration path against `agency.js` (`defaultDb`, `load`, `migrateLegacyState`); behaviour matches, no change.
- Re-checked the project record and `transitionProject` against `agency.js` and `project-pipeline.js`; field names and defaults match, no change.
- Re-checked the sprint record, `createSprint` and `closeSprint` against `agency.js`; matches, including the P1 refusal and the 14-day default.
- Re-checked the task record, `createTask`, `pointsFor` and phase/role eligibility against `agency.js`; matches.
- Re-checked the project pipeline stages, `PROJECT_TRANSITIONS`, `isActiveAlias` and `migrateProject` against `project-pipeline.js`; matches.
- Re-checked invariants P1-P4, P7/P8, the criterion freeze and the request-changes path against `project-pipeline.js` and `agency.js`; matches.
- Re-checked `verifyCriterion` and the `verify` route against `agency.js`/`server.js`; matches, evidence limit and project ownership of `metBy` confirmed.
- Re-checked the task status lifecycle (`STATUSES`, `STATUS_TRANSITIONS`, `checkStatusTransition`, `applyStatusTransition`, `advanceTask`) against `agency.js`; matches.
- Re-checked `GATES` and `approveGate` against `agency.js`; gate ids, approver roles and the `_by`/`_byAgent`/`_at` record match.
- Re-checked capacity accounting (`validEstimate`, `workload`, `roleTokenState`, `ROLE_TOKEN_BUDGET`, `dispatchBacklog`) against `agency.js`; behaviour matches.
- Re-checked deliverable and review-state rules (`updateTask`, `transitionProject`, `ratified`) against `agency.js`; matches.
- Re-checked the HTTP routes for projects, sprints and tasks against `server.js`; matches, with corrections listed below.
- Re-checked the on-load migration against `agency.js` and `project-pipeline.js`; matches.
- Drift found and corrected: the state payload was documented as returning `standups`, but `state()` returns a single `standup` key (`agency.js:2325`); the route list omitted the task create/assign/advance/approve/status routes and the attachment and cancel routes; `workload()`'s token fields are `tokenToday`/`tokenCapacity`/`tokenUtilization`/`tokenExhausted` (not a nested `roleTokenState`); `advanceTask` clears `ownerId` when it advances a phase; `updateTask`'s acceptance-status and phase-change rules were undocumented. The doc now also carries `file:line` citations throughout.
- Verification commands:
  - node tools/agency_rules_test.js — 88 passed, 0 failed
  - node tools/agency_transition_test.js — 65 passed, 0 failed
  - node tools/project_pipeline_test.js — 104 passed, 0 failed
  - node tools/sop-consistency-check.js — 307 passed, 0 failed
