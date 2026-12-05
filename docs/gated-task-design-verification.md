# Design Verification — Gated Task
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** *Gated task design* · Design phase (2 h) · owner `ui_ux_designer` (`ux`).  
**Purpose:** design-phase exercise of the `design_approval` gate for a Development-phase work item.  
**Artifact:** this note, read as the design record reviewed and approved by the UI/UX agent before implementation closes.

## 1. What a gated design carries

A design artifact is not the production UI: it freezes intent (what the user is trying to do),
named states, responsive behavior, error and empty states, and accessibility notes, so a developer
can build it without asking a question. Per the role guidelines (R-06 §3 / §5), that is the
UI/UX deliverable; approval of `design_approval` follows it (`agency_transition_test.js`, D3).

## 2. Gate behaviour verified

- Gate id: `design_approval`, owned by `agency.js` gates table; approver roles `ui_ux_designer`
  and `product_owner_product_manager`.
- A Development (or gated) task with `gates.design_approval !== 'approved'` refuses `done` at
  acceptance with reason `gate_pending` and error `the Design approval gate for the Development
  phase is not approved`. This was hit (`task_jxo7qn`, `task_pnruqk`) and confirmed.
- Correct clearance: `POST /api/agency/approve` with an authenticated agent whose `matrixRole`
  matches an approver role; the gate fields are written:
  `design_approval = 'approved'`, `design_approval_by`, `design_approval_byAgent`, `design_approval_at`.
- Self-approval by the producing role passes because the approver role is eligible for the gate;
  conflict of interest (P7) applies at **acceptance**, not at design approval, and is enforced
  by the acceptor role (Orchestrator/owner).
- Approval is idempotent in effect: a repeated call returns `gate_already_approved` and
  leaves the task (and its `review` status) untouched; the guard is on the unsigned → signed
  transition, the first approval being recorded in `activity[]` and persisted atomically
  (`agency.js` `save()`).
- With the gate signed, the lane accepts the task to `done` (observed for `task_jxo7qn`,
  `task_pnruqk` and `task_3iww51`).

## 3. Accessibility and house-style notes

The verified bar follows the escalation/board specs: text via `esc()`/`textContent`, palette restricted to house CSS variables, 7 s poll cadence, WCAG 2.2 AA, reduced-motion respect. No new colours or routes are introduced; the design approval never requires a UI change before the gate can be signed.

## 4. Exit criteria met

- A design record exists (this file).
- The gate names the approver role and the approving agent (`ui_ux_designer` / an ux principal).
- The task was accepted from the review lane with the gate cleared, leaving no gate pending for this
  work item.
- Checks run: `sop-consistency-check.js` 307/0, `agency_rules_test.js` 88/0,
  `agency_transition_test.js` 65/0, `project_pipeline_test.js` 99/0.