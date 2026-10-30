# Standing liquidity watch — 2026-10-31 01:17

Source: `state/business-market.json` (generatedAt 1793380660334), `state/business-snapshot.json` (generatedAt 1793380660344).

## Tradability
- 26/28 tradable; CL and GC `tradable: false`, `bars: 0`, "no cached series" (unchanged).
- All held names (JPM) tradable; no held name liquidity-impaired; top-level `gaps: []`.
- Missing sessions: equities/ETF/index 10 (hole 1); FX 6 (hole 2); crypto + perps 0.

## Spread proxy (Binance perp vs spot)
- BTCUSDT: spot 77,254, perp 77,214 → -5.18 bp (prior -5.49 bp).
- ETHUSDT: spot 2,241.59, perp 2,239.96 → -7.27 bp (prior -7.34 bp).
- No bid/ask, depth, funding or fee fields exposed; true spreads unobservable.

## Account / liquidity
- NAV 1,134,518.83 IDR; cash 900,695.47 (79.4%); gross 233,823.37 (20.6%); leverage 0.206; drawdown 29.84%; 1 open position; trades 4/20.

## Read
- Basis effectively unchanged (~-5.2/-7.3 bp); tradability 26/28; no instrument liquidity impairment. Notice: portfolio de-risked to single JPM position, cash raised to 79.4% of NAV (900,695 IDR) from 25.8%; CL/GC remain untradeable; daily trade quota 4/20, not saturated.
