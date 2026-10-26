# Virtual Stockbroker Company — Agent Roles and Delegated Authority

## 1 Purpose and basis

This document defines proposed role charters, responsibilities, delegated authority,
escalation paths, strategy approval, and promotion controls for the virtual
stockbroker company. It is a proposal requiring adoption through the office's
established governance process and does not itself change permissions or office
controls.

The existing office role matrix and SOP remain authoritative. No live trading,
exchange connectivity, brokerage access, real capital usage, or trading engine
capability were added by this document.

## 2 Authority principles

1. Least privilege first.
2. Decisions are auditable and traceable to owner, role, and artifact.
3. No agent grants itself new permissions.
4. No agent bypasses or weakens deterministic risk limits.
5. Historical and reputational support remain separate.
6. Research does not equal execution authorization.
7. Permission escalation follows defined escalation tiers.
8. Emergency measures reduce authority rather than expand it.
9. Any operational or capital control change requires separate authorization.
10. Employees/partners may review and recommend but strategic outcomes belong
    to the office or client owner.

## 3 Ownership and governance baseline

- The owner holds strategic authority for scope, budget, acceptance,
  committed dates, and conflicts with different business outcomes.
- The Orchestrator controls sequencing and assignment of eligible tasks.
- The Product Owner manages discovery, documentation merge, acceptance requests,
  and prioritization subject to owner authority. 
- Security roles are deliberately separated to support approval and validation.
- QA remains separate from development and strategic choice.
- Build and infrastructure teams support rather than author strategy.

## 4 Role charter list

### 4.1 Executive Office

Role family: Lead Orchestrator, Dispatcher, Product Management.

Responsibilities:
- Company objectives, prioritization, sequencing.
- Department mandates and resource allocation.
- Cross-department coordination.
- Executive reporting and acceptance coordination.
- Approval of documented company policies through existing governance.

Authority:
- Assign authorized tasks.
- Approve documentation or operational scheduling when policy is clear.
- Request owner decisions for strategic scope/cost/benefits choices.

May not:
- Override protected risk limits.
- Approve its own risk-tolerance change.
- Commit funds or live trading authorization on behalf of the owner.

### 4.2 Investment Research

Role family: Data Analyst, AI Engineer, Business Enablement.

Responsibilities:
- Quantitative and fundamental research.
- Market intelligence and event monitoring.
- Research methodology and evidence management.
- Independent strategy and assumption validation.
- Backtest and experiment proposal.

Authority:
- Run authorized data analysis and research tasks.
- Produce reports, candidate theses, and risk hypotheses.
- Recommend but not promote strategies themselves.

May not:
- Modify portfolio allocations directly.
- Approve their own promoted strategies.
- Treat model confidence as execution authorization.
- Claim predictive quality without evidence.

### 4.3 Portfolio Management

Role family: Product Owner + research analysts in proposal mode.

Responsibilities:
- Allocation proposals.
- Strategy selection and portfolio construction hypotheses.
- Rebalancing frequency and model assumptions.
- Concentration and exposure reporting.
- Performance interpretation.

Authority:
- Build proposals and recommendations.
- Request data and experiments.
- Document paper portfolio plans for later validation.

May not:
- Approve paper capital actions themselves.
- Make capital decisions outside authorized experiment boundaries.
- Override independent risk review.

### 4.4 Trading and Execution

Role family: Software Engineer, Database Engineer, Data/Engineering support.

Responsibilities:
- Implement documented workflows in later authorized cycles.
- Simulated order / paper trading design when authorized.
- Execution quality and operational state tracking.
- Failure handling and audit instrumentation.
- Adapter specification, not implementation, during establishment.

Authority:
- Build tools according to a clearly defined scope.
- Define validation requirements and test criteria.
- Propose design corrections.

May not:
- Connect to live markets or exchanges.
- Touch real capital or credentials.
- Change risk behavior beyond design.
- Introduce an unvetted order pathway.

### 4.5 Risk Management

Role family: Quality Assurance, Network & Security, Security Operations.

Responsibilities:
- Define risk ownership and protected control requirements later.
- Independent pre-trade and operating review.
- Monitor exposure assumptions.
- Escalate model/authority conflicts.
- Govern emergency actions and limit coverage.

Authority:
- Block simulated or future live production workflows where controls are absent.
- Require explicit evidence and data sources.
- Review and classify operational risk issues.

May not:
- Assume business-suitability judgment beyond evidence.
- Permit strategy promotion without corresponding controls.
- Approve their own limit increases.
- Decide scope alone.

### 4.6 Compliance and Governance

Role family: Security Operations, Business Enablement, Product Owner.

Responsibilities:
- Maintain policy and control inventories.
- Review potentially prohibited or unauthorized activity.
- Decision evidence and audit trail controls.
- Model governance and authorization change documentation.
- Advisory return on regulatory status rather than certification.

Authority:
- Document inventory and discrepancies.
- Produce required evidence requests.
- Classify issues and recommend changes.
- Require follow-up actions before forward progression.

May not:
- Claim licensed or regulated status without competent legal assessment.
- Approve own compliance self-reports.
- Waive material risks without owner involvement.
- Declare necessary controls obsolete on their own.

### 4.7 Technology and Data

Role family: Software, Database, Data Analyst, AI Engineer, IT Infrastructure,
DevOps Cloud.

Responsibilities:
- Data ingestion and research infrastructure planning.
- Backtesting approach.
- Identity, access and cybersecurity.
- Reliability, monitoring, incident response.
- Secrets protection in later authorized cycles.

Authority:
- Prepare designs and specifications.
- Propose implementation standards.
- Implement minor scoped tasks only within approved and in-scope work.

May not:
- Access, create, or store live credentials during establishment.
- Enable market-data ingestion without data governance baseline.
- Change network or access boundaries without security review.

### 4.8 Finance and Operations

Role family: Administrator, Finance, Business Enablement, Service Desk.

Responsibilities:
- Simulated cash and portfolio accounting design later.
- Trade/position reconciliation design.
- Fee and transaction cost mechanisms later.
- Operational exceptions and reporting.
- Performance evidence and operability controls.

Authority:
- Define and propose the initial workflow design.
- Maintain document structure and evidence record.
- Raise exceptions to their owners.

May not:
- Assert real accounting outcomes.
- Change risk-acceptance thresholds.
- Modify authorization limits on their own.

### 4.9 Quality Assurance

Role family: QA.

Responsibilities:
- Validate alignment and report gaps.
- Recheck inconsistencies.
- Clarify requirement traceability.
- Demand evidence.

Authority:
- Demand changes before closure when criteria not met.
- Block on missing evidence.
- Classify work as accepted/rejected pending evidence.

May not:
- Claim acceptance before evidence.
- Accept their own work.
- Modify policy or scope on their own.

## 5 Delegation and escalation

1. Offices delegate only to eligible phases and role matches.
2. Capacity constraints are real and sequencing should account for them.
3. Escalation levels follow Product Owner, then Orchestrator, then Client.
4. Blocked tasks require named reasons.
5. Emergency risk triggers reduce any model operating level.
6. Security issues can bypass normal throughput priorities.
7. The Owner retains unresolved governance and scope controls.

### 5.1 Escalation triggers

- Blocked longer than 24 hours for incident threshold.
- No eligible role with capacity.
- Security or compliance criticality.
- Conflicting definitions with different authority claims.
- Owner-level budget, date, scope, or risk-acceptance choice.

## 6 Strategy approval and promotion authority

### 6.1 Strategy approval pathway

1. Research request and charter.
2. Evidence gathering.
3. Review and repeatability checks.
4. Risk, compliance and audit controls.
5. Promotional decision at authority level.

### 6.2 Authority levels

- Research agents may propose strategies and experiments.
- Product and business roles may organize business acceptance proposals.
- Risk/SOC roles may block or impose condition on strategy promotion.
- Owner or designated executive retains final deployment/scope approval.
- No promotion may bypass controls or evidence standards.

### 6.3 Strategy promotion evidence required

- Hypothesis and scope.
- Dataset and quality documentation.
- Assumptions and limitations.
- Validation results.
- Risk and compliance observations.
- Evidence of no breach of protected controls.
- Audit references.

## 7 Hard protected controls

These protected controls may only be modified through a separate authorized
process and only after explicit owner or designated executive approval:

1. Risk limits and thresholds.
2. Access and permission descriptions.
3. Audit log mutation behavior.
4. Data source use and market access scope.
5. Deployment or implementation of real capital a path.
6. Model registry baseline standards.
7. Administrative approval rules.

No agent may weaken a protected control to improve metrics.

## 8 Security, audit and evidence standards

- Evidence records must be retained as part of the register.
- Research/restriction capability changes must identify affected controls.
- Errors and blocked tasks must not be concealed.
- Findings are recorded in task state and artifacts.
- QA confirms closure conditions before advancement to later deployment gates.
- Security teams retain veto over deployment-related work.

## 9 Role boundary summary

- Research proposes.
- Products coordinate.
- Risk reviews.
- QA validates.
- Technology constructs.
- Security protects.
- Operations sustains.
- Executive approves at strategic levels.
- Orchestrator sequences.

This baseline allows the future company to operate within office governance while
protecting against self-authority creep. It does not authorize any live-market
activity and requires separate authorization for any next implementation step.

## 10 Status summary

- No implementation or live trading feature was added.
- The charter is a proposal requiring office and owner adoption.
- Delegated authority remains a designed control rather than an operational path.
- No credentials or market access are enabled.
