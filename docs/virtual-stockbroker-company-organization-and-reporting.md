# Virtual Stockbroker Company — Organization and Reporting Relationships

## 1 Purpose and scope

This document defines the proposed organization, department boundaries, reporting
relationships, and ownership model for the Virtual Stockbroker Company. It is a
documentation artifact only and does not implement live trading, exchange
connections, market data workflows, or business operations.

The office's existing governance remains authoritative. This proposal must be
ratified through normal office and owner authorization before it becomes
established company policy.

## 2 Company mission

Establish a governed autonomous AI trading and investment research organization
that conducts quantitative, fundamental, macroeconomic, and event-driven research
across multiple financial markets; constructs and evaluates simulated portfolios;
operates authorized research workflows; manages risk independently; and maintains
compliance, governance, audit, and improvement capability.

Operational priority: reproducibility, risk-adjusted performance, capital
preservation, and operational integrity over speculative returns or activity
maximization.

## 3 Top-level organizational chart

Executive Office
- Lead Orchestrator, as executive coordination and sequencing lead.
- Product Owner, as governance and program coordinator.
- Business Enablement as organizational and policy design lead support.
- Dispatcher for cross-functional scheduling support.

Reporting principle: organizational influence follows documented role, not
whether an agent is available. An unowned task stays unstaffed until eligible
and capacity exist.

```
Owner (strategic authority)
    |
    +-- Executive Office (Lead Orchestrator / Product Owner / Business Enablement)
         |
         +-- Investment Research
         +-- Portfolio Management
         +-- Trading and Execution (Simulated/Paper only)
         +-- Risk Management
         +-- Compliance and Governance
         +-- Technology and Data
         +-- Finance and Operations
         +-- Quality Assurance (independent)
```

## 4 Department definitions and mandates

### 4.1 Executive Office

Mandate:
- Define company strategy, mission, and priorities.
- Allocate resources and roles.
- Coordinate departments.
- Monitor performance and report to owner.
- Approve company policy in accordance with SOP/governance rules.

Interface:
- Coordinates with every department.
- Escalates strategic decisions, scope, budget, dates, and risk choices.
- Owns roadmap sequencing but does not override protected controls.

### 4.2 Investment Research

Mandate:
- Quantitative/statistical analysis.
- Fundamental and macroeconomic research.
- Market intelligence and events.
- Thesis development.
- Research evidence and strategy validation.

Roles:
- Data Analyst, AI Engineer, Business Enablement.

Outputs:
- Research briefs and evidence packs.
- Candidate strategy proposals.
- Backtest hypotheses.
- Research quality observations.

Controls:
- No strategy promotion without validation.
- Assertions require evidence and assumptions.
- Research confidence is not execution authority.

### 4.3 Portfolio Management

Mandate:
- Asset allocation and portfolio construction.
- Strategy selection and allocation.
- Exposure and concentration analysis.
- Rebalancing recommendations.
- Performance and attribution.

Roles:
- AI Engineer, Data Analyst, Business Enablement, Product Owner.

Outputs:
- Proposed portfolios.
- Allocation scenarios, and attribution hypotheses.
- Rebalancing recommendations.

Controls:
- Simulated allocations only until authorized.
- Risk and compliance sign-off before promotion.
- No self-approval of decisions with capital impact.

### 4.4 Trading and Execution

Mandate:
- Trade planning and order management.
- Paper trading and order state tracking.
- Execution quality and cost analysis.
- Failure handling and order-state monitoring.
- Market-specific adapter requirements as specification only.

Roles:
- Software Engineer, Database Engineer, Technology/Data functions.

Constraints:
- No live brokerage or exchange connection during establishment.
- No credential, account, or adapter implementation now.
- Order pathways may only be documented as future proposals.

### 4.5 Risk Management

Mandate:
Independent:
- Pre-trade and operating risk review.
- Position, leverage, liquidity, concentration, and drawdown controls.
- Cross-market exposure aggregation.
- Monitoring and escalation.
- Suspension and emergency procedures.

Roles:
- Quality Assurance, Network & Security, Security Operations.

Principle:
Risk must be independent of any department that benefits from strategy performance.

### 4.6 Compliance and Governance

Mandate:
- Identify potentially applicable regulatory obligations.
- Maintain policy and control inventories.
- Review unauthorized or suspicious activity.
- Preserve evidence and audit trails.
- Model governance and authority change review.

Roles:
- Security Operations, Business Enablement, Product Owner.

Boundary:
This is not a licensed or legally certified entity statement. It is a control
inventory and review function.

### 4.7 Technology and Data

Mandate:
- Market-data ingestion and normalization architecture.
- Research infrastructure and backtesting.
- Trading and portfolio platform engineering.
- Identity, access control, secrets and cybersecurity.
- Infrastructure reliability, monitoring, and incident response.

Roles:
- Software Engineer, Database Engineer, Data Analyst, AI Engineer, DevOps/SRE,
  Cloud Engineering, IT Infrastructure.

Boundaries:
- No infrastructure mutation beyond current and existing documents.
- No secrets generation or live integration setup during establishment task.

### 4.8 Finance and Operations

Mandate:
- Simulated cash and portfolio accounting.
- Trade and position reconciliation.
- Fee and transaction-cost accounting.
- Performance reporting.
- Exceptions and operations reporting.

Roles:
- Business Enablement, Finance support, Service Desk, DevOps-SRE.

Boundary:
All financial outputs are simulated or assumed unless specifically authorized
and evidenced separately.

## 5 Department interaction boundaries

| Pair | Required boundary |
|---|---|
| Research vs Portfolio | Research evidence supports, but portfolio output remains a proposal. |
| Execution vs Risk | Execution may not bypass risk review. |
| Portfolio vs Risk | Risk can block, conditioned, or flag paper changes. |
| Technology vs Security | Security reviews access and control modifications. |
| Compliance vs Departments | Compliance can request evidence or escalation without ownership of results. |
| QA vs Implementation | QA validates but does not author or release policy changes. |
| Executive vs Controls | Executive may not override protected constraints for performance. |

## 6 Reporting relationships

### 6.1 Primary reporting map

- Executive Office -> reports to the owner level, and receives department
  status updates.
- Investment Research -> reports planning and findings to Executive Office.
- Portfolio Management -> reports allocations and scenarios to Executive Office.
- Trading/Execution -> reports simulated operational status to Technology and
  Executive Office.
- Risk Management -> reports independently to Security and Executive Office.
- Compliance/Governance -> reports controls and exceptions to Security and
  Executive Office.
- Technology/Data -> reports implementation/design updates to Executive Office.
- Finance/Operations -> reports simulated accounting and exceptions to Executive.
- QA -> reports validation outcomes to Executive and Security as needed.

### 6.2 Independence rules

1. Risk team does not report through a strategy owner.
2. Compliance reports unsafe activity without department veto.
3. QA may block closure tasks when acceptance criteria are unmet.
4. Executive can sequence work only in accordance with gates.
5. Agents may receive new tasks only through eligible assignment.

## 7 Delegation and authority boundaries

### 7.1 Autonomy statement

Agents may autonomously perform authorized research, run approved evaluations,
coordinate tasks, produce reports, and operate simulated workflows. They may not
self-approve permission changes or bypass hard controls.

### 7.2 Specific forbidden actions

Agents must not:
- Modify their own permissions.
- Bypass or disable deterministic risk limits.
- Approve their own privileged access or risk-limit increases.
- Treat research confidence as approval to act.
- Enable live market access or use real capital.
- Conceal failed checks, rejections, losses, or incidents.

### 7.3 Emergency suspension

Risk roles can recommend emergency suspension of paper workflows for safety. Any
actual suspension is recorded and escalated. Executive can coordinate
communication but cannot normalize a protected failure.

## 8 Department mandates and functional ownership

| Department | Primary owner classes | Reused office roles |
|---|---|---|
| Executive Office | Owner + PO/Orchestrator/BE | orch, hermes, po, be |
| Investment Research | Data and AI plus BE | da, aie, be |
| Portfolio Management | Product, AI, Data | po, aie, da |
| Trading and Execution | SE/DB/Emergency Data | se, de, da |
| Risk Management | QA and Security | qa, ns, soc |
| Compliance/Governance | Security + BE + PO | ns, soc, be, po |
| Technology/Data | SE/DB/DA/AIE/DevOps/Cloud/IT | se, de, da, aie, ux, dso, ce, iti |
| Finance/Operations | BE/Finance/Admin/Service Desk | be, dso, sd |
| Quality Assurance | QA | qa |

## 9 Enterprise reporting conventions

Reports should include:
- scope and evidence used,
- reused and newly proposed elements,
- independent review findings,
- blocked issue classification,
- owner-level decisions outstanding,
- recommendations for sequencing.

Report evidence should be attached to tasks as `kind=doc` deliverables when it
is a planning artifact.

## 10 Multi-market scope posture

Candidate markets include:
- equities and ETFs
- futures
- foreign exchange
- digital assets and cryptocurrency

Market capability is currently candidate capacity only, not implementation.
Market specifics such as settlement, currency conversion, leverage, margin, and
fee behavior must be documented before any paper trading is designed.

Begin with historical research, backtesting, and paper trading. Do not connect
to live accounts, wallets, exchanges, or brokerages in this establishment phase.

## 11 Requirements for later artifacts

1. Required KPI and business objective document.
2. Research and strategy lifecycle details.
3. Autonomous workflows and separation of duties.
4. Risk, compliance and governance details.
5. KPI measurement and scorecard definition.
6. Implementation roadmap with dependencies.
7. Requirements and decisions register updates.
8. One final validation report.
9. Establish package documentation.

## 12 Boundary statement

This chart documents proposed organization. It does not create a licensed entity
and does not implement any operational system. It preserves existing office
controls and prior file preservation requirements.

## 13 Chief recommendation

The company should be established by reuse of existing role structure in the
defined sequence: discovery, gap analysis, organization, roles/authority, KPIs,
workflows, risk/compliance, roadmap, validation, and completion report.
