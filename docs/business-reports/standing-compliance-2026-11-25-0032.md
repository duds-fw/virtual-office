# Standing compliance patrol — 2026-11-25 00:32

Source: `state/business-snapshot.json` (generatedAt 1795566729845).

## Orders and promoted evidence

- 28 orders; all 28 carry `riskApproval`.
- 2 have `backingStrategy.promotedAt`: `ord_mwu2xtwj001`, `ord_mwn41qbt001`.
- By `measured.reduceOnly`: 11 reduce-only exits (`true`), 17 risk-opening (`false`/`null`).
- Missing promoted evidence: **16 of 17 risk-opening orders**; only `ord_mwu2xtwj001` is covered, and the other backed order is reduce-only.
- Five "orphan exit" sells all have `reduceOnly: true`.

## Desk decisions

- Skipped (6): XOM-trend-fast10-slow30 and IWM-mean_reversion-entry1-5-period10, "no entry signal"; XMRUSD-mean_reversion-entry2-period30, "no entry signal"; GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20 and GLD-momentum-lookback30-threshold0-02, "already at target".
- Refused by name: **CL-mean_reversion-entry1-period10 / CL**, "data integrity: 30.9% of expected sessions missing".
- `refusals: []` / `refusalCount: 0` vs that desk refusal: reporting gap.

## Hard limits vs observed state

- Limits: maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2, maxDrawdownPct 0.25, maxDailyLossPct 0.05, maxOpenPositions 6, maxDailyTrades 20, minNotionalIdr 5000, maxOrderNotionalPct 0.2; none loosened.
- Observed: 2/6 positions, leverage 0.3044/2, gross/NAV 0.3044/1, drawdown 0.0719/0.25, net/NAV 0.0057/0.05, tradesToday 0/20.
- Orders: max orderPctOfNav 0.15005/0.2, min notional 5070.14/5000 IDR, max post positions 5/6, max post gross 0.7496/1.
- Kill switch off (`risk.killSwitch: false`); no live-trading/real-capital enabling field; all fills are desk/simulated.

## Strategy records

- 16 strategies; every id in orders, decisions and promotions resolves to a record.
- `validation.result: "pass"` with nested `validation.refused` and non-null `demotedAt`: `XLE-trend-fast10-slow20` (-0.75 OOS), `XOM-trend-fast15-slow20` (-0.10), `XOM-trend-fast10-slow40` (0.32, 24 trades), `JPM-mean_reversion-entry1-5-period10` (0.55 Sharpe).
- `demotions: []` contradicts these four and all 10 records with non-null `demotedAt`.

Verdict: limits respected, kill switch off; promoted-evidence and refusal/demotion reporting gaps remain.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
