# Standing Market Making Report — 2026-11-03 20:41

Date 2026-11-03 | Generated 2026-11-03 20:41 | Source: business-snapshot.json (generatedAt 1793709668078), business-market.json.

## Quoted spread / inventory summary
- True quoted spreads are unobservable (market file carries last prices only, no bid/ask); crypto perp-spot basis proxy remains widened: BTC 76,786.00 vs 76,755.90 (-3.92 bp), ETH 2,256.29 vs 2,255.05 (-5.50 bp).
- Inventory: 4 positions, NAV 981,640.95 — long XLE 143,970.72 (14.67%), XOM 143,832.73 (14.65%), NVDA 148,010.94 (15.08%); short GLD 147,336.06 (15.01%).
- Gross exposure 583,150.45 (59.41% of NAV); net 288,478.34 (29.39%); cash 693,162.61 (70.61%); leverage 0.594; positions 4/6.
- Realized PnL -2,374.02; fees paid 1,799.42; drawdown 1.84%; all 5 strategy decisions skipped (already at target).

## Tradability
- XLE, XOM, NVDA, GLD are all `tradable: true` in business-market.json; market state reports `gaps: []`.
- Underlying equity/ETF names carry 10 missing sessions, longest hole 1 day; no break against the 0.3 max-move limit.
- No untradable instrument is held; all names within mandate.

## CL / GC handling note
- CL and GC futures (alphavantage) are `tradable: false` with `no cached series`; no exposure held and no quote may be published for them.
- They contribute no liquidity to the book; energy/metals access runs only through XLE/GLD.

## Action
- Hold inventory flat: make no new entries or quote widening while NVDA is at 15.08% of NAV and gross exposure is at 59.41%; trim only on a confirmed signal reversal.