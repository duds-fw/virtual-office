# Standing liquidity watch — 2026-11-02 02:43

Source: `state/business-market.json` (generatedAt 1793558530449), `state/business-snapshot.json` (generatedAt 1793558530450).

## Tradability
- 0/28 tradable; every instrument `bars: 0`, `tradable: false`, reason "no cached series"; top-level `gaps: []`.
- Covers all markets: equities (9), ETFs (6), indices (2), FX (5), crypto (3), futures/perps (4 incl. CL, GC).

## Spread proxy (Binance perp vs spot)
- Unobservable: no cached series / no spot/perp BTCUSDT/ETHUSDT levels, so prior perp-spot basis (-5.2/-7.3 bp) cannot be recomputed.

## Account / liquidity
- NAV 1,000,000 IDR; cash 1,000,000 (100%); gross 0; leverage 0; drawdown 0%; 0 open positions; trades 0/20; kill switch off.

## Read
- Notice: market data feed appears empty/stale across all 28 instruments (was 26/28 tradable yesterday); no spread or depth comparison possible and no new entry signal can be evaluated. Account is already fully de-risked to cash; CL/GC remain untradeable. Recommend investigating cached-series refresh before any deployment/promotion action. No impairment of held names (none held).