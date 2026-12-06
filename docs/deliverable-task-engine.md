# Deliverable: Project / Sprint / Task Engine

## Scope (confirmed in code)
- **Projects**: create + list + stage-machine transitions (register→triaged→planning→delivering→acceptance→done/cancelled), with checklist/acceptance guards and handoff record.
- **Sprints**: create (one active sprint per project) + explicit close; active sprints closed when project closes.
- **Tasks**: create/assign/update/cancel/status/advance/approve; deterministic IDs; role/phase/estimate validation; deliverable + ref rules; review lane; gate enforcement; capacity enforcement (hours + per-role daily token budget).

## Key implementation anchors

### `virtual-office/project-pipeline.js` (rules, pure)
- Status/order/transitions: `PROJECT_STATUSES`, `PROJECT_TRANSITIONS`, `PROJECT_STAGE_ORDER` (L18-L55).
- Transition legality + guards (P1/P2/P4/P7/P8, self-acceptance, delivery/verification checks): `isLegalTransition` (L77), `validateChecklist`/`normaliseCriterion` (L138/L165), `acceptanceRefusal` (L239), `checkDoneGates` (L288), `checkNoActiveSprintBeforePlanning` (L320), `canTransition` (L344), `projectProgress` (L410).
- Legacy migration: `migrateProject` (L453), `migrateTask` (L497).

### `virtual-office/agency.js` (stateful engine)
- Gates/phases/roles/capacity constants: `GATES` (L141), `PHASES`/role maps (L~300+), `ROLE_TOKEN_BUDGET`/`roleTokenState` (L202-L257), `STATUSES`/`STATUS_TONES`/`STATUS_TRANSITIONS` (L433-L464), estimate bounds (L466).
- Projects: `createProject` (L1510) creates `registered` project; `transitionProject` (L1559) checks `pipeline.canTransition` then applies timestamps/close-sprints/reset-on-changes-requested; `closeProjectSprints` (L1974); `listProjects` (L1878) returns progress via `pipeline.projectProgress`.
- Sprints: `createSprint` (L1901) validates project, blocks before planning (P1) and on closed projects, closes prior active sprint for project, creates active sprint; `closeSprint` (L1948).
- Tasks: `createTask` (L1989) validates project/phase/role/estimate, enforces sprint-project match, mints deterministic id (`task-id`), defaults backlog. `assignTask` (L2057) blocks on exhausted role token budget (day-scoped) and insufficient agent hours, else assigns/marks ready. `dispatchBacklog` (L2133) auto-staffs oldest backlog tasks by free capacity.
- Task transitions/gates: `advanceTask` (L2173) authority check, deliverable+code-ref check on completion, gate-pending block, phase advance/role handoff; `checkStatusTransition`/`applyStatusTransition` (L2446/L2568) enforce review lane, acceptor/non-self-accept rules, gate-approved-on-gated-phase, deliverable/ref checks; `setTaskStatus` (L2593) applies checked transition + activity/escalation/session updates.
- Gate approval: `approveGate` (L2682) requires `approve` scope, validates gate for current/next gated phase, enforces approver role, records approval metadata.
- Task edits/cancel: `updateTask` (L3122) validates authority/estimate/capacity/project-sprint match/phase move (next only + gate)/role eligibility, validates deliverable/ref/attachments, applies status transition via same table; `cancelTask` (L3348) authorized delete only when not in_progress/review, removes escalations.

### `virtual-office/server.js` (HTTP surface)
- Task routes: `POST /api/agency/task` create+auto-assign (L3617); `POST /api/agency/assign` (L3631); `POST /api/agency/advance` (L3646); `POST /api/agency/approve` (L3662, enforces approve scope/role match); `GET /api/agency/task/:id/attachment/:name` (L3687); `DELETE/PATCH /api/agency/task/:id` (L3725/L3730); `POST /api/agency/task/:id/status` (L3749).
- Sprint routes: `POST /api/agency/sprint` (L3794); `POST /api/agency/sprint/:id/close` (L3810, orchestrator/client only).
- Project routes: `POST /api/agency/project` create (L3834, requires name+goal); `GET /api/agency/project/:id` (L3851); `GET /api/agency/projects` (L3868); project actions (L3924+) `triage`, `acceptance-criteria|criteria|checklist`, `handoff`, `plan` (creates sprint + transitions), `deliver`, `verify` (caller-authenticated verifier), `accept` (done or request-changes), `ratify` (client only), `cancel`.

## Real gap found
- `POST /api/agency/task` (`server.js` L3617-L3628) does not check `createTask`'s `{ok:false,...}` result; it passes `task.id` to `assignTask` and returns 200, so invalid task creation (unknown project/role/estimate/sprint mismatch) is surfaced as a confusing assignment failure/200 path instead of a clean 4xx error.

## Verification
- Test files covering this area (names only, not run): `virtual-office/tools/project_pipeline_test.js`, `virtual-office/tools/agency_transition_test.js`, `virtual-office/tools/agency_rules_test.js`, `virtual-office/tools/agency_isolation_test.js`, `virtual-office/tools/phase_role_test.js`, `virtual-office/tools/task_authority_test.js`, `virtual-office/tools/acceptance_authority_test.js`, `virtual-office/tools/deliverable_ref_check.js`, `virtual-office/tools/task_attachment_test.js`.
