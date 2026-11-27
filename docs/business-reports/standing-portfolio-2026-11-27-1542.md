# Standing portfolio patrol — 2026-11-27 15:42

Simulated capital only. No live brokers and no real money are involved.

## Capital (verbatim, IDR, from the snapshot)

NAV 933129.0555989336; cash 933411.2827094197; gross 285331.19010131055; realised P&L -63738.22499143033; fees 6919.480564493683. Net -282.22711048612837, leverage 0.3057789149199403, drawdown 0.0668709444010664, 2 open positions, 0 trades today.

## Exposure

Shares of NAV below divide the snapshot's position value by its NAV.

- Equities: AAPL, buy, 0.02179093985297899 units — 142524.4814954122 IDR, 15.27% of NAV.
- ETFs: GLD, sell (short), 0.023709775007278763 units — 142806.70860589834 IDR, 15.30% of NAV.

## Material risk (one)

The GLD short carries about 15.30% of NAV, and GLD rose 0.006145337225380132 over one day in the market file. A continued bounce erodes the short's 2109.6591673986636 unrealised gain.

## Opportunity (one)

AAPL is the only tradable equity or ETF in the market file with a positive 20-day return: ret20d 0.03417386499142028 (ret5d 0.00888069229677968, ret1d 0.004264693422204591). The snapshot records its strategy decision as "already at target".

## Concrete action (one)

Place no new order this tick: leave AAPL buy and GLD sell at the units above and keep tradesToday at 0.

## Data integrity

Market verdict is not clean, although `gaps` is empty: NVDA is not tradable (31.5% move on 2026-11-23 beyond the stocks limit), CL is not tradable (30.5% of expected sessions missing) and GC has no cached series. Snapshot risk warnings are empty and refusals are empty; no separate snapshot integrity verdict is present.
