# Standing liquidity watch — 2026-11-02 05:05

Source: `state/business-market.json` (generatedAt 1793567091900), `state/business-snapshot.json` (generatedAt 1793567091926).

## Tradability
- 26/28 tradable (was 0/28 at 02:43: feed recovered); only CL and GC still `bars: 0`, "no cached series"; `gaps: []`.
- Missing sessions: equities/ETF/index 10 (hole 1); FX 6 (hole 2); crypto + perps 0.
- All 4 held names (XLE, XOM, GLD, NVDA) tradable; no held-name liquidity impairment.

## Spread proxy (Binance perp vs spot)
- BTCUSDT: 77,721.29 vs 77,688.20 → -4.26 bp (prior -5.18 bp).
- ETHUSDT: 2,258.05 vs 2,256.82 → -5.45 bp (prior -7.27 bp).
- No bid/ask, depth, funding or fee fields exposed; true spreads unobservable.

## Account / liquidity
- NAV 998,800 IDR; cash 698,800 (70.0%); gross 600,000 (60.1%); leverage 0.60; drawdown 0.12%; 4 open positions; trades 4/20; kill switch off.

## Read
- Finding: data feed recovered from total outage to 26/28 and desk reopened risk from cash to 60.1% gross in 4x 150k legs; perp-spot basis narrowed modestly on both majors. CL/GC still untradeable; risk utilisation well within limits (gross 60.1% vs 100%, 4/6 positions). No impairment of held names.