# Standing compliance patrol — 2026-11-25 03:02

Source: `state/business-snapshot.json` (2026-11-25). Read-only.

## Orders

- 28 orders, 28 with `riskApproval`; 2 with `backingStrategy.promotedAt`: `ord_mwu2xtwj001` (GLD-momentum-lookback30-threshold0), `ord_mwn41qbt001` (IWM-mean_reversion-entry1-5-period10).
- `measured.reduceOnly`: 11 true (exits), 4 false and 13 null (opening) → 17 risk-opening orders.
- 16 of 17 risk-opening orders lack promoted evidence; only `ord_mwu2xtwj001` qualifies. Exits excluded.

## Desk decisions

- XOM-trend-fast10-slow30: skipped, no entry signal.
- GLD-momentum-lookback30-threshold0: skipped, already at target.
- IWM-mean_reversion-entry1-5-period10: skipped, no entry signal.
- AAPL-trend-fast10-slow20: skipped, already at target.
- CL-mean_reversion-entry1-period10: refused, data integrity — 30.9% of sessions missing.
- XMRUSD-mean_reversion-entry2-period30: skipped, no entry signal.
- GLD-momentum-lookback30-threshold0-02: skipped, already at target.
- Gap: `refusalCount: 0`, `refusals: []`, despite the CL refusal.

## Hard limits vs observed

- Position 20% / 15.5% max weight; gross 100% / 30.4% now (75.0% peak); leverage 2 / 0.304 now (0.750 peak).
- Drawdown 25% / 7.19%; daily loss 5% / worst `dailyChangePct` -4.85%; `tradesToday: 0`.
- Positions 6 / 2 now (5 peak); daily trades 20 / 0 today (3 peak).
- Notional min IDR 5,000 / IDR 5,070.14 smallest; order 20% NAV / 15.01% peak.
- All within limits; none loosened.

## Strategy records

- `validation.result: "pass"` + nested `validation.refused` + `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10 (4).
- Contradicts `demotions: []`: these four demotions live only inside strategy records.
- Verified: 7 decision ids, all order/promotion strategy ids exist in the 16 `strategies[]` records.

## Mode

- `risk.killSwitch: false`; no live-trading or real-capital flag enabled; IDR 1,000,000 simulated book.

Verdict: three reconciliation gaps (promoted evidence, refusals, demotions); limits and paper-only mode hold.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
