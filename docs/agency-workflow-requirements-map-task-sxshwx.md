# Agency Workflow & Requirements — Map (task_sxshwx)
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

Concise mapping derived from `docs/agency-workflow-requirements.md`, `docs/design-project-pipeline.md`, and `agency.js` (skim). `active` is a derived alias (never stored); `done`/`cancelled` are terminal. Cancels allowed from live stages.

## Workflow stages (Registration → Triage → Planning → Delivery → Acceptance → Done)

- **Registration** (Owner, R/A Owner). Entry: ask exists. Exit: project created with goal + acceptance bar (via API). Stored `status='registered'`, empty checklist, no active sprint work before planning (P1). Tasks may exist without sprint but must match project/role/phase/estimate rules.
- **Triage** (Product Owner, R/A PO). Entry: registered. Exit: scoped goal/budget/due + typed, falsifiable acceptance checklist (P2). `triaged → planning` requires valid checklist (`validateChecklist`). P1 blocks active sprint in registered/triaged.
- **Planning** (PO + Orchestrator; PO accountable for signoff). Entry: triaged. Exit (by convention): sprints/tasks created with estimates+owners; `planning → delivering` allowed with no extra gate. Orchestrator sequences cross-project work (P9). Every task needs role (roster/phase-eligible), estimate, phase; sprint must match project.
- **Delivery** (phase-matched roles; PO accountable). Entry: planning/delivering. Work flows task phases Planning→Analysis→Design→Development→Review→Deployment→Operations (`PHASES`, one phase at a time). Gates: Design approval before Development; Security sign-off before Deployment (see below). Task status transitions (enforced): executor submits `in_progress → review`; acceptor (client/orchestrator/PO, not executor) decides `review → done` (requires deliverable; code deliverable needs resolvable `ref`; gated phase must be approved) or `review → in_progress` (changes requested, marks defect). Plain `done` outside review is refused (`completion_requires_advance`). `delivering → acceptance` has no enforced stage gate in code (design condition noted).
- **Acceptance** (QA verifies, PO decides). Entry to acceptance requires accepting actor (PO or client, P8). QA verifies criteria via `verifyCriterion` (evidence required when met; met frozen; metBy must be project tasks). PO accepts → `done` or requests changes → `planning` (clears met/evidence). Self-acceptance forbidden (P7): acceptor role must differ from any role that produced metBy evidence. Entering acceptance may set `project.delivery`; on `done` sets `acceptedBy/acceptedAt/closedAt`, `ratified` if accepted by client.
- **Done** (Orchestrator accountable). Enforced by `checkDoneGates`: all criteria met, each has ≥1 metBy task, all metBy tasks done and in-project; also rechecks P8/P7 on `→ done`. No criteria → cannot reach done. Active sprints closed when project reaches `done`/`cancelled`.

Cancelled: reachable from registered/triaged/planning/delivering/acceptance; terminal with `done`.

## Key roles involved per stage (from ROSTER / PHASE_ROLE / design)

ROSTER is built from CAPABILITIES (tech office staffs 17 roles + 2 managers); managers (`orchestrator_lead`, `hermes_dispatcher`) are not staffable for task ownership. Phase/role eligibility follows roster phases + matrix role.

RACI (design §2 summary): Registration R/A Owner (C PO, I Orchestrator). Triage R/A PO (C Orchestrator, QA, I Owner). Planning R Orchestrator, A PO (C delivery roles, I Owner). Delivery R phase-matched, A PO (C QA, NetSec, DevOps/SRE, I Orchestrator). Acceptance verify: R QA, A PO (C NetSec, DevOps/SRE). Acceptance ratify: R PO, A Owner. Done R/A Orchestrator (C PO, I Owner). Cross-project timeline: A/R Orchestrator (C POs, I Owner).

Phase → default role (`PHASE_ROLE`, `agency.js`): Planning → `product_owner_product_manager`; Analysis → `business_enablement`; Design → `ui_ux_designer`; Development → `software_engineer`; Review → `quality_assurance`; Deployment → `devops_sre`; Operations → `it_support_service_desk` (eligible roles constrained by roster/phases).

Approval gates (enforced on advance/accept/phase patch): `design_approval` guards entry to Development (approvers: `ui_ux_designer`, `product_owner_product_manager`). `security_signoff` guards entry to Deployment (approvers: `network_and_security`, `security_operations_soc`). Project acceptance: only `product_owner_product_manager` or `client` may accept project (P8); task acceptance lane typically client/orchestrator/PO per task rules (PO is key decider for project acceptance).

## Top 10 requirements (bullets)

1. **Typed, falsifiable acceptance criteria (P2):** Checklist required before leaving Triage; each criterion is a single falsifiable claim (validated) — goals/boilerplate rejected.
2. **P1 sprint rule:** No active sprint may exist while project is `registered` or `triaged`; creating/opening sprint blocked in those stages.
3. **Deliverable required to close work (P3):** Task cannot reach `done` without `deliverable.summary`; code deliverables must include `ref` (commit SHA) and refs must resolve where required.
4. **Project done gates (P4):** `acceptance → done` only when all criteria met, each has ≥1 `metBy`, all metBy tasks `done` and belong to project; `no_acceptance_criteria` blocks.
5. **Separation of duties (P7/P8):** Producer of evidence cannot accept (P7); only PO or client may accept project (P8). QA verifies, PO decides (accept/change requests).
6. **Two-act acceptance:** Verification records `met/unmet` with evidence (met freezes); decision is PO accept → done or request changes → planning (clears verdicts/evidence).
7. **Stage transitions enforced by machine:** Project moves via `transitionProject`/pipeline rules (`PROJECT_TRANSITIONS`), not ad hoc; illegal moves refused with reasons.
8. **Capacity & resourcing constraints:** Tasks need valid role/phase eligibility and estimate; assignment respects capacity (role/token/budget rules apply). Orchestrator owns cross-project sequencing (P9).
9. **Gated delivery phases:** Design approval before Development; security sign-off before Deployment; unsigned gates block advance/accept paths as enforced.
10. **Traceability & integrity:** Project↔sprint↔task links enforced (P5 context), metrics scoped to project (P6), and status/transition rules prevent bypassing acceptance/closure rules (e.g. cannot close done from outside allowed paths).

## Gaps/notes (reviewed by researcher)

- Roster count is overstated: `DEFAULT_ROSTER` has 17 capabilities total (15 staffable + 2 managers: `orchestrator_lead`, `hermes_dispatcher`), not "17 roles + 2 managers" (`agency.js:275-296`, `:337-340`).
- Task status vocabulary is seven (`backlog, ready, in_progress, review, blocked, done, cancelled`; `agency.js:402`); only three review-lane edges are guarded (`STATUS_TRANSITIONS`, `agency.js:428-432`), and all other status writes are accepted from any authenticated caller (`agency.js:2287`).
- The `verify` route (`server.js:3808-3814`) checks no acting role, so the same role may verify a criterion and accept the project — a documented "not enforced" gap.
- The `security_signoff` gate carries no recoverability attestation in code (`approveGate`, `agency.js:2394-2454`); the DevOps/SRE recoverability check exists only as a standing rule in `AGENTS.md`.