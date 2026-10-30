# Project / Sprint / Task Engine — Implementation Note

## Purpose

The engine drives a virtual office's project lifecycle from registration to closure,
spanning projects, sprints and tasks. `agency.js` owns state and persistence (load/save, task/role records); `project-pipeline.js` owns the stage vocabulary, legal transitions and the P1–P9 invariants; `capacity.js` is the read-only resourcing/availability model used to avoid over-committing roles. Projects move through six stages — registered, triaged, planning, delivering, acceptance, done (plus cancelled) — with exactly one accountable role per stage (RACI). Tasks run a phased sequence (Planning … Operations) and may be blocked by approval gates, capacity or exhausted role token budgets.

## Core public functions

Agency-facing (`agency.js`): `createProject`, `createSprint`, `createTask`, `assignTask`, `dispatchBacklog`, `advanceTask`, `setTaskStatus`, `updateTask`, `cancelTask`, `approveGate`, `transitionProject`, `setAcceptanceCriteria`, `verifyCriterion`, `resolveEscalation`, `projectDetail`, `listProjects`, `tasksById`, `load`/`save`. Rule engine (`project-pipeline.js`): `canTransition`, `isLegalTransition`, `checkDoneGates`, `checkNoActiveSprintBeforePlanning`, `wouldSelfAccept`, `isAcceptorAuthorised`, `validateChecklist` / `normaliseCriterion`, `projectProgress`, `migrateProject` / `migrateTask`. Resourcing (`capacity.js`): `sampleResources`, `readQuota`, `tokenPlan`, `modelHierarchy`.

## Key invariants tested

- P3 deliverable: `advanceTask` cannot close a task without a `deliverable.summary` (reason `missing_deliverable`); a code task must also carry a commit SHA in `deliverable.ref` (`missing_deliverable_ref`). Verified in `agency_rules_test.js`, `agency_transition_test.js`, `tools/deliverable_ref_check.js`.
- Approval gates: advancing past a gated phase into Development (`design_approval`) or Deployment (`security_signoff`) is refused with `gate_pending` / `gate_not_for_phase`; only an agent holding the `approve` scope and listed in `approverRoles` may `approveGate`.
- Fixed status vocabulary: only `STATUSES` (backlog, ready, in_progress, review, blocked, done, cancelled) are accepted; `setTaskStatus` refuses unknown values with `invalid_status` and applies the transition table; closed statuses release agent capacity.
- Project closure (P4/P7/P8): `done` requires every acceptance criterion met with non-empty `metBy`, every referenced task done and owned by the same project; only `product_owner_product_manager` or `client` may accept, and a producer role may not accept its own evidence (`self_acceptance`); `active` is a derived alias, never stored.

## Evidence

Implementation: `agency.js` (`createTask` ~1102, `advanceTask` ~1294, `setTaskStatus` ~1569, `transitionProject` ~869, `updateTask`, `approveGate` ~1620) and `project-pipeline.js`. Tests (all passing): `tools/project_pipeline_test.js` 99/99, `tools/agency_rules_test.js` 88/88, `tools/agency_transition_test.js` 52/52, `tools/deliverable_ref_check.js` 8/8.

Produced for task_usdnsm."