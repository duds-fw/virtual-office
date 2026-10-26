# Virtual Stockbroker Company — Requirements and Decisions Register

## 1 Purpose and scope

This register records unresolved questions, assumptions, dependencies, conflicts,
and owner-authorization decisions for the Virtual Stockbroker Company
establishment effort. It deliberately separates facts observed from source
documents from proposals that remain unratified. It is not itself an approval of
any proposed policy.

No live trading, exchange connectivity, brokerage credentials, market data
ingestion, trading engine, real capital use, or market-facing operational activity
is authorized through this register.

## 2 Register conventions

- `Q`: unresolved question.
- `A`: assumption adopted for planning.
- `D`: decision requiring owner authorization.
- `DEP`: dependency.
- `C`: conflict or caveat.
- Priority: high = blocks correctness, low = advisory.

Each entry carries a confirmation source and an expected owner.

## 3 Requirements already established

1. The company must operate as an autonomous AI trading and investment research
   organization with defined responsibilities and auditable workflows.
2. The company must prioritize capital preservation, risk-adjusted performance,
   reproducibility, and operational integrity over agent activity volume.
3. Live trading and real capital use are excluded from this establishment task.
4. Existing office SOPs and governance must remain authoritative.
5. Existing files, departments, and ongoing work must be preserved.
6. New artifacts must distinguish confirmed facts from proposals.
7. Company architecture must support multiple asset classes while starting narrow.
8. Independent risk management is a first-class requirement.
9. Independence between research, execution, risk, compliance, and audit must be
   preserved.
10. Assumptions and unresolved decisions must be documented rather than hidden.

## 4 Unresolved questions

### Q-001 — Markets to model first

- Question: Which candidate market family should be prioritized first?
- Options: equities/ETFs, futures, FX, digital assets, or a multi-market
  cross-section.
- Priority: high (blocks roadmap and data scope).
- Owner decision required: yes, strategic.
- Current assumption: start with research-friendly equities and ETFs as a
  candidate scope, subject to separate owner ratification.

### Q-002 — Regulatory posture and legal status

- Question: Will the company ever become licensed, registered, or otherwise
  regulated?
- Status: statutory assessment not available.
- Priority: high.
- Owner decision required: yes.
- Current assumption: initial scope remains research and simulated trading only.

### Q-003 — Performance benchmark definitions

- Question: Which return, volatility, drawdown, Sharpe, execution cost, and
  attribution measures define success?
- Priority: high.
- Owner decision required: strategic/acceptable tolerances.
- Current assumption: use simulated portfolio KPIs and paper-trading results
  only, no live performance claims.

### Q-004 — Risk tolerance and limits

- Question: What exposure, leverage, liquidity, and drawdown limits can be safely
  modeled without real capital?
- Priority: high.
- Owner decision required: yes.
- Current assumption: all limits are simulated and are bounded conservatively.

### Q-005 — Research evidence retention and security retention

- Question: How long must evidence be retained and who governs retention policy?
- Priority: medium.
- Owner decision required: strategic policy decision.
- Current assumption: align with office journal archive and security owner
  guidance before implementation.

### Q-006 — Market data live availability

- Question: Will historical data be sufficient, or will the company require later
  low-latency or real-time feeds?
- Priority: medium.
- Owner decision required: implementation choice after research baseline.
- Current assumption: historical and delayed research feeds only at first.

### Q-007 — Delegation granularity

- Question: What is the exact catalog of actions agents may autonomously
  execute in each company function?
- Priority: high.
- Owner decision required: strategic controls.
- Current assumption: use general office authority levels until a full catalog
  exists.

### Q-008 — Emergency suspension policy

- Question: Who can suspend simulated workflows independently, and under what
  criteria?
- Priority: high.
- Owner decision required: office authority decision.
- Current assumption: security and QA escalation path remains primary.

### Q-009 — Reporting cadence

- Question: What is the regular reporting cadence and required evidence depth?
- Priority: medium.
- Owner decision required: strategic operating preference.
- Current assumption: discovery and backlog tasks can be reported by sprint
  cadence, after owner ratification.

### Q-010 — Implementation budget

- Question: What budget, tokens, and labor allocation are acceptable?
- Priority: medium.
- Owner decision required: strategic budget agreement.
- Current assumption: operate within existing office budgets until owner decides.

### Q-011 — Multi-market adapters

- Question: Should extensible market-facing adapters be considered only after
  research quality? 
- Priority: low.
- Owner decision required: strategic scope.
- Current assumption: yes, keep them deferred.

## 5 Assumptions adopted

These planning assumptions are explicit and may be revised by the owner or future
artifacts:

1. Historical research comes before any simulated trading.
2. No live brokerage or exchange access occurs during establishment.
3. Office governance stays authoritative; this project adds proposals around it.
4. Existing roles are preferable to creating duplicate agents.
5. Deterministic software is preferable to agent judgment for hard controls.
6. Real performance or alpha cannot be claimed before data and validation exist.
7. Compliance remains an inventory and review function until legal status is
   assessed.
8. Market scope remains a candidate list, not a completed commitment.
9. Any live-market work requires a separate separate authorization process.
10. Existing office deliverable requirements apply to all new documents.

## 6 Dependencies

### DEP-A — Governance dependencies

- `agency-decisions.md` and SOP must remain ahead of company policy proposals.
- Owner approval is needed for scope and committed priorities.
- Task phase ownership must remain role-eligible.
- Task closure must rely on deliverables and/or phases only.

### DEP-B — Artifact dependencies

The establishment artifacts listed below each depend on discovery and gap
analysis:

1. Organization and reporting relationships.
2. Department mandates.
3. Agent roles and delegated authority.
4. Company goals and KPIs.
5. Research lifecycle.
6. Market scope table.
7. Risk, compliance, and governance.
8. Autonomous workflows and separation of duties.
9. Implementation roadmap.
10. Requirements/decisions register.
11. Consistency validation.
12. Completion report.

### DEP-C — Operational dependencies

- Reliable data source selection is needed before backtesting methodology is
  meaningful.
- Company market rules must be defined before paper trading.
- Risk thresholds must be defined before strategy promotion.
- Audit evidence schema should be defined before trading simulation.
- Capacity and utilization data should be incorporated into later KPI design.

## 7 Conflicts and caveats

### C-001 — Readiness versus artifact completion

- Conflict: Board tasks indicate readiness, but detailed artifacts are still pending.
- Impact: status should be interpreted as planning readiness, not operational readiness.
- Owner decision: not explicitly required unless acceptance thresholds change.

### C-002 — Strategic scope choices

- Conflict: candidate markets and priority can change company roadmap.
- Impact: scope assumptions are provisional.
- Owner decision required: yes, when priority is set.

### C-003 — Regulatory inference risk

- Conflict: Requirement to identify potentially applicable obligations, with no
  legal assessment.
- Impact: compliance should remain an inventory, review, and evidence function.
- Owner decision required: scope acceptance of this limitation.

### C-004 — AI and governed risk controls

- Conflict: Autonomous agents need broad operating freedom, but risk controls must remain
  deterministic.
- Impact: Authority matrix must clearly state no agent can bypass protected limits.
- Owner decision required: strategic control and operational tolerance.

### C-005 — Capacity versus estimates

- Conflict: Existing tasks may exceed available role hours depending on delivery estimate.
- Impact: sequencing takes priority over simultaneous execution.
- Owner decision required: priority and budget only.

### C-006 — Completion claim risk

- Conflict: Completion report may imply readiness before all artifacts exist.
- Impact: report was designed to label completion as partial.
- Owner decision required: no additional decision unless scope changes.

## 8 Decisions requiring owner authorization

### D-001 — Choose candidate initial market set

- Decision owner: Client.
- Context: starter lists potential markets, but no production market is chosen.
- Why owner-level: affects scope and resource scope.
- Requirement note: must happen before market simulation roadmap is concrete.

### D-002 — Confirm regulatory limitation scope

- Decision owner: Client.
- Context: the company must not be represented as licensed regulated entity.
- Why owner-level: reputational and compliance risk.
- Recommendation prohibited from being represented as policy until ratified
  through office governance.

### D-003 — Select initial company objectives and risk tolerance

- Decision owner: Client.
- Context: KPIs require stable strategic objectives.
- Why owner-level: affects business outcomes and prioritization.

### D-004 — Authorize future paper-trading effort

- Decision owner: Client.
- Context: Even simulated workflows should only begin after the required control set.
- Why owner-level: operational safety and readiness decision.

### D-005 — Approve implementation sequences beyond the organizational foundation

- Decision owner: Client.
- Context: research and test backtesting capability may require different budget and staffing.
- Why owner-level: budget and priority.

### D-006 — Approve audit evidence retention rules

- Decision owner: Client.
- Context: Retention assumptions cannot be policy yet.
- Why owner-level: compliance risk.

## 9 Register maintenance

This register should be updated whenever:

- new owner decision is requested,
- a conflict is found between office guidance and stockbroker company design,
- a foundational assumption changes,
- a market, risk, or compliance scope is selected,
- a key artifact is completed,
- implementation task sequencing changes.

## 10 Register summary

The register identifies unresolved questions, explicit assumptions,
dependencies, conflicts, and owner authorization decisions. These items should be
reviewed before finalizing company strategies, workflows, or later roadmap
decisions.
