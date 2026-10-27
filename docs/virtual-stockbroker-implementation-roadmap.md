# Virtual Stockbroker Company — Implementation Roadmap

## 1 Purpose and scope

This roadmap sequences implementation work for the Virtual Stockbroker Company. It is a documentation/establishment artifact only: it does not enable trading, exchange or brokerage connectivity, market-data ingestion, or real capital use. Each phase below is gated and requires explicit owner authorization before any implementation begins.

## 2 Boundary statement

All phases are roadmap only until explicit approval. No component becomes operational, market-facing, or capital-bearing through this document. Live integrations remain deferred and disabled. Deterministic risk and audit controls must exist before any simulated execution is designed and before any future live integration can be assessed.

## 3 Ordering rules

1. Governance foundation (charter, org, roles, KPIs, risk/compliance, workflows, decisions register) stays ahead of implementation and is not bypassed.
2. Research/data infrastructure, then backtesting, then portfolio simulation.
3. Deterministic risk and audit controls precede portfolio promotion and any execution design.
4. Workflow scheduling and reporting mature in parallel but never override controls.
5. Future live integration is a separate, explicitly authorized assessment, not an implicit next step. Protected controls may not be weakened for performance.

## 4 Phase sequence

| Phase | Priority | Objective | Primary owners (dept) | Key dependencies | Acceptance evidence |
|---|---|---|---|---|---|
| P1 | 1 | Research/data infrastructure baseline | da, aie (Investment Research; Technology/Data) | Market scope decision (Q-001/D-001); data governance baseline | Architecture spec; data-quality policy; no credentials generated |
| P2 | 2 | Reproducible backtesting workflow | da, aie, se, de (Investment Research; Technology/Data) | P1; reproducibility policy; evidence records | Backtest spec; replayable result artifact; assumptions log |
| P3 | 3 | Portfolio simulation model | po, aie, da, be (Portfolio Mgmt; Finance/Operations) | P2; simulated risk thresholds; deterministic accounting design | Simulated portfolio doc; exposure report; no capital path |
| P4 | 4 | Deterministic risk and audit controls | qa, ns, soc, be, po (Risk Mgmt; Compliance/Governance) | Org/roles/risk model; protected-control baseline | Control requirements; veto test cases; audit schema; retention rules |
| P5 | 5 | Workflow scheduling and reporting | orch, hermes, be, dso, sd (Executive Office; Technology/Data; Finance/Operations) | P1-P4 artifacts; controls | Schedule design; cadence/reporting spec; exception taxonomy |
| P6 | 6 | Controlled future live-integration review | ns, soc, be, po, qa, orch (Compliance; Security; Executive) | P1-P5 complete; D-004, D-005 owner authorization | Integration review brief marked not enabled; gate checklist |

P4 gates promotion of P3 outputs and any execution design even though it follows P3 in documentation priority; no simulated result may be treated as promotable without P4 controls.

## 5 Phase detail

**P1 Research/data infrastructure.** Depends on an approved candidate market set and data governance baseline. Deliver: ingestion architecture, normalization rules, dataset quality policy, market/asset metadata model, audit fields. Risks: data availability, currency/FX assumptions, scope creep into live feeds. Acceptance: reviewed spec, quality policy approved by Technology/Data and Risk, no credentials.

**P2 Backtesting.** Depends on P1 plus reproducibility and evidence policy. Deliver: replayable backtest workflow, dataset lineage, assumption/limitation log, result versioning, integrity checks. Risks: overfitting, non-reproducible runs, unverified data quality. Acceptance: deterministic replay demonstrated on sample data, evidence pack retained.

**P3 Portfolio simulation.** Depends on P2 plus simulated risk thresholds and accounting design. Deliver: portfolio construction model, allocation scenarios, exposure/concentration reports, simulated cash and reconciliation rules, TCA definitions. Risks: misrepresented simulated results as performance, missing cost model. Acceptance: simulation runs use simulated capital only; exposure reports reviewed by Risk and Portfolio Management.

**P4 Deterministic risk and audit controls.** Depends on organization, role, and risk model artifacts. Deliver: pre-trade and operating risk requirements, position/ concentration/leverage/liquidity/drawdown rules, cross-market aggregation model, emergency suspension runbook, audit schema and retention expectations, model governance changes. Risks: ambiguous ownership (Q-007), unprotected limit changes. Acceptance: controls machine-enforceable on paper paths, Risk retains veto, audit retention approved (D-006).

**P5 Workflow scheduling and reporting.** Depends on P1-P4. Deliver: schedule for research, evaluation, reporting, and exception handling; reporting cadence and evidence depth; incident classification; operability controls. Risks: capacity exceeds role hours (C-005), reporting cadence unset (Q-009). Acceptance: schedule fits existing role capacity, reports produced in Review/Operations phases.

**P6 Controlled future live-integration review.** Depends on all prior phases plus owner authorization (D-004, D-005). Deliver: integration review brief, scope and security assessment, explicitly marking integration not enabled. Risks: premature enabling of market access. Acceptance: explicit "not enabled" recorded, security sign-off, owner approval recorded; no adapter, credential, or account work.

## 6 Dependency notes

- Governance: agency-decisions.md and SOP phase/gate model remain ahead of company policy proposals; owner approval required for scope and committed priorities (DEP-A).
- Data: reliable source selection precedes meaningful backtest methodology (DEP-C).
- Risk thresholds precede strategy promotion; audit schema precedes trading simulation (DEP-C).
- Market specifics (settlement, FX, leverage, fees) documented before paper trading, per organization posture.
- Research/Risk/Ops roles from the existing matrix are reused; no duplicate agents.

## 7 Risks and blockers

- Strategic scope choices remain open (Q-001, Q-004, D-001): market set and risk tolerances can change sequencing.
- Regulatory status undetermined (Q-002, D-002): compliance stays inventory/review only.
- Retention policy unapproved (Q-005, D-006); audit schema cannot be finalized without it.
- Capacity vs estimates (C-005): sequencing takes priority over parallel execution.
- Delegation catalog incomplete (Q-007): general office authority levels apply until a full catalog exists.
- No live-feed latency decisions (Q-006); historical/delayed feeds assumed first.

## 8 Acceptance criteria for roadmap completion

- All phases document objective, dependencies, implied owners/departments, evidence, and risks.
- No phase implies live trading or market integration is enabled.
- Controls are stated as mandatory gates, not optional improvements.
- Open decisions remain in the requirements/decisions register and are referenced.
- Final validation report can trace each phase to existing office phases, roles, gates, and deliverable conventions.

## 9 Final boundary statement

This roadmap is establishment guidance only. It authorizes no implementation, market access, credential handling, or capital use. Any step toward simulated execution or live integration requires the controls, evidence, owner authorization, and security sign-off named above. Until then, all work remains documentation and planning within existing office governance.
