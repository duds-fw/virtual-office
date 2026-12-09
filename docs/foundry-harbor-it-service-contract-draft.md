# Foundry–Harbor IT Service Contract (Draft)

**Status:** DRAFT — **PENDING OWNER RATIFICATION**. The four defaults below are proposals, not ratified decisions. Do not implement anything that depends on them.

## Context
- Foundry is its own office. Harbor is its own office. **Foundry supplies Harbor's IT** (service relationship, not one merged office).
- This draft turns the owner's four proposed defaults (recorded in `docs/foundry-both-offices-plan.md` §6) into a contract-shaped working agreement. It is a planning artifact only.
- Strategic boundary: execution choices stay inside the offices; decisions that change scope, budget, risk, priority, or accepted tradeoffs escalate to the owner (per `docs/agency-decisions.md` D10 and the operating rule in `docs/interoffice-operations.md`).

## 1) Service model
**Proposed default (pending ratification).**
- Model: **shared service with a reserved block**.
- Default capacity reservation: **40% of Foundry capacity per sprint is reserved for Harbor IT**.
- Unused reserved capacity **returns to the shared Foundry pool at sprint close** (no silent carry-over).
- The split is **renegotiated quarterly** by both offices' **Corporate Planning** roles (once those roles exist/are ratified). Until then, renegotiation is an owner-ratified planning decision recorded in `docs/agency-decisions.md`.
- Accounting: Harbor IT work is tracked as Foundry board tasks/projects with explicit Harbor context (per `foundry-both-offices-plan.md` §3.2); reservation is measured against Foundry sprint capacity.

## 2) Priority on conflict
**Proposed default (pending ratification).**
- Priority order when work conflicts:
  1. **P0 incident and production** (safety/availability/active incident)
  2. **Harbor revenue-blocking work**
  3. **Foundry internal control and compliance**
  4. **Harbor non-blocking work**
  5. **Myoo R&D**
- **No silent reprioritisation.** Any conflict that changes sequence across these classes is escalated to the owner with concrete options (swap, parallelize, defer, add capacity), as required by `foundry-both-offices-plan.md` §3.3 and the D10 strategic boundary.
- Tie-breaker within a class: owner/Product Owner call, recorded when strategic.

## 3) Delivery contract
**Proposed default (pending ratification).**
- Every Harbor IT request must carry:
  - **Requester:** Harbor (named requester/role).
  - **Acceptance owner (Harbor):** Harbor Product Owner (Mira) or named Harbor delegate; owns business acceptance.
  - **Technical owner (Foundry):** named Foundry role/agent accountable for delivery (e.g. Kael/assigned delivery role).
  - **SLA class:** `P0 incident` | `P1 change` | `P2 enhancement` (class sets response/priority handling; specific time targets are TBD by ratified SLA).
  - **Evidence link:** path/ref to the deliverable, verification evidence, or board artifact (commit/doc/check output) — no “done” without evidence.
- Traceability: request becomes a Foundry board task/project after intake (goal, falsifiable acceptance criteria, priority, owner, phase) per `foundry-both-offices-plan.md` §3.2 and D7.
- Acceptance rule: **Foundry cannot declare done.** Harbor Product Owner accepts or requests rework per D7.2 / `interoffice-operations.md` (“Mira accepts or rejects delivery”). Foundry provides evidence; Harbor decides acceptance.
- Handoff states follow the interoffice record: `requested → proposed → delivered → accepted | rework_requested | rejected` (`interoffice-operations.md`).

## 4) Shared platform change control
**Proposed default (pending ratification).**
- **Foundry owns platform changes** (shared engine/runtime, interoffice bridge, shared config/paths, deployment mechanics).
- Harbor is **notified before any breaking platform change** and has a **named veto window** (duration/role to be ratified; default proposal: Harbor Product Owner + Tech Liaison, 1 business day) before rollout.
- A change that **breaks Harbor is a Foundry incident** (handled at P0/incident priority) with evidence, rollback/mitigation, and post-incident record.
- Change record must name: what changes, blast radius, rollback, notify time, veto window owner, and evidence link.

## Acceptance owners (Harbor)
- Business/acceptance owner: **Mira (Harbor Product Owner)**; final accept/reject per D7.2.
- Tech liaison / intake contact: **Ella (Harbor Tech Liaison)** (primary bridge per `interoffice-operations.md`).
- Risk/compliance boundary: **Asha**; settlement/reconciliation: **Finn** (consulted when relevant).

## Foundry technical owners
- Delivery lead / bridge: **Kael (Foundry Delivery Lead)**.
- QA/security/release gate: **Niva**.
- Implementation owners assigned per task (Evan/Dana/Igor etc.) with named role on the board task.

## Escalation path
1. Ella ↔ Kael (day-to-day bridge, per `interoffice-operations.md`).
2. Foundry Orchestrator / Product Owner for cross-task sequencing and capacity conflicts.
3. **Owner escalation (required):** authority boundaries, risk, capital, live trading, credentials, scope/governance, or any priority/budget/risk tradeoff (D10). Mark `ESCALATION REQUIRED`.
4. No silent reprioritisation; conflicts recorded with options.

## Evidence & artifacts
- Board task/project: requester, Harbor context, priority/SLA class, acceptance owner, technical owner, acceptance criteria, evidence link.
- Delivery evidence: commit SHA/ref, doc path, check output, or verified runtime evidence as applicable.
- Interoffice messages: signed envelopes over `INTEROFFICE_BRIDGE_SECRET` via shared exchange (`interoffice-harbor-exchange-design.md`); statuses per `interoffice-operations.md`.
- Decisions/ratifications recorded in `docs/agency-decisions.md`.

## Non-goals (this draft)
- Does **not** implement routing, roster, gates, capacity reservation, SLA timers, or code changes.
- Does **not** change gate approvers or acceptance authority (D7.2 unchanged).
- Does **not** provision credentials or new services.
- Does **not** ratify the four defaults; owner ratification is required.

## Sources
- `/home/opencode/virtual-office/docs/foundry-both-offices-plan.md`
- `/home/opencode/virtual-office/docs/interoffice-operations.md`
- `/home/opencode/virtual-office/docs/interoffice-harbor-exchange-design.md`
