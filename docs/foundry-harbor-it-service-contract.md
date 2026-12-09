# Foundry–Harbor IT Service Contract (Draft)

**Status:** DRAFT — **PENDING OWNER RATIFICATION**. The four decisions below are proposals, not ratified. Do not implement anything that depends on them.

## 1. Scope
- Foundry is its own office; Harbor is its own office. **Foundry supplies Harbor's IT** (service relationship, not a merged office). (Context: `foundry-both-offices-plan.md` §2-3.)
- Covers: Harbor IT requests delivered by Foundry (platform/ops/product-engineering support), intake/triage, capacity/SLA, acceptance, escalation, change control, evidence/reporting.
- Out of scope: Harbor business/trading/domain decisions (Harbor-owned), Foundry internal work except where priority conflicts, and Myoo product delivery except priority class.

## 2. Intake format and triage
- Entry/bridge: Harbor request arrives via Ella↔Kael bridge (`interoffice-operations.md`) or #harbor brief per `foundry-both-offices-plan.md` §3.2.
- Required intake fields: title, business goal, falsifiable acceptance criteria, requester (Harbor), requested priority, Harbor context/project, dependencies/risks, and explicit office/Harbor marker.
- Triage (Foundry PO/Orchestrator per SOP): convert accepted request into Foundry board task/project with owner role, phase, acceptance criteria, and traceable Slack/request link. Every accepted request maps to one board task or a project with child tasks.
- Status handoff record: `requested → proposed → delivered → accepted | rework_requested | rejected` (`interoffice-operations.md`).

## 3. Capacity and the reserved block
- **Decision 1 (proposed - pending owner ratification): Service model = shared service with a reserved block.**
  - Proposed default: 40% of Foundry capacity per sprint reserved for Harbor IT; unused reserved capacity returns to the shared Foundry pool at sprint close; split renegotiated quarterly by both offices' Corporate Planning.
  - Alternative: dedicated Harbor capacity (named Foundry roles/hours reserved) OR fully shared pool with no reservation.
  - Impact: reservation gives Harbor predictable throughput but reduces Foundry/Myoo flexibility; dedicated capacity raises isolation/cost; pure shared pool increases contention and escalation load. Budget/sprint planning must reflect the chosen split.
  - Marker: **proposed - pending owner ratification**.

## 4. SLA and response expectations
- SLA class is required on every Harbor IT request:
  - **P0 incident**: production/safety/availability incident; immediate response, incident handling.
  - **P1 change**: revenue-blocking or committed change; next available priority slot per conflict rules.
  - **P2 enhancement**: non-blocking improvement; scheduled by capacity.
- Response/restore targets: TBD by owner ratification (this draft sets classes only; no timers invented).
- Reporting: Foundry provides status/evidence on the board task and interoffice channel; blocked/risk escalated per §6.

## 5. Acceptance (who accepts / who ratifies)
- **Decision 3 reference (delivery/identity context):** Harbor acceptance owner is Harbor Product Owner (Mira) or named Harbor delegate; Foundry technical owner is a named Foundry role/agent (Kael/delivery assignee). (`interoffice-operations.md`)
- **Foundry cannot declare done.** Foundry delivers evidence; Harbor Product Owner accepts or requests rework per D7.2.
- Ratification (strategic): owner ratifies decisions that change scope, budget, risk, priority, or accepted tradeoffs (D10). This contract's four defaults require owner ratification.
- **Decision 2 (proposed - pending owner ratification): Priority on conflict.**
  - Proposed default order: (1) P0 incident and production first; (2) Harbor revenue-blocking work; (3) Foundry internal control and compliance; (4) Harbor non-blocking work; (5) Myoo R&D. No silent reprioritisation; conflicts escalate to owner.
  - Alternative: Harbor-first, Foundry-first, or business-value/owner-call per case (no fixed ladder).
  - Impact: fixed ladder makes arbitration predictable and auditable; per-case gives flexibility but raises escalation ambiguity and perceived unfairness. Conflicts still escalate to owner with options (swap/parallelize/defer/add capacity) per `foundry-both-offices-plan.md` §3.3.
  - Marker: **proposed - pending owner ratification**.

## 6. Escalation path
1. Day-to-day: Ella (Harbor Tech Liaison) ↔ Kael (Foundry Delivery Lead).
2. Cross-task sequencing/capacity: Foundry Orchestrator / Product Owner.
3. Owner escalation (marked `ESCALATION REQUIRED`): authority boundaries, risk, capital, live trading, credentials, scope/governance, or any priority/budget/risk tradeoff (D10 / `interoffice-operations.md`).
4. No silent reprioritisation. Record strategic decisions in `docs/agency-decisions.md`.

## 7. Change control
- **Decision 4 (proposed - pending owner ratification): Shared platform change control.**
  - Proposed default: Foundry owns platform changes; Harbor is notified before a breaking platform change and has a named veto window; a change that breaks Harbor is a Foundry incident.
  - Alternative: no veto window (notify-only) OR joint change-approval board for all platform changes.
  - Impact: veto window protects Harbor stability but can slow Foundry platform delivery; notify-only is faster but risks breakage; joint board adds coordination overhead. Breaking Harbor must trigger incident handling and rollback/mitigation.
  - Marker: **proposed - pending owner ratification**.
- Change record (minimum): what changes, blast radius, rollback, notify time, veto-window owner, evidence link.

## 8. Evidence and reporting
- Every Harbor IT request carries: requester (Harbor), acceptance owner (Harbor), technical owner (Foundry), SLA class (P0/P1/P2), evidence link.
- Evidence: deliverable path/ref, commit SHA/ref where code, check/test output, runtime verification, or board artifact. No done without evidence.
- Reporting channels: board task state, interoffice signed envelopes (`INTEROFFICE_BRIDGE_SECRET`) via shared exchange (`interoffice-harbor-exchange-design.md`), Slack #harbor/#foundry/#alerts routing (per `collab-notify.js` behavior), owner Telegram only for owner decisions.
- Audit: processed interoffice envelopes retained in exchange `processed/` dirs; decisions recorded in `docs/agency-decisions.md`.

## 9. The four decisions (summary) — all proposed - pending owner ratification
- **Decision 1 (Service model):** shared service with reserved block (40%/sprint to Harbor; unused returns; quarterly renegotiation by both Corporate Planning). Alt: dedicated capacity or pure shared pool. Impact: predictability vs flexibility/cost/contention. **Proposed - pending owner ratification.**
- **Decision 2 (Priority on conflict):** P0 incident/production > Harbor revenue-blocking > Foundry internal control/compliance > Harbor non-blocking > Myoo R&D; no silent reprioritisation; escalate to owner. Alt: Harbor-first/Foundry-first/per-case. Impact: predictable/auditable vs flexible/ambiguous. **Proposed - pending owner ratification.**
- **Decision 3 (Identity model):** confirm "two offices, one engine" with logical separation; add explicit `office` field on tasks so routing stops depending on string matching (evidence: Harbor-mentioned Foundry tasks routed to #harbor by `isHarbor()` heuristic). Alt: two separate engines/repos/credential sets OR keep heuristic-only routing. Impact: explicit field removes misrouting and clarifies ownership; separate engines increase isolation but duplicate runtime/ops. **Proposed - pending owner ratification.**
- **Decision 4 (Credentials):** keep one shared Slack bot and one Trello workspace, scoped per channel and per board, and add a per-office credential-scope check. Revisit separation at next compliance review with documented trigger (Harbor compliance may require). Alt: separate Slack apps/tokens and Trello keys/boards per office now. Impact: shared is simpler but needs scope checks; separate reduces blast radius/leakage risk but adds operational overhead. **Proposed - pending owner ratification.**

## Differences from source docs (reconciled)
- `foundry-both-offices-plan.md`: This contract adopts its §3.2-3.4 intake/routing/boundary model and §6 defaults, but makes acceptance/SLA/evidence explicit per-request fields (plan states them generally). The plan's routing safeguard "prefer explicit task.slackChannel/office field" is captured as Decision 3; this contract does not implement it. No contradiction.
- `interoffice-operations.md`: Ops doc names bridge roles/statuses and says "Mira accepts or rejects delivery" / "Kael owns implementation execution" — contract aligns. Ops doc lists request status `project_proposal/proposal_ack/status_update/build_question/uatt_result/delivery_ready/accepted,rework_request,rejected`; contract uses the same handoff record (minor naming: `rework_requested` vs `rework_request` normalized here) — **difference noted, no silent override**. Ops doc allows dev decisions office-to-office unless owner-authority/risk/capital/live-trading/credentials/scope/governance; contract aligns with D10 escalation.
- `interoffice-harbor-exchange-design.md`: Exchange design is filesystem + signed envelopes + polling (`/home/shared/interoffice-exchange`, `INTEROFFICE_BRIDGE_SECRET`, idempotent handlers). Contract references it as transport/evidence mechanism only; no new broker/service introduced. No contradiction.
- Additional explicit difference: `foundry-both-offices-plan.md` marks §6 items as open decisions; this contract carries the owner's proposed defaults but keeps them **proposed - pending owner ratification** (same gating, more explicit).

## What ratification would require in code or configuration (NO changes made)
- Decision 1 (reserved block): add capacity-allocation fields/reporting in `agency.js`/state (reserved Harbor % per sprint), sprint-close return-to-pool logic, and dashboard/reporting; update SOP/role guidelines; no code changed now.
- Decision 2 (priority ladder): encode priority/SLA class on tasks (`P0/P1/P2` + conflict class), add escalation/notification rule when reprioritised, update intake template and `collab-notify`/board views; no code changed now.
- Decision 3 (office field): add explicit `office` (and/or required `slackChannel`) to task model/API/UI, migrate existing tasks, make `collab-notify.isHarbor()` use explicit field first then fallback, add routing unit tests; no code changed now.
- Decision 4 (shared credentials + scope check): add per-office credential-scope check/tooling (channel/board allowlist per office), document trigger for separation, optionally support separate token config keys; keep secrets out of repo/state; no config/code changed now.
- Platform change control: add change-record template/checklist and incident linkage in ops docs/tools; no code changed now.

## Sources
- `/home/opencode/virtual-office/docs/foundry-both-offices-plan.md`
- `/home/opencode/virtual-office/docs/interoffice-operations.md`
- `/home/opencode/virtual-office/docs/interoffice-harbor-exchange-design.md`
