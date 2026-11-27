# Standing portfolio patrol — 2026-11-27 12:12

Simulated capital only. There are no live brokers and no real money.

## Capital (verbatim from snapshot, IDR)

- NAV: 933129.8688008938
- Cash: 933411.2827094197
- Gross exposure: 284509.0441257006
- Realised P&L: -63738.22499143033
- Fees paid: 6919.480564493683

Snapshot leverage: 0.30489758568258585.

## Exposure

Equities

- AAPL — buy 0.02179093985297899 units; value 142113.81510858733 IDR, 15.23% of NAV.

ETFs

- GLD — sell 0.023709775007278763 units; value 142395.22901711328 IDR, 15.26% of NAV.

## Material risk

Concentration. The entire book is two roughly 15%-of-NAV positions in opposite directions (AAPL long, GLD short). Gross is 284509.0441257006 with no third position to diversify, so a single-symbol reversal moves about 15% of NAV.

## Opportunity

AAPL is tradable and returns are positive at all three horizons in the market file: ret1d 0.004264693422204591, ret5d 0.00888069229677968, ret20d 0.03417386499142028. GLD, the other held symbol, is negative over 5d and 20d.

## Action

Increase the AAPL long using available cash, staying below maxPositionPct 0.2; leave the GLD short unchanged and re-check next tick.

## Data integrity

Not clean: the market file marks NVDA (31.5% move on 2026-11-23 beyond the 0.3 limit), CL (30.5% of sessions missing) and GC (no cached series) tradable=false. AAPL and GLD are tradable; gaps is [].
