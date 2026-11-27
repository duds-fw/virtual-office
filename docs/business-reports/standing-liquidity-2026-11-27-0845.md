Standing Market-Making/Liquidity Patrol Report — 2026-11-27 08:45 UTC

Sources: `state/business-market.json` (generatedAt 1795747930019), `state/business-snapshot.json` (generatedAt 1795747930033).

## Instrument Liquidity Status

### Notable liquidity changes

- **NVDA** (equities): `tradable: false` — move of 31.5% on 2026-11-23 exceeds the 30% `maxMoveLimitPct` for stocks. Already flagged and excluded from tradable universe.
- **CL** (commodity futures): `tradable: false` — 30.5% of expected sessions missing (`missingSessions: 51`), well above the tolerance threshold.
- **GC** (commodity futures): `tradable: false` — no cached series (`bars: 0`). No pricing available.

All other instruments remain within normal liquidity limits:
- Equities (AAPL, MSFT, AMZN, GOOGL, META, JPM, XOM): all `tradable: true`, maxMovePct 4.6–15.5%, within 30% limit
- ETFs (SPY, QQQ, IWM, XLK, XLE, GLD): all `tradable: true`, maxMovePct 4.5–8.9%, within limits
- FX (EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD): all `tradable: true`, maxMovePct 0.009–0.025%, well within 5% FX limit
- Crypto (BTCUSDT, ETHUSDT, SOLUSDT, XMRUSD): all `tradable: true`, maxMovePct 14–24%, within 50% crypto limit
- Futures (BTCUSDT-PERP, ETHUSDT-PERP): all `tradable: true`

### Portfolio liquidity exposure

- NAV: 933,129.87 IDR; Cash: 933,411.28 IDR (100.0% of NAV)
- 2 open positions: AAPL (buy 0.02179 units) and GLD (sell 0.02371 units)
- Both positions are in traditionally liquid instruments; no concentration risk
- GLD has active `GLD-momentum-lookback30-threshold0` strategy trading

## Clear report

Everything is fine. No active liquidity concerns. The only non-tradable instruments (NVDA, CL, GC) were already excluded from the tradable universe prior to this patrol.

**One-line report:** All instrument liquidity normal; NVDA/CL/GC already excluded; book fully tradable with 2 open positions in AAPL and GLD.