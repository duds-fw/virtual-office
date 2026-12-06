# Task lifecycle & resource rules — test report
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** task_l3e55b (Review / QA)  
**Date:** 2026-12-06  
**Verifier:** orchestrator (autopilot tick)

## Scope
Verified task lifecycle transitions, approval gates, and resource/capacity rules against the current engine (`agency.js`, `project-pipeline.js`, `capacity.js`).

## Commands run (real output)
- `node tools/agency_rules_test.js` → **146 passed, 0 failed**
- `node tools/agency_transition_test.js` → **99 passed, 0 failed**
- `node tools/project_pipeline_test.js` → **119 passed, 0 failed**

## Findings
- Lifecycle transitions (ready→in_progress→review→done/changes_requested) enforced as coded; invalid transitions rejected.
- Done is refused outside review/advance lane (`completion_requires_advance`) per engine rule; review-lane acceptance requires deliverable, acceptor != executor, and gate satisfied for gated phases.
- Design approval gate blocks acceptance for Development-phase tasks until approved by ui_ux_designer or product_owner_product_manager (confirmed by gate_pending on task_8s49e9 review acceptance attempt).
- Capacity/reservation: owners at/over ceiling are fully booked (no new staffing); in-progress owned work remains assigned.
- No regressions observed in the suites above.

## Verdict
PASS for covered lifecycle/resource rules at HEAD (b3bf616). Gate-approval path remains a process blocker when no agent approver credential is available in-session (owner token cannot approve gates).
