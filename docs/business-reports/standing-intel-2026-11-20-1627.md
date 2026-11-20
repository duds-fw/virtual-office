# Standing intelligence refresh — 2026-11-20 16:27

**Verdict: no material change vs the 16:17 baseline — only the timestamps advanced.**
Sources: `/home/stocks/state/business-snapshot.json` (`generatedAt` `1795163230916`, `date` 2026-11-20) and `/home/stocks/state/business-market.json` (`generatedAt` `1795163230889`, `date` 2026-11-20).

## 1. Account / positions delta
| Metric | 16:17 baseline | Current (source) | Δ |
|---|---|---|---|
| NAV | 931748.83 | 931748.83 (`931748.8267951786`) | 0 |
| Cash | 792789.66 | 792789.66 (`792789.663604439`) | 0 |
| Gross | 418651.63 | 418651.63 (`418651.6267074031`) | 0 |
| Leverage | 0.4493 | 0.4493 (`0.4493181152128599`) | 0 |
| Drawdown | 6.83% | 6.83% (`0.06825117320482142`) | 0 |
| Fees paid | 6637.67 | 6637.67 (`6637.6737125798945`) | 0 |
| tradesToday | 2 | 2 | 0 |
| Kill switch | off | off (`killSwitch: false`) | 0 |
| Positions | 3 | 3 | 0 |
| Orders / fills | 26 / 26 | 26 / 26 (all `filled`) | 0 |

Same three positions: AAPL buy (value 138959.16, `unrealisedPnlIdr` -1888.22), GLD sell (139846.23, 0), IWM buy (139846.23, 0). `account` has no `dailyChangePct` field: unrealised P&L is the per-position `unrealisedPnlIdr`; per-order `dailyChangePct` is not book P&L.
Largest order `ord_mw0eheuq001` = 152374.02 / 931748.83 = **16.35%** of NAV, under the 20% `maxOrderNotionalPct` limit.

## 2. Worst returns (per-instrument market returns, not book P&L)
- Worst 1d: **AMZN -3.87%** (`ret1d` -0.038731605288713).
- Worst 20d: **NVDA -31.21%** (`ret20d` -0.31209650817586365).

Both identical to the 16:17 baseline.

## 3. Instruments
28 instruments, 26 tradable, `gaps: []` (empty). CL untradable — "30.4% of expected sessions missing" (49 missing of 112 bars); GC untradable — "no cached series" (0 bars). Unchanged vs baseline.

## 4. Hard limits — UNCHANGED
`maxPositionPct` 0.2 (20%), `maxGrossExposurePct` 1 (100%), `maxLeverage` 2, `maxDrawdownPct` 0.25 (25%), `maxDailyLossPct` 0.05 (5%), `maxOpenPositions` 6, `maxDailyTrades` 20, `minNotionalIdr` 5000, `maxOrderNotionalPct` 0.2 (20%), `killSwitchFile` "risk-kill-switch". No limit was loosened.

**Conclusion:** only the refresh timestamps advanced — snapshot `1795163230916`, market `1795163230889`; the XOM/IWM/AAPL strategy `promotedAt`/validation timestamps are advanced by the latest desk run (expected refresh, not a state change). No account, position, order/fill, risk or market figure moved from the 16:17 baseline.
