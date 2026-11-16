# Positions and portfolio review — 2026-11-16

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-16, generatedAt
1794816169767). Market data cross-checked against `/home/stocks/state/business-market.json`
(same date; top-level `gaps: []`). Account at snapshot time: NAV 938,368.55 IDR, cash
655,926.73 IDR, gross 282,441.81 IDR, leverage 0.301, realised PnL -57,186.75 IDR,
fees paid 5,241.61 IDR, drawdown 6.16%, open positions 2, kill switch off, 0 trades today.

## Open position 1 — AAPL (long)

- **Instrument / side / market:** AAPL, equities, provider `nasdaq`, side `buy` (long),
  0.02179093985297899 units marked at 6,500,146.15 IDR.
- **Market value / % of NAV:** 141,644.29 IDR — **15.09% of NAV** (938,368.55 IDR).
- **Why it is open:** opened by order `ord_mwd8hwod005` (filled 2026-11-12, notional
  140,847.38 IDR) with the recorded reason *"AAPL-trend-fast10-slow20: target weight 1.00"*.
  Today's desk decision for this strategy is `skipped` — *"already at target"*, so the
  position is held, not rebuilt.
- **Promoted strategy:** `AAPL-trend-fast10-slow20` ("AAPL 10/20 Trend Crossover"),
  `status: promoted`, `promotedAt` 1794261845411 by `out-of-sample-validation`,
  `demotedAt: null`. Validation `pass`: sharpe 1.21 (floor 1), held-out sharpe 1.86
  (floor 0.5), 40 trades (floor 30), 11 held-out trades (floor 10), drawdown 12.4%
  (ceiling 25%). Thesis: `docs/business-reports/thesis-2026-11-11.md`.
- **Unrealised result:** **+796.91 IDR** (+0.57% on the 140,847.38 IDR fill); mark
  6,500,146.15 IDR vs fill 6,463,575.25 IDR.
- **What would make me close it:** (a) the strategy's target weight changes sign — fast 10
  crossing below slow 20 — which already happened once to the previous AAPL holding
  (`ord_mwd8hwme003`, reason *"target weight changed sign"*); or (b) the strategy losing
  promoted status, which forces the desk's orphan exit, the path GLD and NVDA took on
  2026-11-13 (`ord_mwe95qfj003`, `ord_mwe95qen001`, both *"orphan exit: strategy … is not
  promoted"*).

## Open position 2 — XOM (long)

- **Instrument / side / market:** XOM, equities, provider `nasdaq`, side `buy` (long),
  0.04523739329330378 units marked at 3,112,414.55 IDR.
- **Market value / % of NAV:** 140,797.52 IDR — **15.00% of NAV** (938,368.55 IDR).
- **Why it is open:** opened by order `ord_mwg5m68m001` (filled 2026-11-14, notional
  140,797.52 IDR) with the recorded reason *"XOM-trend-fast30-slow40: target weight 1.00"*.
  Today's desk decision for this strategy is `skipped` — *"already at target"*.
- **Promoted strategy:** `XOM-trend-fast30-slow40` ("XOM trend fast30 slow40"),
  `status: promoted`, `promotedAt` 1794645536239 by `out-of-sample-validation`,
  `demotedAt: null`. Validation `pass`: sharpe 1.23 (floor 1), held-out sharpe 0.65
  (floor 0.5), 30 trades (floor 30), 11 held-out trades (floor 10), drawdown 17.9%
  (ceiling 25%).
- **Unrealised result:** **0.00 IDR** — the mark equals the fill price
  (3,112,414.55 IDR), i.e. flat since entry.
- **What would make me close it:** (a) fast 30 crossing below slow 40, flipping the target
  weight to zero — the same exit reason the desk used on the earlier XOM 15/20 position
  (`ord_mwbrmhnn001`, *"target weight changed sign"*); or (b) `XOM-trend-fast30-slow40`
  being demoted, which would trigger an orphan exit.

## Findings — positions without a promoted strategy

- **None.** Both open positions trace to a strategy whose `status` is `promoted` with
  `demotedAt: null`: `AAPL-trend-fast10-slow20` and `XOM-trend-fast30-slow40`. The other
  two currently promoted strategies (`IWM-mean_reversion-entry1-5-period10`,
  `JPM-mean_reversion-entry1-5-period10`) hold no position — both `skipped` today for
  *"no entry signal"*.
- Supporting evidence that the refusal is real: the two positions that did lose their
  strategy (GLD, NVDA — demoted by `desk-remeasurement` on 2026-11-09) were closed by
  forced orphan exits on 2026-11-13, so no orphan position survived to this snapshot.
- Data integrity for the reported instruments: AAPL and XOM are both `tradable: true` with
  empty `reasons`, 295 bars from 2025-09-15 to 2026-11-13, `ageDays: 3`, `maxMovePct`
  7.35% / 5.23% against a `maxMoveLimitPct` of 30%, and the market file records no gaps.

## Hard-limit verdict

**Inside all four hard limits:** largest single instrument 15.09% NAV (≤ 20%), 2 open
positions (≤ 6), leverage 0.301x (≤ 2x), drawdown 6.16% (≤ 25%).
