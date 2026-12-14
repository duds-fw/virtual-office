# Standing portfolio patrol (2026-12-14 12:00)

Sources: /home/stocks/state/business-snapshot.json, /home/stocks/state/business-market.json (market generatedAt 1797226349227, date 2026-12-14)

## Capital
- NAV: 908,844.51 IDR (start 1,000,000 IDR)
- Cash: 1,047,469.32 IDR
- Gross exposure: 684,050.38 IDR (75.3% of NAV)
- Net: -138,624.81 IDR (net short tilt from sell positions)
- Realized PnL: -83,470.68 IDR; Fees paid: 11,643.90 IDR
- Drawdown: 9.12% (limit context: risk snapshot shows 9.1% vs 25% limit)
- Leverage: 0.76x; Open positions: 5/6 max

## Exposure (by current positions)
- GLD (etfs, sell) ~15.2% of NAV value bucket, uPnL +4.4k IDR
- IWM (etfs, buy) ~15.0% of NAV
- MXNUSD (fx, sell) ~15.0% of NAV
- CAT (equities, sell) ~15.0% of NAV
- EEM (etfs, buy) ~15.0% of NAV
Exposure concentrated across etfs/equities/fx sleeves; no single-position over-limit implied by ~15% each (hard limit context 20% per instrument). Gross well under 100% NAV limit.

## One risk
- Drawdown is 9.1% (approaching monitoring attention; still under 25% hard limit) combined with net short exposure in 3 of 5 positions; adverse moves in those names could increase unrealized losses quickly if not hedged.

## One opportunity
- Market data shows several tradable instruments with recent momentum/mean-reversion setups still in research/promoted set (e.g. promoted strategies include GLD/IWM/CAT/EEM/MXNUSD variants); desk decisions show most promoted strategies currently "already at target" (no new edge action now), but cash buffer (~1.05M IDR) allows selective rebalancing if a new validated signal triggers.

## One action
- Run next scheduled desk refresh/evaluate cycle and verify risk-engine report before any new orders; if drawdown approaches >15%, reduce gross exposure by trimming the weakest uPnL position (currently IWM small loss, MXNUSD/CAT near flat) rather than adding risk.
