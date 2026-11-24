# Standing compliance patrol — 2026-11-25 23:22

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795562529834).

## Order evidence
- Orders: 28; all 28 carry `riskApproval`.
- `backingStrategy.promotedAt` present: 2 (`ord_mwu2xtwj001`, `ord_mwn41qbt001`).
- `measured.reduceOnly === true`: 11 reduce-only exits (not risk-opening).
- Risk-opening: 17 (4 `reduceOnly: false`, 13 `null`).
- Risk-opening with promoted evidence: 1. Missing promoted evidence: **16** exact.

## Desk decisions (7)
- XOM-trend-fast10-slow30 / XOM — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target.
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal.
- AAPL-trend-fast10-slow20 / AAPL — skipped: already at target.
- CL-mean_reversion-entry1-period10 / CL — refused: data integrity, 30.9% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target.

## Hard limits vs observed state (nothing loosened)
- Position 0.20 / max 0.1501; gross 1.0 / max 0.7496; leverage 2.0 / max 0.7496.
- Drawdown 0.25 / account 0.0719; worst strategy 0.2358. Under.
- Daily loss 0.05 / worst measured `dailyChangePct` -0.0485. Under, thin margin.
- Open positions 6 / max 5; daily trades 20 / max 3 (`risk.tradesToday` 0).
- Min notional IDR 5,000 / smallest order IDR 5,070.14. Above.
- Max order 0.20 NAV / max observed 0.15005. All limits respected as written.
- `risk.killSwitch: false`; no live-trading or real-capital enablement field in the file.

## Record gaps
- `refusalCount: 0` and `refusals: []` vs the recorded CL refusal above: reporting gap.
- `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: 4 — XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. Yes, this contradicts `demotions: []`; 10 strategy records carry `demotedAt`.
- All 16 strategy ids verified; order, decision, backing and promotion references resolve to file ids.

Verdict: trading controls hold, but promotion/refusal bookkeeping is unreliable and 17 risk-opening orders lack promoted backing (16 exact).

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
