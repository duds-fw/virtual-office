# Standing liquidity watch — 2026-10-30 21:36 (task_veokwu)

Source: `state/business-market.json` (generatedAt 1793367404382), `state/business-snapshot.json` (generatedAt 1793367404423).

## Tradability
- 26/28 tradable; CL and GC `tradable: false`, `bars: 0`, "no cached series" (unchanged).
- COMP and NDX refreshed: `ageDays` 1 (was 2 at 20:51), `bars` 290; no gap.
- Equity/ETF/index missingSessions 10 (hole 1); FX 6 (hole 2); crypto + perps 0; top-level `gaps: []`.

## Spread proxy (Binance perp vs spot)
- BTCUSDT: spot 77,343.37, perp 77,305.00 → -4.96 bp (was -5.74 bp at 19:57); spot -1.04% vs prior.
- ETHUSDT: spot 2,229.98, perp 2,229.32 → -2.96 bp (was -5.73 bp); spot -0.19%.
- No bid/ask, depth, funding or fee fields exposed; true spreads unobservable.

## Account / liquidity
- NAV 1,616,623.36 IDR; cash 417,499.29 (25.8%); gross 1,199,124.07 (74.2%); leverage 0.742; drawdown 0.0014%; trades 20/20 (saturated); 5 open positions.

## Read
- Notice: crypto perp-spot basis narrowed ~0.8–2.8 bp (BTC 4.96 bp, ETH 2.96 bp discount vs prior ~5.7 bp both) on lower crypto levels; COMP/NDX refreshed to ageDays 1. No held name untradeable, no limit bind, no instrument liquidity impairment; CL/GC still untradeable; daily trade quota saturated.
