# Standing Compliance Patrol — 2026-12-14 09:57

**Verdict: clear.** No risk limit breached, kill switch inactive, no order warnings, no entries in the refusal log.

## Account / risk posture (snapshot 2026-12-14)
- NAV 908,844.51 IDR; cash 1,047,469.32; gross 684,050.38; net −138,624.81; committed notional 688,787.13.
- Drawdown 9.12% vs limit 25%; leverage 0.76x vs limit 2.0x; gross exposure 75.3% vs limit 100%.
- Open positions 5 vs limit 6; trades today 0 vs limit 20; fees paid 11,643.90; realized PnL −83,470.68.
- Largest position ~15.2% of NAV (limit 20%); all five positions within per-position cap.

## Orders
- 30 orders on record, all `filled`; every `riskApproval.warnings` array empty.
- 5 orders were `reduceOnly` orphan exits (GLD, IWM, XMRUSD, XOM, NVDA) triggered because their backing strategy was not promoted — control functioned as designed.

## Refusals
- `refusals`: [] (count 0). No order-level refusals this patrol.

## Strategy governance (notable)
- Promoted strategies: 8 (GLD-momentum-30, GLD-momentum-30-02, IWM-mean-reversion-1.5σ, AAPL-trend-10/20, XMRUSD-mean-reversion-30/2, MXNUSD-momentum-30, CAT-momentum-40, EEM-mean-reversion-10).
- Demotions recorded: XMRUSD-mean-reversion-30/2 (sharpe 0.93 < 1) and GLD-momentum-30-02 (OOS sharpe 0.36 < 0.5). Several candidates carry `validation.result: fail` (e.g. NVDA, JPM, XOM-trend, COMP, AMZN) and were not promoted — consistent with gate behaviour.

## Conclusion
Portfolio within all configured limits, kill switch off, no order warnings or refusals. Trading is paper/simulated only; no real capital or live broker involved.

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1797213148824).