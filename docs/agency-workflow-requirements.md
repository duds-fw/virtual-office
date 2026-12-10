# Agency Workflow & Requirements Map

**Status:** defined (Sprint 1 — Agency Foundation)  
**Owner:** Business Enablement (be)  
**Project:** proj_office_build — Build the Virtual Office to work like a real agency  
**Last updated:** 2026-12-11

Grounded in `agency.js`, `project-pipeline.js`, `docs/project-task-engine.md`, `docs/project-sprint-task-data-model.md`, and `docs/agency-decisions.md`.

## 1. Actors & authority

| Actor | Matrix role (roster id) | Authority (scope) |
|---|---|---|
| Owner / Client | `client` | Strategic decisions: scope, acceptance, sprint priority, spend beyond budget, risk acceptance, approach forks. Board + client scopes. |
| Orchestrator | `orchestrator_lead` | `control`: dispatch, cross-project sequencing, escalate to owner, run tick. Does not do delivery work itself. |
| Product Owner / PM | `product_owner_product_manager` | `approve`: triage, planning, acceptance (PO act), escalation level 1. |
| Business Enablement | `business_enablement` | Execution: requirements/analysis artifacts. |
| UI/UX Designer | `ui_ux_designer` | `approve`: design, design-approval gate. |
| Software Engineer | `software_engineer` | Execution: implementation. |
| QA | `quality_assurance` | Execution: verification; marks criteria met/unmet with evidence (cannot accept own delivery). |
| DevOps/SRE | `devops_sre` | `control`: deployment, recoverability check. |
| Network & Security | `network_and_security` | `approve`: security sign-off gate. |
| IT Support / Service Desk | `it_support_service_desk` | Execution: operations/runbook/SLA monitoring. |

Escalation path (blocked work): agent -> PM (PO) -> Orchestrator -> client (owner). Execution choices stay with the office; strategic forks go to owner.

## 2. Core workflow stages (RACI)

Pipeline (one accountable role per stage, `project-pipeline.js`):  
`registered` (owner) -> `triaged` (PO) -> `planning` (PO+Orchestrator) -> `delivering` (phase-matched roles) -> `acceptance` (QA verifies, PO accepts) -> `done` (Orchestrator). `cancelled` is allowed from any live stage; `done/cancelled` terminal.

- Intake/Registration: owner registers project (name, goal, client, budgetHours, dueAt).
- Triage: PO confirms scope/priority; non-empty falsifiable acceptance criteria required before leaving `triaged`.
- Planning: sprint created (active per project), tasks defined with phase/role/estimate/owner.
- Delivery: tasks executed by phase-matched roles; gates enforced.
- Acceptance: QA marks each criterion `met/unmet` with evidence; PO accepts or requests changes; owner ratifies only on scope/budget/risk change. Accepting role must differ from producer (P7/P8).
- Done: every criterion met and every referenced task done (P4).

## 3. Task lifecycle

Phases (in order): `Planning -> Analysis -> Design -> Development -> Review -> Deployment -> Operations`.

Statuses: `backlog | ready | in_progress | review | blocked | done | cancelled`.  
Named lanes: executor submits `in_progress -> review`; acceptor closes `review -> done` (accept) or `review -> in_progress` (changes requested). Direct `done` write is refused outside the allowed lane/advance rule.

Gates (must be approved before entering phase): `Development` requires `design_approval` (approver: ui_ux_designer or product_owner_product_manager); `Deployment` requires `security_signoff` (approver: network_and_security or security_operations_soc).

Assignment/capacity: task must belong to existing project (and sprint of same project if set); owner must be role/phase-eligible; committed hours reserve capacity (a full owner is fully booked, not blocked); over-capacity requires rebalance to a free same-role agent.

Deliverable: a task reaches `done` only with a deliverable (kind/summary/ref). Code deliverable ref carries a commit SHA (bare for office repo, `<repo>:<sha>` for registered external repo).

## 4. Functional requirements

### Projects / sprints / tasks
- R1. System shall create/list/update projects with goal, acceptanceCriteria[], budgetHours, dueAt, status.
- R2. System shall enforce project stage transitions per `project-pipeline.js` (no skipping; P1/P1b/P2/P4).
- R3. System shall create sprints per project with one active sprint at a time; creating a new active sprint closes the prior active sprint.
- R4. System shall create tasks with projectId, optional sprintId (same project), phase, role, estimateHours (0.25–200), owner, status.
- R5. System shall advance tasks stepwise by phase and block advance when a required gate is unapproved.

### Gates / approvals
- R6. System shall record gate approvals with approver identity/role and reject unqualified approvers.
- R7. System shall prevent entry to gated phases without recorded approval.

### Capacity / workload
- R8. System shall track per-role capacity (committed vs ceiling) and expose workload/utilization.
- R9. System shall allow staffing of ready/in_progress tasks owned within capacity; backlog waits for capacity/eligible role.
- R10. System shall flag over-capacity owners for rebalance; equal-to-ceiling is not over-capacity.

### Metrics / reporting
- R11. System shall expose board state, workload, metrics (velocity/SLA/lead/utilization), health, and standup summary via API.
- R12. System shall report per-role token spend and enforce daily/per-role token budgets (uncapped orchestrator).

### Client / owner communications
- R13. System shall record owner decisions (pending/decided) and expose pending count; only strategic matters create decisions.
- R14. System shall support owner notifications and standup/digest reporting without leaking secrets.

### Autonomy / safety
- R15. Autonomy tick shall classify work, delegate to named role subagents (max 3 calls/tick), and record deliverable+review submission.
- R16. System shall refuse unauthenticated board writes (401) and enforce scope by matrix role.

## 5. Non-functional constraints

- N1. Token discipline: filter at source, no large payloads in context; prefer rtk/caveman; bounded delegation/output.
- N2. Server owns state in memory; agents must not edit `state/` while server runs; state/ never committed.
- N3. Every code/doc change committed locally before task leaves `in_progress`; deliverable ref must name committed artifact (code ref includes SHA). Never push/open PR/tag/release without owner go-ahead.
- N4. Office root stays clean at tick end (`git status --porcelain` empty). No secrets/credentials committed.
- N5. Client-visible UI changes require real-browser verification (playwright MCP); no hand-rolled HTTP UI assertions.
- N6. A change is done only with evidence: run relevant checks/tests and report real output.
