# Harbor — Real-World Relevance Capability Roadmap (2026-11-09 03:35)

Assigned to: Mira (po), Product Owner. Charter-bound: no live trading, no credentials, simulated capital only.

## 1. Basis and boundary
Harbor Trading (port 9013) runs simulated capital only (1,000,000 IDR), with no live venues and no credentials. This roadmap uses only capabilities named in the gap analysis. Customer/financial value is ranked first, while money stays simulated and governance intact.

Baseline paper portfolio: NAV 942,086.59 IDR, realized P&L -23,689.54, drawdown 5.79%, 3 open positions; promoted strategies include XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0. Metrics are evidence, not forecasts.

## 2. Prioritized capabilities

1. **Research evidence and thesis lifecycle (P1)** — Value: turns promoted strategies into an auditable research product and surfaces OOS degradation (e.g., XLE OOS Sharpe -0.08). Deliverables: research capability catalog entries; thesis states (draft, validated, promoted, retired); evidence index linking strategies to IS/OOS metrics and validation reports. Owner: Rhea (be). Delegates: Quinn (da), Nova (aie), Quincy (qa). Timeframe: Sprints 1-2. Dependencies: market scope table. Acceptance evidence: report citing at least three promoted strategies with metric and validation paths; QA marks criteria met. Gate: owner approval before OOS/backtest claims reach customer materials; no live data.

2. **Deterministic pre-trade risk controls and authorization lifecycle (P2)** — Value: prevents simulated loss and prepares the mandatory control set for any future external capital. Deliverables: pre-trade specification for order size, position, concentration, gross exposure, leverage, drawdown, daily loss, trade frequency, kill-switch triggers, ownership, escalation thresholds. Owner: Asha (rm). Delegates: Gabe (se), Sven (soc), Quinn. Timeframe: Sprints 2-3. Dependencies: market scope; account model. Acceptance evidence: deterministic test suite document plus security gate sign-off; evidence file under docs/. Gate: owner authorization for risk-tolerance changes that change business outcomes; no real capital.

3. **Paper trading workflow and execution simulation (P3)** — Value: closes the simulated execution loop in orders/fills for a transparent track record and attribution. Deliverables: order state machine, fill reconciliation, slippage and cost assumptions, paper execution runbook, execution-quality metrics. Owner: Tessa (trader) with Gabe (se). Delegates: Max (mm), Finn (fin), Quincy. Timeframe: Sprints 3-4. Dependencies: research evidence; risk controls; market calendar rules. Acceptance evidence: end-to-end paper trading scenario with completed order lifecycle and reconciliation check; QA validation report. Gate: owner approval for any step beyond paper trading.

4. **Reconciliation and simulated accounting (P4)** — Value: deterministic cash, NAV, fees, realized and unrealized P&L reporting for statements and variance investigation. Deliverables: accounting schema; daily reconciliation runbook; exception report format. Owner: Finn (fin). Delegates: Dexter (de), Diana (dba), Quincy. Timeframe: Sprints 4-5. Dependencies: fills and order data; risk limits. Acceptance evidence: reconciliation report example with one exception resolved; audit journal references. Gate: owner approval to reclassify or migrate stored financial records.

5. **Audit evidence retention index and compliance review queue (P5)** — Value: defensible evidence for investors, auditors, and future regulators; faster incident response. Deliverables: retention policy; evidence index over journal, decisions, validation reports, blocked reasons; compliance review queue procedure with reviewer ownership. Owner: Paula (bdc). Delegates: Sven (soc), Devon (dso), Quincy. Timeframe: Sprints 5-6. Dependencies: prior artifacts and audit journal. Acceptance evidence: retention policy and sample index; QA attests completeness for one full cycle. Gate: owner approval for retention-period change, regulator-facing submission, or account/customer data disclosure.

## 3. Owner/approver matrix

| Capability | Accountable | Approvers and gates |
|---|---|---|
| Roadmap sequence | Mira (po) | Owner for scope, budget, priority |
| Research lifecycle | Rhea (be) | Mira; Quincy (qa); Sven (soc); Foundry gate (Kael/Niva) |
| Risk controls | Asha (rm) | Mira; owner for tolerance outcomes; Niva security sign-off |
| Paper trading | Tessa + Gabe | Mira; Asha; Quincy; Devon (dso) recoverability |
| Reconciliation | Finn (fin) | Mira; Quincy; Devon (dso) |
| Audit/compliance | Paula (bdc) | Mira; Sven; Niva; Oren for deployment |

Strategic items (market priorities, risk outcomes, budget, roles, live integration): owner only.

## 4. Sequencing
Follow the gap dependency order: charter/organization first, then market scope, risk, paper trading workflow, accounting, compliance. QA and security gates precede any deployable output.

## 5. Assumptions and limits
- All capital and trading remain simulated; no credentials, market orders, venue integration, or real positions.
- OOS metrics are evidence only, not predictive.
- No vendor contracts, regulatory submissions, or production data migrations are included.
- Capability maturity is staged; each missing artifact is a named deliverable above.

## 6. Escalations
- Unresolved market scope or priority -> Mira registers; owner decides.
- Jurisdiction, licensing, or compliance conclusions -> Asha and Paula, then owner sign-off.
- OOS degradation or drawdown breach -> Asha to Mira, then owner.
- Any request for real capital, credentials, production data, or live integration -> immediate owner escalation; refused under current charter.
- Budget or new role -> owner.
- Failed Foundry release gate -> Niva/Oren, then Mira.

## Sources
- /home/stocks/virtual-office/docs/virtual-stockbroker-gap-analysis.md
- /home/stocks/state/business-snapshot.json
