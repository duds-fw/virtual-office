# Agency workflow & requirements

Source of truth: `agency.js`, `project-pipeline.js`, `docs/agency-data-model.md`, `docs/agency-decisions.md` (D1–D7). Every claim below is traceable to code; no speculation.

## 1. Project pipeline (six stages)

Stored statuses (`project-pipeline.js:PROJECT_STATUSES`): `registered`, `triaged`, `planning`, `delivering`, `acceptance`, `done`, `cancelled`. `active` is a derived alias only (`planning`/`delivering`).

Legal edges (`PROJECT_TRANSITIONS`):
- `registered -> triaged | cancelled`
- `triaged -> planning | cancelled`
- `planning -> delivering | cancelled`
- `delivering -> acceptance | cancelled`
- `acceptance -> done | planning | cancelled`
- `done`, `cancelled` are terminal.

RACI (accountable role per stage, per `AGENTS.md`/design doc):
- Registration — owner (client).
- Triage — Product Owner.
- Planning — Product Owner + Orchestrator.
- Delivery — phase-matched roles (see §2).
- Acceptance — QA verifies; Product Owner accepts.
- Done — Orchestrator.

`transitionProject()` (agency.js:1611) applies the move; `pipeline.canTransition()` enforces invariants. Moving `acceptance -> planning` clears acceptance verdicts (`acceptedAt`, `acceptedBy`, `ratified`, all criterion `met`/`evidence`/`verified*`). A project leaving to `done`/`cancelled` closes its active sprints in the same write (P1b).

## 2. Task phases and phase ownership

`PHASES` (agency.js:92): `Planning`, `Analysis`, `Design`, `Development`, `Review`, `Deployment`, `Operations`.

Phase -> default role (`PHASE_ROLE`, agency.js:104):
- Planning — `product_owner_product_manager`
- Analysis — `business_enablement`
- Design — `ui_ux_designer`
- Development — `software_engineer`
- Review — `quality_assurance`
- Deployment — `devops_sre`
- Operations — `it_support_service_desk`

`roleForPhase` preserves the current role when it already covers the target phase (e.g. `database_engineer` across Design->Development); otherwise re-derives from the table (D5). Roster `phases[]` is eligibility, not ordering (D5).

Gates (`GATES`, agency.js:142):
- `Development` -> `design_approval` (approvers: `ui_ux_designer`, `product_owner_product_manager`)
- `Deployment` -> `security_signoff` (approvers: `network_and_security`, `security_operations_soc`)

`approveGate(taskId, gateId, caller)` (agency.js:2747) requires caller with `approve` scope and a roster approver for that gate. Advancing into a gated next phase is blocked (`gate_pending`) until the gate is `approved`.

## 3. Task status lanes

Statuses (agency.js data model): `backlog`, `ready`, `in_progress`, `review`, `blocked`, `done`, `cancelled`.

Transitions (`STATUS_TRANSITIONS`, agency.js:465):
- `in_progress -> review`: `executor_submits`
- `review -> done`: `acceptor_accepts`
- `review -> in_progress`: `changes_requested`

`checkStatusTransition(t, next, caller, prospectiveDeliverable)` (agency.js:2498) rules:
- `done` only from `review`; otherwise `completion_requires_advance`.
- `done` requires an acceptor (client/Orchestrator/PO); executor may not accept own work (`self_acceptance_forbidden`).
- `done` requires the phase gate approved (if any) and a deliverable with non-empty `summary`; `code` kind requires a non-empty, resolvable `ref`.
- `review` is entered from `in_progress` by the executor only.
- `review` leaves only as `done` (acceptor) or `in_progress` (changes requested); the latter sets defect markers (`defect`, `defectAt`).

Other writes:
- `advanceTask(taskId, caller)` (agency.js:2225) walks phases: at final `Operations` phase requires deliverable summary (+ code ref resolution) then sets `done`, `completedAt`, backfills `startedAt`, clears blocker, resolves escalations. Non-final advance checks the target phase gate, sets `phase`/`role`, status `ready`, clears owner (`ownerId = null`, D1).
- `assignTask` sets `backlog -> ready` when eligible agent has capacity and token budget; otherwise `blocked` with `blockedReason` and an escalation.
- `dispatchBacklog` staffs oldest-first backlog tasks to eligible agents with free hours.

Authority (`mayWriteTask`/`mayAdvanceTask`, agency.js:2452/2467): office authorities (client, Orchestrator, PO, control-holders) write anywhere; otherwise only the executor or the role carrying the task. `STATUS_AUTHORITY` (agency.js:2483) marks `ready`/`in_progress` as work-owned, `backlog`/`blocked`/`cancelled` as office-owned.

## 4. Role ownership (RACI-style)

Matrix roles (excerpt, from `ROSTER`/`PHASE_ROLE`): `product_owner_product_manager`, `business_enablement`, `ui_ux_designer`, `software_engineer`, `quality_assurance`, `devops_sre`, `it_support_service_desk`, `orchestrator_lead`, `network_and_security`, `security_operations_soc`, `database_engineer`, etc.

- Acceptor roles (`ACCEPTOR_ROLES`): `client`, `orchestrator_lead`, `product_owner_product_manager`.
- Gate approvers: design approval — `ui_ux_designer`, `product_owner_product_manager`; security sign-off — `network_and_security`, `security_operations_soc`.
- Token budget: per-role daily cap; exhausted role blocks its tasks and raises an escalation (`assignTask`).
- Capacity: `loadFor` counts `ready|in_progress|review` hours; blocked tasks excluded but reported as `blockedHours` (D2).

## 5. Invariants (P1–P9)

- P1: A project in `registered`/`triaged` has no active sprint (`checkNoActiveSprintBeforePlanning`).
- P1b: A sprint never outlives its project; closing a project closes its active sprints (`closeProjectSprints`).
- P2: A project leaves `triaged` only with a non-empty checklist of falsifiable criteria (`isFalsifiableCriterion`).
- P3: A task reaches `done` only with `deliverable.summary` set (and code kind requires resolvable `ref`).
- P4: A project reaches `done` only if every criterion is `met`, each has `metBy`, and every referenced task is `done` in the same project.
- P5: Every task's `projectId` matches its sprint's `projectId` (`createTask` enforces `sprint_project_mismatch`).
- P6: `metrics()` is project-scoped (`projectId` optional, defaults to active project).
- P7: The role that produced a delivery (or its evidence) may not accept it.
- P8: Only `product_owner_product_manager` or `client` may accept a project.
- P9: The Orchestrator owns the cross-project delivery timeline (advisory via `/api/agency/timeline`; not a hard refusal).

Additional engine rules (D3/D4/D7): self-acceptance forbidden at task and project level; `review` consumes capacity; close-and-roll sprints; sprint binding enforced at task creation. Escalation path: agent -> Product Owner (L1) -> Orchestrator (L2) -> client (L3) (`ESCALATION_PATH`).

## 6. Acceptance flow (two acts + ratification)

1. Delivery: project in `delivering`; tasks close with `deliverable` (P3); `delivery` assembled on entry to acceptance.
2. Verify (QA): marks each criterion `met`/`unmet` with `metBy[]` + `evidence`; verifier != producer (P7, G-03).
3. Accept (PO): accepts or requests changes (`acceptance -> planning`, clearing verdicts); only PO or client (P8); producer may not accept (P7).
4. Ratify (owner): only when acceptance changes scope, budget or risk; otherwise reported as a digest item.

## 7. Error codes (transition refusals)

`project_not_registered`, `no_acceptance_criteria`, `criterion_not_falsifiable`, `missing_deliverable`, `illegal_project_transition`, `acceptance_not_met`, `criterion_unverified`, `self_acceptance`, `acceptor_not_authorised`, `unknown_sprint`, `sprint_not_active`, `completion_requires_advance`, `self_acceptance_forbidden`, `gate_pending`, `sprint_project_mismatch`.
