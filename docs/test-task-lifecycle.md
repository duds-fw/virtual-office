# Test task lifecycle & resource rules

Purpose: validate the task lifecycle state machine and resource/quota logic against the six-stage pipeline invariants (P1–P9), so QA can sign off the board's state transitions and capacity accounting before acceptance.

- **Status transitions**: happy-path and invalid transitions across Registration → Triage → Planning → Delivery → Acceptance → Done; rejected moves must leave state unchanged and return the documented error code.
- **Gates**: entrance/exit criteria for each stage gate, including the acceptance (QA marks criteria, Product Owner accepts) and the deliverable-required check (P3); a `code` deliverable must carry the commit SHA.
- **Capacity**: per-role workload queries vs. utilisation, shared capacity across concurrent projects (P9), and refusal of work once the 2M/day per-role token budget is exhausted.
- **Deliverables**: every task reaching `done` carries a `deliverable`; acceptance passes only when every referenced task is `done` and every criterion is met (P4).
- **Acceptance**: QA-only verification, accepting role differs from delivery roles (P7, P8), owner ratification only on scope/budget/accepted-risk changes.

Acceptance check: all five areas pass with evidence in `metBy[]`, one falsifiable boolean per criterion.