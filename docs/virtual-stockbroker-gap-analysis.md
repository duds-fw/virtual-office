# Virtual Stockbroker Company — Phase B Gap Analysis

## 1 Scope and method

This report maps the existing duDDev virtual-office capabilities against the
required virtual stockbroker company functions. It distinguishes confirmed
reusable capabilities, weakly supported capabilities, and missing capabilities.
It does not implement any new system, connect to markets, enable live trading, create
market data, or change office infrastructure.

Capacities evaluated:
- Task and project management.
- Phase and work ownership.
- Documentation conventions.
- Audit journal and evidence capture.
- Role and security separation.
- Security-gated deployment.
- Activity and capacity reporting.

## 2 Stockbroker company requirements extracted from the starter mission

Required establishment functions and corresponding capabilities:

| Requirement | Core capability required | Existing support |
|---|---|---|
| Company charter and mission | Governance docs and project records | Partial |
| Organization and reporting relationships | Role matrix, phase eligibility | Strong |
| Department mandates | Role/scope documentation | Partial |
| Role definitions and authority | Matrix roles and gates | Partial |
| Goals and KPIs | Reporting conventions | Weak |
| Market scope | Domain-specific material only | None yet |
| Research lifecycle | Process documentation | Partial |
| Risk, governance, compliance | Security roles and gates | Partial |
| Operating workflows | Task lifecycle and SOP | Strong |
| Implementation roadmap | Project planning conventions | Strong |
| Decision register | Blocked reasons and logs | Partial |
| Validation | QA and security separation | Strong |

## 3 Existing capability inventory

### 3.1 Strong existing capabilities

| Capability | How it is provided | Stockbroker relevance |
|---|---|---|
| Phase-based delivery | Planning to Operations phases | Roadmap and controlled delivery |
| Role ownership | Eligibility by matrix role | Departments and boundaries |
| Capacity reporting | Role capacity and load | Workload control |
| Deliverables | Structured task deliverables | Artifact traceability |
| Activity journaling | Append-only journal | Audit evidence |
| Permission boundaries | Owner vs agent channel | Controlled evidence decisions |
| Security gate | Deployment sign-off | High-risk control |
| Governed readiness | Task statuses and gate results | Validation |
| Documentation launch artifacts | Docs directory conventions | Charter and reports |

### 3.2 Partially supported capabilities

| Capability | Current support | Missing piece |
|---|---|---|
| Department mandates | Role definitions exist but not company-specific | Company-specific charter |
| Company authority | Existing authority levels but not stockbroker action catalog | Delegation matrix |
| KPI tracking | Capacity/activity data only | Business KPI document and formula |
| Market table | No specific market content | Market scope table |
| Security controls | Security roles and deployment gate | Company risk architecture |
| Audit trail | Journal and artifact references | schema for records |
| Escalation | Blocked and ticket mechanisms | Incident classification taxonomy |
| Executive reporting | Project task and activity logs | Business KPI and runway report |
| Reconciliation | Not implemented | Finance and operation workflow document |

### 3.3 Missing capabilities

No implementation support exists today for:

1. Trading and investment research data workflows.
2. Research evidence and experiment records.
3. Backtesting and historical evaluation workflows.
4. Portfolio simulation.
5. Paper trading execution.
6. Deterministic pre-trade risk controls.
7. Risk-limit and authorization lifecycle.
8. Multi-market instrument definitions.
9. Market-calendar and session rules.
10. Currency and portfolio valuation.
11. Reconciliation and simulated accounting.
12. Transaction cost and execution quality analysis.
13. Compliance review queue.
14. Audit evidence retention index.
15. Incident suspension procedure documentation.
16. Model-governance approvals.
17. Autonomous schedule and synchronization design.
18. Controlled live-integration review workflow for the future.

## 4 Detailed requirements mapping

### 4.1 Organizational governance

| Stockbroker requirement | Existing capability required | Status |
|---|---|---|
| Company charter | Can reuse document model | Partial |
| Organization/reporting | Role phases and team capacity | Strong |
| Department mandates | Docs and project-task standard | Partial |
| Role definitions | Matrix role list | Strong |
| Authority delegation matrix | Authority levels in SOP and D10 | Strong baseline, company completion pending |
| Service Desk / support | IT Support role | Reusable |
| Security separation | Distinct security roles and gate | Reusable |

### 4.2 Research and investment technology

| Requirement | Status | Major gap |
|---|---|---|
| Research capability catalog | Partial | Specific methodology documentation |
| Quantitative research | Missing workflow | Data engineering and experiment tracking |
| Fundamental/macro research | Missing workflow | Source collection and distribution |
| Event and news tracking | Missing | Event identification rules |
| Thesis lifecycle | Missing | Promotion, validation, archive workflow |
| Backtesting | Missing | Data scope and data quality requirements |
| Backtest result integrity | Missing | Reproducibility policy |
| Simulated execution | Missing | Order states and paper trading |
| Portfolio construction | Missing | Cross-strategy allocation framework |
| Performance and attribution | Missing | Benchmark and reporting style |
| Execution quality analysis | Missing | TCA model definitions |

### 4.3 Risk and compliance

| Requirement | Status | Gap |
|---|---|---|
| Pretrade risk checks | Not implemented | Deterministic software requirements |
| Position and concentration limits | Not implemented | Data model and ownership |
| Leverage and funding controls | Not implemented | Market-specific parameters |
| Liquidity controls | Not implemented | Rule set and triggers |
| Drawdown controls | Not implemented | Threshold ownership and escalation |
| Cross-market exposure | Not implemented | Aggregation model |
| Emergency suspension | Not implemented | Runbook format and permissions |
| Regulatory inventory | Missing | Jurisdiction assessment |
| Audit trail retention | Partial via journal | Retention period and index |
| Model governance | Missing | Change management criteria |
| Compliance review | Missing | Queue, reviewers, and records |

### 4.4 Audit and operations

| Requirement | Status | Support |
|---|---|---|
| Deterministic accounting | Missing | simulated cash and reconciliation docs |
| Accounting correctness evidence | Partial | Journal and gate records |
| Exception reporting | Partial | Task state and activity |
| Operational support | Seats/role exist | Incident runbook missing |
| Continuous monitoring | Partial | Metrics baseline usable |

## 5 Reuse vs proposal classification

### 5.1 Confirmed existing sources

These sources can be reused after citation rather than replaced:

- Owner decision D10 two-channel governance.
- SOP phase and gate model.
- Role eligibility table.
- Office activity journal.
- Task, status, dependency, and deliverable model.
- Quadrant-structured report conventions.

### 5.2 Proposed additions requiring adoption

These items are not currently established policy:

- Company-specific department mandate document.
- Company-specific delegation catalog.
- Risk/tax controls document.
- KPI and business reporting formula.
- Market scope decision register.
- Model governance procedure.
- Operations and incident-runbook document.
- Audit inventory and retention model.
- Paper-trading workflow specification.
- Implementation roadmap priorities.

### 5.3 Recommendations that can proceed without a strategic owner decision

- Continue using existing task lifecycle.
- Keep office documents in `docs/`.
- Keep all change non-live only.
- Retention of an audit journal as the baseline evidence method.
- Security gate preservation.
- role-based delegation templates.

### 5.4 Recommendations requiring owner authorization

- Different market priorities.
- Risk tolerances with business outcomes.
- Any transition beyond paper trading.
- Budget changes or new role/budget.
- Any operational due date commitments.

## 6 Dependency analysis

The missing capabilities should be delivered in this dependency order:

1. Company charter and mission.
2. Organization and reporting relationships.
3 . Department mandates.
4. Agent roles and delegated authority.
5. Company goals and KPIs.
6. Investment research lifecycle.
7. Market scope.
8. Risk, compliance, and governance.
9. Workflows and separation of duties.
10. Implementation roadmap.
11. Validation checkpoint.
12. Requirements and decisions register.

This order preserves the starter sequence and prevents designing workflows before
ownership and risk boundaries exist.

## 7 Conflicts to carry forward

- Business office roles assume readiness ahead of artifacts.
- Market scope and company priority remain unresolved.
- Regulatory conclusion cannot be asserted in advance.
- KPIs depend on ownership maturation.
- Risk/audit schema requires data model research.
- No empirical or backtesting claims can be generated yet.
- Operating workflows for paper trading require execution design.
- Security controls must remain machine-enforced.

## 8 Gap summary

The office is strong in governance, documentation workflow, role assignment, and
security gating. It is missing the domain-specific stockbroker artifacts, market
analysis, portfolio and risk model structures, and implementation roadmap content.
Existing controls mean the company can be established safely without live capital.

## 9 Next task sequencing

After this gap report, the required next work is organization and reporting
relationship definition. That artifact should feed roles, authority, and then
risk workflows. The final implementation roadmap should not be written as a
standalone view; it must reference dependencies and control gates.
