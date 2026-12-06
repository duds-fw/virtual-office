# Engine implementation verification (project / sprint / task)

## Scope
Evidence review for the Virtual Office project-sprint-task engine. Sources read (read-only):
- `agency.js` (key engine functions and guards)
- `project-pipeline.js` (project stage machine)
- `docs/project-sprint-task-data-model.md` (model reference)

## Key functions implemented (agency.js)
- `createProject` (L1510-1546): registers a project record with `status: 'registered'`, empty `acceptanceCriteria`, null delivery/timestamps, budget/due/client fields; validates interoffice `handoff.to`; logs and saves.
- `transitionProject` (L1559-1622): loads project, delegates legality to `pipeline.canTransition(...)` with acting role/project/criteria/tasks/sprints context; refuses on failed verdict; on success applies stage move, stamps `triagedAt`/`acceptedAt`/`closedAt`/`acceptedBy`/`ratified`, stores delivery on `acceptance`, closes project sprints on `done|cancelled` (`closeProjectSprints`, L1974-1985), and resets acceptance verdict/evidence when moving `acceptance -> planning`.
- `setAcceptanceCriteria` (L1628-1638) / `mergeAcceptanceCriteria` (below): normalizes (`pipeline.normaliseCriterion`) and validates checklist (`pipeline.validateChecklist`) before storing.
- `createSprint` (L1901-1938): requires known project; enforces P1 (rejects active sprint for `registered|triaged`) and rejects closed projects; closes prior active sprint for the same project; creates active sprint with start/end window; logs/saves.
- `closeSprint` (L1948-1961): closes only an active sprint, stamps `completedAt` and `closedReason`, logs/saves.
- `createTask` (L1989-2051): validates project exists, phase/role/role-phase eligibility, sprint exists and belongs to same project, estimate via `validEstimate`; derives default role by phase (`defaultRoleForPhase`/`PHASE_ROLE`); mints deterministic task id; creates backlog task with gates/owner/deliverable/acceptance fields; logs/saves.
- `assignTask` (L2057+): enforces role daily token-budget gate (blocks + escalates on exhaustion), validates agent existence/eligibility, selects eligible staffed owner when none supplied (capacity-aware assignment path).
- `advanceTask` (L2173-2263): requires caller and authority (`mayAdvanceTask`); refuses done/bad phase; at final phase requires deliverable summary (P3), requires `ref` for code deliverables and resolves ref (`resolveRef`); marks done/completes timestamps/resolves escalations. For non-final advance, checks target phase gate (`GATES`) is approved, advances phase/role, resets to `ready`, clears owner/blocker.
- `setTaskStatus` (L2593-2649): requires caller; rejects unknown status (`isKnownStatus`); enforces transition table (`checkStatusTransition`/`applyStatusTransition`); updates agent session state, records/clears blocked reason and escalations, journals/logs/saves.
- `updateTask` (L3122+): requires caller and write authority (`mayWriteTask`); validates before mutation (estimate range/capacity impact, project immutability, sprint same-project, phase change only via legal next+gate, role validity/eligibility, deliverable shape/code-ref/ref resolution, acceptance verdict authority). Enforces P7 (acceptor-only, executor cannot self-accept).

## Status / gate rules evidence
- Project stages/transitions: `project-pipeline.js` defines `PROJECT_STATUSES`, `PROJECT_TRANSITIONS`, `PROJECT_STAGE_ORDER` (L18-55), `isLegalTransition` (L77-83), `canTransition` (L344+), `validateChecklist` (L138+), `projectProgress` (L410+); `agency.transitionProject` applies only on `canTransition` ok (L1567-1577).
- P1/P4/P2 hooks: createSprint blocks registered/triaged projects (L1908-1910); transitionProject passes criteria/tasks/sprints to pipeline (L1567-1573); done/acceptance semantics delegated to pipeline checks.
- Task phases/gates: `PHASES` and `GATES` (`design_approval` for Development, `security_signoff` for Deployment, approver roles) (agency.js L92, L142-153); `advanceTask` blocks on unsigned gate (L2244-2252).
- Task status discipline: fixed vocabulary/range helpers (`isKnownStatus`, `validEstimate`, `pointsFor`, `roleEligibleForPhase`) (L1206-1224); `checkStatusTransition`/`applyStatusTransition` (L2446-2602 area) enforce acceptance lane, acceptor-only completion, no self-acceptance, gate-pending guard, deliverable/ref checks for done.
- Deliverable/acceptance integrity: `advanceTask` and `updateTask` require code deliverable `ref` and resolvable refs; `updateTask` rejects invalid acceptance status and self-acceptance (L3193-3236, L2199-2232).

## Verification
Tests run by orchestrator: node tools/agency_rules_test.js => 146 passed, 0 failed; node tools/agency_transition_test.js => 99 passed, 0 failed; node tools/project_pipeline_test.js => 119 passed, 0 failed.

## Conclusion
Implemented and verified.
