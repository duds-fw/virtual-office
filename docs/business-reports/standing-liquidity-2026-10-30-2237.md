# Standing liquidity watch — 2026-10-30 22:37

Source: `state/business-market.json` (generatedAt 1793371004389), `state/business-snapshot.json` (generatedAt 1793371004405).

## Tradability
- 26/28 tradable; CL and GC `tradable: false`, `bars: 0`, "no cached series" (unchanged).
- COMP/NDX `ageDays` 1, `bars` 290; equity/ETF/index missingSessions 10 (hole 1); FX 6 (hole 2); crypto + perps 0; top-level `gaps: []`.

## Spread proxy (Binance perp vs spot)
- BTCUSDT: spot 76,908.30, perp 76,873.80 → -4.49 bp (was -4.96 bp at 21:36); spot -0.56%.
- ETHUSDT: spot 2,222.99, perp 2,221.55 → -6.48 bp (was -2.96 bp); spot -0.31%.
- No bid/ask, depth, funding or fee fields exposed; true spreads unobservable.

## Account / liquidity
- NAV 1,616,623.36 IDR; cash 417,499.29 (25.8%); gross 1,199,124.07 (74.2%); leverage 0.742; drawdown 0.0014%; trades 20/20 (saturated); 5 open positions.

## Read
- Notice: ETH perp-spot basis widened ~3.5 bp to -6.48 bp on lower crypto levels; BTC basis narrowed slightly to -4.49 bp. No held name untradeable, no limit bind, no instrument liquidity impairment; CL/GC still untradeable; daily trade quota saturated.