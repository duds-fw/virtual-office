# Standing portfolio patrol — 2026-11-27 14:42

Simulated capital only. No live brokers and no real money are involved.

## Capital (verbatim from snapshot)

NAV 933129.0555989336 IDR; cash 933411.2827094197; gross exposure 285331.19010131055 (leverage 0.3057789149199403). Realised P&L -63738.22499143033; fees paid 6919.480564493683; net -282.22711048612837.

## Exposure (2 open positions, by asset family)

- Equities — AAPL, buy 0.02179093985297899 units, value 142524.4814954122 IDR, ≈15.27% of NAV (value ÷ NAV).
- ETFs — GLD, sell 0.023709775007278763 units, value 142806.70860589834 IDR, ≈15.30% of NAV (value ÷ NAV).

## One material risk

The GLD short carries ≈15.30% of NAV and is already adverse on the day: GLD ret1d is +0.006145337225380132, against a recorded max move of 0.10274248840492028. A single adverse move can erase its +2109.6591673986636 unrealised.

## One opportunity

AAPL is tradable and positive across all three market windows — ret1d 0.004264693422204591, ret5d 0.00888069229677968, ret20d 0.03417386499142028 — supporting the promoted AAPL-trend-fast10-slow20 long already held.

## One concrete action

Place no new orders this tick: every promoted decision for AAPL and GLD is "skipped — already at target", and risk.tradesToday is 0.

## Data integrity

Not clean: the market file marks NVDA non-tradable (31.5% move on 2026-11-23 beyond stocks), CL non-tradable (30.5% of expected sessions missing) and GC non-tradable (no cached series). The `gaps` list is empty.
