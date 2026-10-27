# Virtual Stockbroker Company — Goals, Objectives, and KPIs

## 1 Purpose and scope

This document defines establishment-phase goals, objectives, and an initial KPI set for the Virtual Stockbroker Company. It is documentation only. It does not authorize live trading, exchange or brokerage connectivity, market-data ingestion feeds, real capital use, account creation, or any implementation. All metrics are simulated/research metrics until separately authorized.

Baseline source inputs: discovery, gap analysis, organization/reporting, agent roles and delegated authority, consistency validation, requirements/decisions register, implementation roadmap. Company baseline = existing office task state, role capacity, activity journal, phase/gate model.

## 2 Baseline measurement approach

Measurement uses only existing office capabilities; no new instrumentation.

Baseline sources:
- Task statuses and phase advancement (ready/in_progress/review/blocked/done) for delivery progress.
- Role capacity (hours) and assignment for workload utilization.
- Office activity journal entries for audit evidence.
- Deliverables (kind, summary, ref) for artifact traceability.
- Token/reporting outputs for cost observation.
- QA validation findings and conflict IDs for gap tracking.

Principles:
- Establish a "zero-live-activity" baseline: 0 live trades, 0 credentials, 0 market connections at baseline.
- Every KPI must name formula, data source, owner, and reporting period before first score.
- Missing formula/data is recorded as a gap, not estimated.
- KPIs are company/department health indicators, not agent performance targets.
- Simulated/paper metrics must be labeled "simulated"; no real performance claims.

Baseline assembly owners: Product Owner (KPI register), Data Analyst (metric definitions and data quality), QA (validation). Captured at establishment close (P0 documentation complete), before P1 research infrastructure.

## 3 Company objectives

- O1. Establish a governed AI research and simulated trading organization with no live capital; harmonize charter, org, roles, KPIs, workflows, risk; validation rated "approved for next authorized phase".
- O2. Reproducibility first: every promoted research result replayable with documented assumptions; target 100% of promoted artifacts carrying dataset/assumption/limitation refs.
- O3. Independent risk management holds blocking authority over all simulation; documented risk-control requirements precede any paper-trading design; veto exercised when controls absent.
- O4. Capital preservation over return maximization: no simulated strategy promoted on returns alone; risk-adjusted metrics required.
- O5. Owner-gated autonomy: agents operate only within delegated authority; protected-control changes require owner approval.
- O6. Multi-market readiness as research capability only (candidate list, no implementation); deliver a candidate market table plus market-specific control requirements.

## 4 Department objectives

- Executive Office: sequence work within gates; report open owner decisions; maintain capacity utilization <= 80% during establishment.
- Investment Research: produce evidence-backed theses; link every claim to sources; define validation criteria before experimenting.
- Portfolio Management: proposal-only allocations; document exposure/concentration assumptions; require risk sign-off before promotion.
- Trading and Execution: specification only; no live connection; complete order-state and failure-handling documentation before any simulated path.
- Risk Management: enumerate all risk controls (pre-trade, position, leverage, liquidity, drawdown, cross-market, suspension); retain veto; document escalation.
- Compliance and Governance: maintain policy/control inventory; classify issues; retention draft pending D-006.
- Technology and Data: data quality policy baseline; architecture spec with no credentials; reproducibility support.
- Finance and Operations: simulated accounting design; reconciliation rules design; exception reporting cadence.
- Quality Assurance: validate artifacts; block closure on missing evidence; log conflict IDs.

## 5 Candidate markets — research/candidate only, no implementation

| Market | Status | Purpose | Gate before deeper work |
|---|---|---|---|
| Equities and ETFs | Candidate (research only) | Initial research-friendly candidate (assumption) | Owner decision D-001 |
| Futures | Candidate | Later cross-asset research | Owner scope plus risk params |
| Foreign exchange (FX) | Candidate | Currency/FX assumption modeling | Settlement/FX documentation |
| Digital assets / crypto | Candidate | Candidate research domain | Custody/security assessment |

No market is approved for implementation. Market capability remains candidate capacity. Market specifics (settlement, conversion, leverage, margin, fees) must be documented before any paper trading is designed. No adapter or credential work.

## 6 Initial KPI set

Company-level:
- C-01 Live-activity safety: live trades/connections/credentials = 0 every period (owner: Security/Compliance).
- C-02 Establishment artifact completion: required artifacts done / 12; target 100% by P0 close.
- C-03 Open owner decisions resolved: resolved high-priority decisions / total (tracked, not a success target).
- C-04 Conflicts closed: resolved conflict IDs / logged (V-*, C-*) over open.
- C-05 Capacity utilization: assigned hours / role capacity; target <= 80% without overrun.

Research:
- R-01 Evidence coverage: % research claims with cited evidence and assumptions; target 100%.
- R-02 Thesis lifecycle completeness: theses with validated/rejected/retired status / total.
- R-03 Backtest reproducibility: % backtest runs replayable to same outputs; target 100% once P2 baseline exists.

Portfolio:
- P-01 Simulation-only capital: simulated capital labeled; real capital = 0.
- P-02 Risk-adjusted review coverage: % portfolio proposals with risk review before promotion; target 100%.
- P-03 Exposure monitoring: concentration/leverage/drawdown reports documented per candidate market assumption.

Risk and compliance:
- K-01 Risk control catalog completeness: controls documented / required set (position, leverage, liquidity, drawdown, concentration, cross-market, suspension); target 100% at P4.
- K-02 Veto usage/events logged: count of blocked or conditional approvals with reasons; all events logged.
- K-03 Audit evidence completeness: % artifacts with deliverable ref plus journal entry; target 100%.

Data quality:
- DQ-01 Data source lineage coverage: % datasets with source, vintage, refresh, quality score.
- DQ-02 Quality gate pass rate: datasets passing quality checks / total; target >= 95% before research use.
- DQ-03 Schema conformance: conforming fields / total; target 100% for approved datasets.
- DQ-04 Reproducibility: re-run variation tolerance documented.

Audit metrics:
- A-01 Journal entry coverage: % significant events with journal record; target 100%.
- A-02 Retention compliance: % artifacts within retention policy (policy pending D-006; baseline tracked).
- A-03 Separation-of-duties violations: 0 unauthorized self-approvals.
- A-04 Evidence pack completeness for strategy promotion: 6 required items (hypothesis, dataset/quality, assumptions, validation, risk/compliance observations, audit refs) present / required.

Governance:
- G-01 Gate compliance: protected control changes with owner approval / total; target 100%.
- G-02 Blocked-task aging: % blocked > 24h with named reason and escalation; target 100%.
- G-03 Status-report cadence adherence: reports produced on schedule; target 100%.

## 7 Governance controls

- No live-activity metric may be redefined to appear compliant; safety metrics are not optimization targets.
- KPI owners may not self-approve their own metric results; QA or an independent role validates.
- Changes to KPI definitions require a Product Owner proposal plus owner approval if strategic impact.
- Protected controls (risk limits, permissions, audit mutation, market access scope, capital path, model standards, admin rules) may not be weakened to improve KPIs.
- All simulated results labeled "simulated"; no real performance claim allowed until authorized.
- Conflicts recorded, not silently resolved; escalation: Product Owner -> Orchestrator -> Client.
- Candidate markets remain candidate until owner decision D-001 and documented market-specific controls exist.

## 8 Reporting cadence

- Weekly: establishment progress, blocked items, capacity utilization (Executive Office); one page.
- Sprint (per office cadence): artifact completion, open owner decisions, conflict status (PO); decision ref Q-009.
- Per gate: validation findings and evidence completeness before phase advancement (QA).
- Monthly: KPI scorecard with baseline comparison and trend; data-quality and audit metrics (Data Analyst plus Compliance).
- At each artifact completion: update the KPI register; log the change.
- Annual/owner: strategic review of objectives and risk tolerance (owner decision D-003).

Outstanding owner decisions: D-001 market set, D-003 objectives/risk tolerance, D-006 retention. Until ratified, objective priorities and KPI thresholds remain provisional.

## 9 Traceability

Maps to requirements register (REQ items), gap-analysis KPI weakness (now documented), conflict IDs V-004, C-001, C-002, C-003, and the department table in the organization document. No live trading and no implementation implied.