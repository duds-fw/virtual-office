# Standing portfolio patrol — 2026-11-27 13:02

Simulated capital only: no live brokers and no real money. Sources: `state/business-snapshot.json` and `state/business-market.json`, both dated 2026-11-27. NAV shares are `valueIdr ÷ nav`; other figures are quoted directly.

## Capital (verbatim, IDR)

- NAV: 933129.0555989336
- Cash: 933411.2827094197
- Gross exposure: 285331.19010131055
- Realised P&L: -63738.22499143033
- Fees paid: 6919.480564493683

## Exposure — 2 open positions

Equities

- AAPL: buy 0.02179093985297899 units; 142524.4814954122 IDR, 15.27% of NAV.

ETFs

- GLD: sell 0.023709775007278763 units; 142806.70860589834 IDR, 15.30% of NAV.

## Material risk

The GLD short is the one material carry: 15.30% of NAV. GLD rose 0.006145337225380132 over 1d and has a 0.10274248840492028 max move; a rebound erodes its 2109.6591673986636 unrealised gain.

## Opportunity

AAPL is the only tradable instrument positive over 1d/5d/20d: 0.004264693422204591 / 0.00888069229677968 / 0.03417386499142028, with maxMovePct 0.07353867378460244 below its 0.3 limit. Its promoted trend strategy is already on the position.

## Action

Keep the AAPL long at 0.02179093985297899 units; place no new orders this tick, matching all five `skipped` snapshot decisions.

## Data integrity — not clean

The market file marks NVDA (31.5% move on 2026-11-23 beyond what a stocks can do), CL (30.5% of expected sessions missing) and GC (no cached series) `tradable: false`. None is held; `gaps` is empty.
