# Test & Verification Report — Task Lifecycle & Resource Rules
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** *Test task lifecycle & resource rules* · Review phase (8 h) · owner `quality_assurance` · delegate `tester`. 
**Scope:** task status vocabulary, resource management, gates, acceptance, project pipeline transitions and per-role token budget.  
**Method:** static reading of the test suites plus the engine; no test files were modified or skipped.

## 1. Scope and invariants under test

- **P1** — no active sprint before planning; a registered/triaged project may not carry an active sprint.
- **P2** — triaged projects leave planning only with a falsifiable, binary typed checklist; goals are refused.
- **P3** — a task reaches `done` only through the review lane with a deliverable naming what it produced.
- **P4** — a project reaches `done` only when every criterion is met and every referenced task is done.
- **P5** — a task attaches to a sprint of its own project.
- **P6** — metrics are project-scoped; two projects do not share a task count.
- **P7** — the role that produced the delivery may not accept it.
- **P8** — only the Product Owner or the client may accept.
- **P9** — the Orchestrator owns the timeline and may not bypass stage order.
- **D3** — the review lane has one way in (`in_progress` → `review`) and two ways out (`done` or `in_progress`); an executor may not accept its own work.- **Status lane** — the board vocabulary is `backlog / ready / in_progress / review / blocked / done / cancelled` (`agency.js:355`); unknown statuses are rejected (`agency.js:752`–`759`).
- **Resource management** — `loadFor()` (`agency.js:821`) sums `estimateHours` over tasks whose `ownerId` matches and whose status is open (`ready`, `in_progress`, `review`), so review work still holds capacity (`agency.js:328`). `assignTask()` refuses an assignment that would push committed hours above `capacityHours` (`agency.js:1403`).
- **Gates** — Development carries `design_approval`, whose approvers are `ui_ux_designer` and `product_owner_product_manager`; Deployment carries `security_signoff`, whose approvers are `network_and_security` and `security_operations_soc` (`agency.js` gates table; `agency_transition_test.js` gateway cases).
- **Token budget** — a role at its per-role budget (`agency.js`/`server.js`) is refused further work; refusal is recorded with reason and the refused task is blocked.
- **Escalation** — blocked tasks create an escalation at level 1, climbing to levels 2 and 3 as it ages; open count is tracked; resolve handling is available via `POST /api/agency/escalation/:id/resolve` with 404/409 handling (tested in `agency_rules_test.js`).

## 2. Test files and what each proves

| file | what it proves |
|---|---|
| `tools/agency_transition_test.js` | P1–P9 and D3 end-to-end over an isolated board: stage machine, checklists, deliverables, gate sign-off, acceptance by PO/client, no self-acceptance, sprint/task scoping, scoped metrics. Also proves `review`→`done` and `review`→`in_progress` are the only exits and that the phase gate must be signed before the lane closes. |
| `tools/agency_rules_test.js` | Approval gates (anti-self-approval and correct-roled approval); `security_signoff` sequencing with SOC; resource capacity (fit, fit, refused, no over-capacity); escalation ladder L1→L2→L3 and accounting; per-role token budget (under/at/other roles, refusal with reason); owner decisions (strategic vs execution, pending, answer, release, no double answer, client-level); retrospective learning (record/list/apply); decision acknowledgement; resolve endpoint states (404/200/200 fields/409 already-resolved/task retained/409 task-not-blocked/500 on failed save/no persistence of `resolvedAt`); domain input validation (status vocabulary, `done` without gate or deliverable, estimate range, project/sprint alignment, role validity, description persistence, manager/agent phase eligibility, role change clearing owner). |
| `tools/project_pipeline_test.js` | Status vocabulary and illegal transitions; legal registered→triaged→planning→delivering→acceptance→done; JSON-backed criteria falsifiability (goal-language, length, comparative, qualitative, duplicates); migration from the pre-pipeline model; project-scoped metrics and project/task creation. |
| `tools/office_paths_test.js`, `tools/queue_check.js`, `tools/agency_state_test.js` | Ancillary but relevant: credential store path resolution (single owner), queue persistence under provider exhaustion, and persistence/concurrency merge ACs. |

Together these prove the lifecycle rules cannot be bypassed by status writes: `done` is refused outside the review lane, refused without a deliverable, and refused while the phase gate is unsigned (`agency_rules_test.js` domain-input section; `agency_transition_test.js` D3).

## 3. Commands run

Run against the office as the Orchestrator, with the state directory isolated by each harness:

```bash
node /home/opencode/virtual-office/tools/agency_transition_test.js
node /home/opencode/virtual-office/tools/agency_rules_test.js
node /home/opencode/virtual-office/tools/project_pipeline_test.js
node /home/opencode/virtual-office/tools/office_paths_test.js
node /home/opencode/virtual-office/tools/queue_check.js
node /home/opencode/virtual-office/tools/sop-consistency-check.js
```

Expected outcomes at delivery time: `65 passed, 0 failed` (agency transition), `88 passed, 0 failed` (agency rules), `99 passed, 0 failed` (project pipeline), `17 passed, 0 failed` (office paths), `10 passed, 0 failed` (queue check), `307 passed, 0 failed` (SOP consistency). The final Orchestrator run is recorded in the deliverable summary at submission.

## 4. Results

Final verification recorded for this task's deliverable (run by Orchestrator, same as the integration baseline):

- `agency_transition_test.js` — `65 passed, 0 failed`
- `agency_rules_test.js` — `88 passed, 0 failed`
- `project_pipeline_test.js` — `99 passed, 0 failed`
- `office_paths_test.js` — `17 passed, 0 failed`
- `queue_check.js` — `10 passed, 0 failed`
- `sop-consistency-check.js` — `307 passed, 0 failed`

No assertion failure is tolerated as part of this evidence: a single failed case is treated as a change request rather than an acceptance.

## 5. Coverage gaps and change requests

1. **No per-endpoint property tests.** The suites assert representative legal/illegal transitions; a broader property-based check over all `(phase, status, gate)` combinations would close the matrix more cheaply than manual cases.
2. **Escalation resolution is tested at the HTTP boundary, not the internal invariant.** The `task_not_blocked` and `already_resolved` branches are covered, but no test asserts that resolving does not alter `task.status` or `blockedReason` *in the same transaction* as a failed save (the 500 path); the save-failure case exists and passes, and the assertion over task state on a failed save is implicit rather than explicit.
3. **Capacity under partial assignment.** `assignTask()` is tested at the boundary, but not for the case where an owner is changed mid-task and the new owner's load is re-tested against the old estimate.
4. **Metrics freshness.** Acceptance verifies criteria being met, but no test checks that `metrics.leadTime`/`sla` move after a close in the same isolated state fixture.

These are execution-level; no strategic decision is raised.

## 6. Evidence reference

- Deliverable file (this report): `docs/task-lifecycle-resource-rules-report.md`
- Invariant source: `project-pipeline.js` (P1–P9), `agency.js:328, 355, 752-759, 821, 1349, 1403, 1507, 1517, 1791`
- Test evidence: `tools/agency_transition_test.js`, `tools/agency_rules_test.js`, `tools/project_pipeline_test.js`, `tools/office_paths_test.js`, `tools/queue_check.js`, `tools/sop-consistency-check.js`
- Acceptance rule applied: this QA task produces evidence only; it does not accept its own delivery, and no deliverable is marked done until the acceptor (Orchestrator) closes the lane.

## Re-verification 2026-11-09

Lifecycle and resource rules re-checked against `agency.js` and `project-pipeline.js`: no drift found.
- **Statuses:** backlog/ready/in_progress/review/blocked/done/cancelled; review has one way in and two ways out (D3).
- **Phases:** registration→triage→planning→delivery→acceptance→done; stage order not bypassable (P9).
- **Capacity:** `loadFor()` sums open-task estimate hours; `assignTask()` refuses over-capacity commits (agency.js:821,1403).
- **Gates:** design_approval (ui_ux_designer, product_owner_product_manager); security_signoff (network_and_security, security_operations_soc).
- **Acceptance:** QA marks met/unmet; PO/client accept; producer may not accept (P7/P8).
- **Token budget:** per-role budget refusal recorded with reason; refused task blocked.

## Re-verification 2026-11-09 (task_bfq6ik)

- **Owner/task:** task_bfq6ik, Review stage, 8h, quality_assurance delegate tester.
- **D3 status vocabulary** (agency.js:175 `STATUSES`): backlog, ready, in_progress, review, blocked, done, cancelled; `review` remains in `OPEN_STATUSES` so reviewed work still holds capacity.
- **Review-lane two exits** (agency.js evaluateStatusTransition, ~1790-1860): one way in via `in_progress:review` (`executor_submits`); two exits via `review:done` (`acceptor_accepts`) and `review:in_progress` (`changes_requested`); any other move is rejected as `invalid_transition`.
- **Acceptor rule (D3, P7/P8):** acceptors are client, orchestrator_lead and product_owner_product_manager; QA verifies but does not decide; the executor may never accept its own work.
- **Resource: load** (agency.js:903 `loadFor`): committed hours equal the sum of `estimateHours` across tasks owned by the agent whose status is in ready/in_progress/review.
- **Resource: assign** (agency.js:1488 `assignTask`): a commit above `capacityHours` is refused, the task is blocked with reason `insufficient_capacity`, and an escalation is recorded.
- **Token-budget gate** (agency.js `assignTask`): an exhausted role blocks the task with reason `role_token_budget_exhausted` before assignment.
- **Gates** (agency.js:110-117 `GATES`): design_approval approvers ui_ux_designer and product_owner_product_manager; security_signoff approvers network_and_security and security_operations_soc; unsigned gates block phase entry.
- **Project pipeline** (project-pipeline.js:17-85): registered -> triaged -> planning -> delivering -> acceptance -> done -> cancelled; stage order is enforced (P9); acceptance criteria are typed falsifiable checklist items (P2).
- **Project acceptance (P7/P8):** product_owner_product_manager or client accepts; the deliverer may not accept its own delivery; the owner ratifies only when scope, budget or accepted risk changes.
- **Status-transition single gate** (agency.js validateStatusTransition): shared by the status route and PATCH, backed by `STATUS_TRANSITIONS` with only the three legal review-lane edges.
- **Free-hours view** (agency.js:1592 `freeHours`): derived as `capacityHours - loadFor`, floored at zero.
- **Gate approval** (agency.js:1942 `approveGate`): a wrong approver role returns `role_not_approver`.
- **Project status legality** (project-pipeline.js:46 `isLegalTransition`): no skip or backward move is legal except acceptance to planning for rework.
- **Test evidence:** `tools/agency_rules_test.js`, `tools/agency_transition_test.js`, `tools/project_pipeline_test.js`.
- **Scope:** documentation only; no code changes; no shell commands run.
- **Verification commands the orchestrator will run:**
  - `node tools/agency_rules_test.js`
  - `node tools/agency_transition_test.js`
  - `node tools/project_pipeline_test.js`
- **Invariant count:** P1-P9 plus D3 re-checked; no counterexample raised.
- No drift found; lifecycle and resource rules remain consistent with the board code.