# Agency Workflow & Requirements Map (Virtual Office)

**Status:** derived summary (from `docs/design-project-pipeline.md`, `docs/agency-decisions.md`, `docs/sop-virtual-office.md`, `docs/agency-workflow-requirements.md`, and `agency.js` behavior). Use as a working map, not a replacement for those sources.

## 1. Six-stage pipeline (project lifecycle)

Stages stored on `projects[].status` (`project-pipeline.js` PROJECT_STATUSES):
`registered → triaged → planning → delivering → acceptance → done`; `cancelled` reachable from any live stage; `done`/`cancelled` terminal. `active` is a derived alias for `planning`/`delivering`, never stored.

| # | Stage | Entry | Exit | Accountable (RACI A) |
|---|---|---|---|---|
| 1 | Registration | An ask exists | Project created with goal + acceptance bar | Owner |
| 2 | Triage | Registered | Scoped: budget, deadline, acceptance checklist | Product Owner |
| 3 | Planning | Triaged | Sprints opened, tasks with estimates + owners | Product Owner (PO + Orchestrator R) |
| 4 | Delivery | Planned | All sprint work done; checklist evidenced | Product Owner (delivery roles R) |
| 5 | Acceptance | Delivered | PO accepts or requests changes (QA verifies) | Product Owner (Owner ratifies strategic change) |
| 6 | Done | Accepted | Closed; lessons recorded | Orchestrator |

Acceptance is two acts: QA marks each criterion `met`/`unmet` against evidence; PO accepts or requests changes. Owner ratifies only when scope, budget or risk changes. Delivery role and accepting role are always different.

## 2. Task-level phases and statuses

Task phases (`agency.js` PHASES): Planning, Analysis, Design, Development, Review, Deployment, Operations.
Task statuses: backlog, ready, in_progress, review, blocked, done, cancelled. Open statuses: ready, in_progress, review.

## 3. Role roster (default tech office)

From `CAPABILITIES` (`agency.js`); default roster staffs 21 capabilities across 7 departments. Capacity per role per 2-week sprint (hours); token budget 4,000,000/day (orchestrator unlimited).

- **Lead/dispatch:** Orchestrator (orchestrator_lead, 40h, all phases), Hermes (hermes_dispatcher, 20h, all phases).
- **Planning/Analysis:** Product Owner (product_owner_product_manager, 24h), Biz Enablement (business_enablement, 16h), Data Analyst (data_analyst, 24h).
- **Design/Development:** UI/UX (ui_ux_designer, 32h), Software Eng (software_engineer, 40h), Database Eng (database_engineer, 32h), AI Eng (ai_engineer, 32h).
- **Review:** QA (quality_assurance, 32h), NetSec (network_and_security, 24h), SOC (security_operations_soc, 20h).
- **Deployment/Operations:** DevOps/SRE (devops_sre, 32h), Cloud Eng (cloud_engineer, 24h), IT Infra (it_infrastructure, 24h), DBA (database_administrator, 20h), Service Desk (it_support_service_desk, 24h).
- **Governance (Foundry, D11):** Corp Planning (corporate_planning, 24h), Enterprise Arch (enterprise_architecture, 24h), Governance & Audit (governance_audit, 24h), PO Myoo R&D (product_owner_myoo_rnd, 24h). Do not approve gates or accept delivered work.
- **Trading (not staffed by tech office):** trader_execution, market_maker, risk_manager, broker_dealer_compliance, finance_operations.

## 4. Approval gates

| Gate | Phase entered | Approver roles |
|---|---|---|
| design_approval | Development | ui_ux_designer, product_owner_product_manager |
| security_signoff | Deployment | network_and_security, security_operations_soc |

Acceptance gate: only `product_owner_product_manager` or `client` may accept a project (P8); the acceptor must not have produced a delivery or verified criteria (P7, SOP-3.2).
Escalation path for blocked work: Product Owner → Orchestrator → Client.

## 5. Key transition rules

Task transitions (`STATUS_TRANSITIONS`): in_progress→review (executor submits), review→done (acceptor accepts), review→in_progress (changes requested). A task reaches `done` only with a `deliverable` with `summary`; code kind requires `ref` carrying commit SHA.

Project transitions (`project-pipeline.js` PROJECT_TRANSITIONS): registered→triaged/cancelled; triaged→planning/cancelled; planning→delivering/cancelled; delivering→acceptance/cancelled; acceptance→done/planning/cancelled; done/cancelled terminal. `cancelled` reachable from any live stage.

Rules:
- Sprint isolation: `sprint_project_mismatch` when task sprint belongs to another project.
- Phase change on a task requires `advanceTask` (gate walk); plain status write cannot close work.
- Gate approval required before entering gated phase.
- Active sprint required for delivery; no active sprint before planning (P1).

## 6. Invariants P1-P9

- P1 — Project in registered/triaged has no active sprint.
- P1b — Sprint never outlives its project; done/cancelled closes active sprint.
- P2 — Project leaves triaged only if acceptanceCriteria non-empty and every criterion has non-empty falsifiable text.
- P3 — Task reaches done only if deliverable.summary is set (code kind also requires ref with commit SHA).
- P4 — Project reaches done only if every criterion met, at least one metBy task, all referenced tasks done.
- P5 — Every task's projectId matches its sprint's projectId.
- P6 — metrics() is project-scoped (optional projectId, default active project).
- P7 — Role that performed delivery may not accept that delivery (accepting role differs from every metBy producer and from verifier).
- P8 — Only product_owner_product_manager or client may accept a project.
- P9 — Orchestrator owns cross-project delivery timeline; no project advanced ahead of another on same role capacity without explicit sequencing.

## 7. Requirements checklist

- [ ] No project work before triage; registered project cannot be worked.
- [ ] Acceptance criteria are typed binary checklist; falsifiability enforced at write time.
- [ ] Every task carries estimate (0.25–200h) and owning role; role must be eligible for phase.
- [ ] Do not exceed project budget; overrun raised as report item, not spent.
- [ ] Deliverable recorded before done; code deliverable carries commit SHA.
- [ ] Cross-project capacity shared; autonomy ticks one project per tick.
- [ ] Legacy `active` status migrates to `delivering`; unknown status to `registered` (original kept as legacyStatus).
- [ ] Server is source of truth for state; do not edit state/ while running.
- [ ] Local commit before task leaves in_progress for code changes; never push/tag/PR without owner approval; never commit state/.
- [ ] Client-visible changes verified in real browser via playwright.
- [ ] Error codes stable (e.g. project_not_registered, no_acceptance_criteria, criterion_not_falsifiable, missing_deliverable, illegal_project_transition, acceptance_not_met, criterion_unverified, self_acceptance, acceptor_not_authorised, sprint_project_mismatch).
- [ ] Security: validate raw input at trust boundaries; derive roles from server state; never accept caller-supplied verdict.
- [ ] Owner token secret; no secrets in repo.
- [ ] Zero runtime dependencies; CommonJS.
- [ ] Roster validation at load: every phase staffed, every gate approvable, at least one acceptor, no duplicate matrix roles.
- [ ] Cross-project timeline and slips are Orchestrator's call unless scope/budget/committed date changes.
- [ ] Lessons recorded on done.
- [ ] Owner notified via digest; authority tier only for strategic forks.