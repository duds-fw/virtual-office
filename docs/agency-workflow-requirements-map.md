# Agency Workflow & Requirements Map (Virtual Office)

**Status:** derived summary (from `docs/design-project-pipeline.md`, `docs/agency-decisions.md`, `docs/sop-virtual-office.md`, and `agency.js` behavior). Use as a working map, not a replacement for those sources.

## Current workflow (phases & gates)

### Project lifecycle (pipeline)
- Stages (design): **Registration → Triage → Planning → Delivery → Acceptance → Done** (plus `cancelled` from non-terminal stages).
- Project statuses in code/model: `registered | triaged | planning | delivering | acceptance | done | cancelled` (with derived `active` alias in API views).
- Key transitions enforced by pipeline rules (`transitionProject` + `project-pipeline.js` checks): e.g. cannot leave `triaged` without acceptance criteria (P2); entering/leaving `acceptance`/`done` has invariants (P3–P8).

### Task lifecycle (board)
- Statuses: `backlog | ready | in_progress | review | blocked | done | cancelled` (see `agency.js` transition table / `setTaskStatus` rules).
- Phases: `Planning, Analysis, Design, Development, Review, Deployment, Operations`.
- Gates (from state):  
  - `Development` → `design_approval` (approvers: `ui_ux_designer`, `product_owner_product_manager`)  
  - `Deployment` → `security_signoff` (approvers: `network_and_security`, `security_operations_soc`)
- Transitions: `in_progress → review` (executor submits), `review → done` (acceptor) or `review → in_progress` (changes requested); direct `done` from other statuses refused in favor of `advance`/lane rules where applicable (per D3/B4 notes). Acceptance of work requires a deliverable and self-acceptance is forbidden (P7/P8).

### Sprints
- `createSprint` close-and-rolls: opening/creating a sprint for a project demotes prior active sprint of that project to `completed`; refuses for projects in `registered|triaged` or `done|cancelled` (P1). `closeSprint` ends an active sprint with optional reason. A project leaving board closes its active sprints in the same transition.

## Key roles touchpoints (RACI highlights)
- **Registration:** Owner registers project (sets ask).  
- **Triage:** Product Owner scopes goal, budget, deadline, acceptance criteria (falsifiable checklist).  
- **Planning:** PO + Orchestrator open sprints, create tasks with estimates/owners (Orchestrator owns cross-project timeline P9).  
- **Delivery:** phase-matched roles do work; record deliverables on tasks.  
- **Acceptance (verify):** QA verifies criteria against evidence (`verifyCriterion`).  
- **Acceptance (decide/ratify):** PO accepts or requests changes; Owner ratifies only when scope/budget/risk changed.  
- **Done:** Orchestrator closes project, records lessons; closes sprints as needed.  
- **Escalations:** L1 Product Owner → L2 Orchestrator → L3 Client (owner). Strategic items go via `POST /api/client/decision` (not routine execution choices).

## Requirements captured (from docs/code expectations)
- **Typed acceptance criteria (P2):** binary, falsifiable claims; empty/non-falsifiable rejected before leaving triage. Checklist authored/managed via authorized writer path (`writeAcceptanceCriteria`/merge rules) and verified via `verifyCriterion` (evidence required to mark met; verifier recorded from authenticated caller).
- **Deliverables (P3):** task reaching `done` requires `deliverable.summary` (and associated rules). Project delivery assembled on entering acceptance.
- **Self-acceptance prohibited (P7/P8):** acceptor must differ from delivery roles for the work accepted; only authorized roles (PO/client per policy) may accept/ratify.
- **Project-scoped metrics (P6):** metrics should be scoped by project (avoids global active-sprint bleed).
- **Cross-project sequencing (P9):** Orchestrator sequences shared-capacity contention; owner escalated only if scope/budget/committed date affected.
- **Version control / recoverability (D6/SOP context):** code changes committed locally before task leaves in_progress in practice; deliverables for code should carry commit refs per office rules; `state/` must not be committed.
- **API/auth & safety notes (from decisions):** identity/approval hardening tracked (e.g. F-series in decisions); gates must be enforced by engine, not caller-supplied role claims in unsafe paths.

## Gaps / assumptions (callouts)
- Some pipeline steps are “designed” in docs vs fully enforced everywhere in code — always trust `agency.js` + tests for current enforcement.
- Autopilot/tick behavior must follow current prompt rules (max subagents, file-tools-only delegation instructions, API commands) — this map does not redefine tick policy.
- `review` lane semantics and exact advance behavior are encoded in code; D3 describes intended behavior but implementation is the source of truth.
- If board API is unreachable in an environment, status/deliverable updates cannot be applied via HTTP; work must still be recorded in files and reconciled when API is available (per this tick’s observed constraint).
