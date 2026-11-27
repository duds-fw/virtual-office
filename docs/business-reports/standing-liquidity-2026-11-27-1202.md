# Standing liquidity patrol — 2026-11-27 12:02

Sources: `/home/stocks/state/business-market.json` (generatedAt 1795752130005) and `/home/stocks/state/business-snapshot.json` (generatedAt 1795752130018).

## Tradable instruments

26 of 29 instruments are `tradable: true`: AAPL, MSFT, AMZN, GOOGL, META, JPM, XOM; SPY, QQQ, IWM, XLK, XLE, GLD; COMP, NDX; EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD; BTCUSDT, ETHUSDT, SOLUSDT, XMRUSD; BTCUSDT-PERP, ETHUSDT-PERP.

## Not tradable (data-integrity verdict, verbatim)

- NVDA: "move of 31.5% on 2026-11-23 is beyond what a stocks can do"
- CL: "30.5% of expected sessions missing"
- GC: "no cached series"

## Spreads and liquidity

No spread or liquidity change merits notice. Neither source file carries spread, bid/ask or depth fields — only last prices, returns, move limits, missing-session counts and age. `gaps` is empty. Equity series show 10 missing sessions with `longestHole` 1; FX shows 6 missing sessions with `longestHole` 2; crypto and perps show 0 missing sessions. Data age is 2 days for equities, ETFs, indices and crypto, and 1 day for FX.

## Risk boundary

Only promoted strategies may open risk. In the snapshot, `GLD-momentum-lookback30-threshold0` is `promoted`; orders citing non-promoted strategies are `reduceOnly` orphan exits. Book state: 2 open positions, gross 284509.0441257006 IDR, leverage 0.30489758568258585, `killSwitch` false.

This is a simulated book. No real money is at risk.
