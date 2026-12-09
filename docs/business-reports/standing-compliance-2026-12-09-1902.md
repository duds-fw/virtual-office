# Standing compliance patrol — 2026-12-09 19:02

Source: `state/business-snapshot.json` (`generatedAt` 1796814137902).

## Orders, refusals, kill switch
Kill switch `false`. 30 orders, all `filled`; no rejected/cancelled/pending order. `refusals: []`, `refusalCount: 0`; desk `decisions`: 4, all `skipped` ("already at target" / "no entry signal"). No order-level refusal recorded this cycle (the earlier CL desk refusal is no longer present in decisions). All `riskApproval.warnings` empty.

## Hard limits — observed vs limit
- Largest position 15.17% NAV (GLD 138,210.20 IDR) ≤ 20% NAV
- Gross exposure 30.18% NAV (274,863.08 IDR) ≤ 100% NAV
- Leverage 0.303x ≤ 2x
- Drawdown 8.93% ≤ 25%
- Open positions 2 ≤ 6
- `risk.tradesToday` 1 ≤ 20
- Largest single order 15.00% NAV (AAPL 136,652.88 IDR) ≤ 20% of NAV
- Smallest order notional 5,070.14 IDR ≥ 5,000 IDR
- No 5% daily-loss field exists (only per-order historical `dailyChangePct`); that cap is not testable from this snapshot and is not asserted.

No limit breach observed.

## Promoted-evidence audit (standing issue)
30 orders total; only 11 carry `riskApproval.backingStrategy` with a non-null `promotedAt`. Of the 15 risk-opening orders (reduceOnly null/false), 6 carry on-order promoted-strategy evidence and 9 do not. All 15 reduce-only exits omit `orderPctOfNav` from `riskApproval.measured`. Counts unchanged in substance from prior patrols; the gap persists.

## Validation / demotion consistency (standing issue)
Seven strategy records still show `validation.result: "pass"` while also carrying nested `validation.refused` and a `demotedAt` timestamp: XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10, CL-mean_reversion-entry1-period10, GLD-momentum-lookback30-threshold0-02. Top-level `demotions` lists only 2 entries (XMRUSD, GLD-momentum-02) against per-record demotion timestamps on 9+ strategies — aggregate ledger is incomplete/stale.

## Live trading / real capital
Capital recorded as 1,000,000 IDR with fills priced in IDR; strategy note reads "cleared the compliance policy: paper_only, tradable_instrument, validated". No broker connection, live routing, or funding evidence present. Simulated book only; live trading and real capital remain off.

## Verdict
Compliant on code-enforced hard limits and kill switch. Standing data-integrity issues persist: on-order promoted-strategy evidence missing on most risk-opening orders, reduce-only exits lack `orderPctOfNav`, and validation/demotion records contradict their own `result: "pass"` verdicts. No state changed by this patrol.