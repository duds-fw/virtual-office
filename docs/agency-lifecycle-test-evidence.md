# Task Lifecycle & Resource Rules — Test Evidence

Source suites (isolated state; production state untouched): `agency_rules_test.js` (88 pass, 0 fail), `agency_transition_test.js` (52 pass, 0 fail), `project_pipeline_test.js` (0 failures), `sop-consistency-check.js` (327 pass, 0 fail).

## Coverage

- **Status vocabulary closed**: unknown statuses refused; a rejected status leaves the task untouched.
- **Gate enforcement (F-03)**: `done` refused on a Deployment task while `security_signoff` is unapproved; after gate approval + deliverable, the task closes via `advance` into the final phase.
- **Deliverable rule (P3)**: a task cannot be accepted without a deliverable naming what it produced; `kind: "code"` requires a `ref` (SHA).
- **Acceptance authority (P7/P8)**: the executor cannot accept its own delivery; only PO or client accept; evidence is `met`/`unmet` with `metBy[]`.
- **Project closure (P4)**: a project reaches `done` only when every criterion is met and every referenced task is done.
- **Capacity & utilization**: hours committed against ceilings; utilization reported as a fraction; queue rules exercised.
- **Escalation**: climb ladder under time; a blocker consumes capacity.
- **Phase transitions**: only legal stage edges walk; re-requesting changes (acceptance -> planning) works; illegal jumps rejected.
- **P9 sequencing**: task-to-phase order defended; re-run mode considered.
- **SOP/code consistency**: guidelines and SOP remain aligned (327 checks).

## Result

Latest live run: sop-consistency 327 pass, agency_rules 88 pass, agency_transition 52 pass; no failures. This evidence is from the isolated harnesses, which do not touch live office state.

Produced for task_ic5v98.