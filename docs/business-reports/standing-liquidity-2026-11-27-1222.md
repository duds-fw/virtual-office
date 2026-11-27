# Standing liquidity patrol — 2026-11-27 12:22

Read-only tick from `state/business-market.json` (generatedAt 1795753330006) and `state/business-snapshot.json` (1795753330026).

## Tradable

All listed instruments except three carry `tradable: true` with empty `reasons`: AAPL, MSFT, AMZN, GOOGL, META, JPM, XOM; SPY, QQQ, IWM, XLK, XLE, GLD; COMP, NDX; EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD; BTCUSDT, ETHUSDT, SOLUSDT, XMRUSD; BTCUSDT-PERP, ETHUSDT-PERP.

## Not tradable

Verbatim data-integrity verdicts:

- NVDA — "move of 31.5% on 2026-11-23 is beyond what a stocks can do"
- CL — "30.5% of expected sessions missing"
- GC — "no cached series"

## Spreads and liquidity

No spread or liquidity change merits notice. The two source files carry no spread, bid/ask or depth fields, so no spread or depth change can be measured from them. Equities, indices, crypto and futures series end 2026-11-25 (ageDays 2); FX ends 2026-11-26 (ageDays 1). CL shows 51 missing sessions and longestHole 3; GC has 0 bars.

## Risk posture

Only promoted strategies may open risk. The snapshot marks `GLD-momentum-lookback30-threshold0` promoted; an IWM sell was filled as an "orphan exit" because its strategy is not promoted. Two positions are open: AAPL buy and GLD sell. This is a simulated book with no real money.
