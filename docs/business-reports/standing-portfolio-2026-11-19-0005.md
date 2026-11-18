# Standing portfolio note — 2026-11-19 00:05

Source: `state/business-snapshot.json` (date 2026-11-18) and `state/business-market.json` (date 2026-11-18).

## 1. Capital

- NAV: **933,314.11 IDR** (`account.nav` 933314.1086730307)
- Cash: **653,164.74 IDR** (`account.cash` 653164.7371943189) — 69.98% of NAV
- Gross exposure: **280,149.37 IDR** (`account.gross`), net identical at 280,149.37 IDR
- Gross as % of NAV: **30.02%** (`account.leverage` 0.3001662236489955) against the 100% gross ceiling (`risk.limits.maxGrossExposurePct` 1)
- Drawdown: **6.67%** (`account.drawdownPct` 0.06668589132696925) against the 25% ceiling (`risk.limits.maxDrawdownPct` 0.25) — 18.33 points of headroom
- Realised P&L: **-60,151.40 IDR**; fees paid **5,797.36 IDR**
- Kill switch: off (`risk.killSwitch` false); trades today 1 of 20

## 2. Exposure (2 open positions, limit 6)

| Symbol | Side | Units | Value IDR | % of NAV |
|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 140,110.24 | 15.01% |
| IWM | buy | 0.028487483323457154 | 140,039.13 | 15.00% |

- Weights as approved by the desk risk check: `postPositionPctOfNav` 0.15004710648749103 (AAPL) and 0.15 (IWM)
- Unrealised P&L: AAPL **-737.14 IDR**, IWM **0.00 IDR**
- Open positions **2** against the limit of **6** (`risk.limits.maxOpenPositions` 6)

## 3. One risk — turnover-driven cost erosion in the newly promoted IWM strategy

`IWM-mean_reversion-entry1-5-period10` was promoted on 2026-11-18 with `turnoverPct` 110.44 (109% turnover on 67 trades) and its own validation note carries the caveat "small OOS sample" (20 held-out trades). Churn of that size has already cost the book 60,151.40 IDR of realised loss and 5,797.36 IDR of fees against a 6.67% drawdown, and the 20-trade held-out window is thin evidence for a strategy that will keep re-entering. The risk to capital is therefore not position size (30.02% gross, no leverage) but the rate at which a statistically thin signal burns fees and realised P&L.

## 4. One opportunity — the strongest validated edge is under-allocated while 70% of NAV sits in cash

`AAPL-trend-fast10-slow20` is promoted with out-of-sample Sharpe **1.6434982288052298**, out-of-sample hit rate **0.7272727272727273**, profit factor **11.253958865770656** and out-of-sample max drawdown **0.04875182711874144**, yet the position it runs is only 15.01% of NAV. There is room to take it to the 20% per-position cap (`risk.limits.maxPositionPct` 0.2) with gross still far below the 100% ceiling and only 2 of 6 position slots used, so the office can earn on the best edge in the book without raising leverage.

## 5. One action

Raise the AAPL target weight from 15% to the 20% per-position cap and leave the remaining cash idle until the next scheduled intake. Do not add a third strategy until the IWM turnover cost is re-measured on a wider held-out window.

## 6. Data integrity

Per-symbol integrity flags in `state/business-market.json`: every instrument except two is `tradable: true` with `reasons: []`. **CL** is `tradable: false` ("30.8% of expected sessions missing", 110 bars) and **GC** is `tradable: false` ("no cached series", 0 bars). `gaps` is empty. Both held symbols are tradable and current (`ageDays` 1), so the book itself rests on sound data; the two failed instruments are unusable for any new strategy until their series are repaired.

## 7. Note

Every figure above is simulated — paper trading only, no live broker and no real capital — and is quoted directly from `state/business-snapshot.json` and `state/business-market.json` as of 2026-11-18. Percentage-of-NAV figures are the snapshot's own leverage, drawdown and risk-approval weights.
