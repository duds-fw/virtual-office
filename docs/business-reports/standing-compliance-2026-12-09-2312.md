# Standing compliance patrol — 2026-12-09 23:12

Source: `state/business-snapshot.json` (generatedAt 1796829138671). 30 order records reviewed.

## Orders, refusals, kill switch
Kill switch `false`. 30 orders, all `filled`; no rejected/cancelled/pending order. `refusals: []`, `refusalCount: 0`; desk `decisions`: 4, all `skipped` ("already at target" / "no entry signal"). All `riskApproval.warnings` empty. No new order or refusal since the 22:42 patrol.

## Hard limits — observed vs limit
- Largest position 15.18% NAV (GLD 138,210.20 IDR) ≤ 20% NAV
- Gross exposure 30.18% NAV (274,863.08 IDR) ≤ 100% NAV
- Leverage 0.303x ≤ 2x
- Drawdown 8.93% ≤ 25%
- Open positions 2 ≤ 6
- `risk.tradesToday` 1 ≤ 20
- Largest single order 15.00% NAV (AAPL 136,652.88 IDR) ≤ 20% of NAV
- Smallest order notional 5,070.14 IDR ≥ 5,000 IDR
- 5% daily-loss cap not testable from snapshot (no daily-loss field); not asserted.

No limit breach observed.

## Promoted-evidence audit (standing issue)
11/30 orders carry non-null `backingStrategy.promotedAt`; 19/30 missing (9 risk-opening, 10 reduce-only exits, one carrying a `backingStrategy` block with `promotedAt: null`). Orphan exits (reduce-only, no backing strategy) account for most of the gap; no order is blocked from execution, but the audit trail is incomplete. Unchanged since 22:42.

## Validation / demotion consistency (standing issue)
Seven strategy records still show `validation.result: "pass"` while also carrying nested `validation.refused` and a `demotedAt` timestamp: XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10, CL-mean_reversion-entry1-period10, GLD-momentum-lookback30-threshold0-02. Top-level `demotions[]` lists only 2 entries (XMRUSD, GLD-momentum-lookback30-threshold0-02) against 13+ per-strategy `demotedAt` timestamps — aggregate ledger stale. `promotions[]` still lists GLD-momentum-lookback30-threshold0-02 despite its demotion. Three re-promoted strategies still carry stale `demotedAt` while `status` is `promoted`: GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30 (AAPL-trend-fast10-slow20 is clean). Unchanged since 22:42.

## Near-limit watch
- XMRUSD-mean_reversion-entry2-period30 drawdown 23.6% (ceiling 25%).
- Account drawdown 8.93% (proposed 10% suspension trigger, not yet ratified).
- IWM turnover 114.05%.

## Reconciliation (standing, unresolved)
GLD position stale by one buy fill of 151,693.69 IDR (recorded short 0.0217992519 units vs fill-derived net long 0.0006643329 units); possible residual exposures in XOM, NVDA, XLE. Reported cash/exposure may be misstated by up to 151,693.69 IDR. Unchanged since 2026-12-07 reconciliation.

## Live trading / real capital
Capital recorded as 1,000,000 IDR with fills priced in IDR; four promoted strategies. No broker connection, live routing, or funding evidence present. Simulated book only; live trading and real capital remain off.

## Verdict
Compliant on code-enforced hard limits and kill switch. Standing data-integrity issues persist (unchanged from 22:42): on-order promoted-strategy evidence missing on most risk-opening orders, reduce-only exits lack `orderPctOfNav`, validation/demotion records contradict their own `result: "pass"` verdicts, stale `demotedAt` on three promoted strategies, stale aggregate demotion/promotion ledgers, and an unresolved GLD reconciliation break. Read-only patrol: no state changed, no order placed.