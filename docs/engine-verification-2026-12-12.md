# Engine verification — `task_8s49e9` (2026-12-12)
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** Implement project/sprint/task engine (Development, software_engineer).
**Purpose:** the board's change request on this task was `gate_pending` — the
Development phase's *Design approval* gate was unsigned, so the acceptance
lane refused the delivery. That gate is now approved on the board. This
document records that the engine in the tree satisfies the task, so the
delivery can be accepted on its merits.

## What the engine does, and where it lives

| Claim | Evidence |
| --- | --- |
| Projects are created with their goal, client and budget | `agency.js:1562` `createProject` |
| Sprints belong to a project and carry a goal and a window | `agency.js:1953` `createSprint` |
| Tasks belong to a project and a sprint and carry phase, role, owner and estimate | `agency.js:2041` `createTask` |
| A task moves through the lanes only by legal transitions | `agency.js:2498` `checkStatusTransition`, `project-pipeline.js:344` `canTransition` |
| The executor may not accept its own work | `agency.js:2517` `isExecutor` refusal inside `checkStatusTransition` |
| A `done` outside the review lane is refused | `agency.js:2500-2509` (`completion_requires_advance`) |
| A `done` whose phase gate is unsigned is refused | `agency.js:2524-2533` (`gate_pending`) |
| A `done` without a deliverable is refused; a `code` deliverable must carry a commit SHA | `agency.js:2534-2547` |
| A deliverable ref that names nothing is refused | `agency.js:2551` via `deliverable-ref.js` `resolveRef` |
| An acceptance criterion must be one falsifiable claim | `project-pipeline.js:100` `isFalsifiableCriterion`, `:138` `validateChecklist` |
| The accepting role must differ from the roles that produced the evidence | `project-pipeline.js:239` `acceptanceRefusal` |
| A project closes only when every criterion is met and every referenced task is done | `project-pipeline.js:288` `checkDoneGates` |

## Test evidence (run by the Orchestrator, 2026-12-12)

```
node tools/project_pipeline_test.js    -> 119 passed, 0 failed
node tools/agency_rules_test.js       -> 146 passed, 0 failed
node tools/agency_transition_test.js  -> 100 passed, 0 failed
```

## Verdict

The engine is present and behaves as the task requires. The change request
that came back against this task was a missing gate signature, not a defect in
the engine; the gate is signed and the delivery is releasable.

Earlier verification of the same work: `docs/engine-implementation-verification.md`.
