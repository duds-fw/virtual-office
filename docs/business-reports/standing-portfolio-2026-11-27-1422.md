# Standing portfolio patrol — 2026-11-27 14:22

Simulated capital only. There are no live brokers and no real money.

## Capital (snapshot, verbatim)

NAV 933129.0555989336 IDR; cash 933411.2827094197 IDR; gross 285331.19010131055 IDR; realised P&L -63738.22499143033 IDR; fees paid 6919.480564493683 IDR. Net -282.22711048612837 IDR; leverage 0.3057789149199403.

## Exposure

Share of NAV is position value divided by snapshot NAV.

- Equities: AAPL buy 0.02179093985297899 units, value 142524.4814954122 IDR, ~15.27% of NAV.
- ETFs: GLD sell 0.023709775007278763 units, value 142806.70860589834 IDR, ~15.30% of NAV.

## One material risk

Concentration: the whole gross book is two symbols at about 15% of NAV each — one long equity, one short ETF. An adverse move in either hits roughly 15% of NAV with no other open position to offset it.

## One market-supported opportunity

AAPL is tradable and positive on every reported horizon: ret1d 0.004264693422204591, ret5d 0.00888069229677968, ret20d 0.03417386499142028. That supports keeping the existing long.

## One action

Hold both positions at their current units and submit no orders this tick (snapshot `risk.tradesToday` is 0).

## Data integrity

Not clean in the market file: NVDA `tradable: false` (31.5% move on 2026-11-23 beyond what stocks can do), CL `tradable: false` (30.5% of expected sessions missing), GC `tradable: false` (no cached series). `gaps` is empty; AAPL and GLD are tradable.
