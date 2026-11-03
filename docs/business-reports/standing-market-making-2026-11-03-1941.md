# Standing Market Making Report — 2026-11-03 19:41

Date 2026-11-03 | Generated 2026-11-03 19:41 | Source: business-snapshot.json (generatedAt 1793706068403), business-market.json.

## Quoted spread / inventory summary
- True quoted spreads are unobservable (market file carries last prices only, no bid/ask); perp-spot basis on the proxy crypto names remains widened: BTC 76,786.00 vs 76,755.90 (-3.92 bp), ETH 2,256.29 vs 2,255.05 (-5.50 bp).
- Inventory carried, 4 positions, ~144k IDR each (~15% of NAV 981,640.95): long XLE 143,970.72, XOM 143,832.73, NVDA 148,010.94; short GLD 147,336.06.
- Gross exposure 583,150.45 (59.4% of NAV); net 288,478.34 (29.4%); cash 693,162.61 (70.6%); leverage 0.594; open positions 4/6.

## Tradability
- XLE, XOM, NVDA and GLD are all `tradable: true` in business-market.json; market state reports `gaps: []`.
- Underlying equity/ETF names carry 10 missing sessions with longest hole 1 day; no gap breaks tradability against the 0.3 max-move limit.
- All four held names are within mandate; no untradable instrument is held.

## CL / GC handling note
- CL and GC futures (alphavantage) are `tradable: false` with `no cached series`; no exposure is held and no quote may be published for them.
- They contribute no liquidity to the book; energy/metals access currently runs through XLE/GLD only.

## Action
- Hold two-sided quotes inside the 15% per-name and 60% gross limits; do not add inventory (no new entries or quote widening) until NVDA <= 14.0% of NAV and gross exposure is below 57%.
