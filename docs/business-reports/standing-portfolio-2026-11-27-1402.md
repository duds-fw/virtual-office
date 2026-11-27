# Standing portfolio patrol — 2026-11-27 14:02

Simulated capital only. No live brokers, no real money. Figures below come from the snapshot and market file dated 2026-11-27; position shares are derived as valueIdr ÷ NAV.

## Capital (snapshot, verbatim)

NAV 933129.0555989336 IDR; cash 933411.2827094197 IDR; gross exposure 285331.19010131055 IDR (leverage 0.3057789149199403). Realised P&L -63738.22499143033 IDR; fees paid 6919.480564493683 IDR. Open positions: 2.

## Exposure by asset family

- Equities — AAPL, buy, 0.02179093985297899 units, value 142524.4814954122 IDR, 15.27% of NAV.
- ETFs — GLD, sell, 0.023709775007278763 units, value 142806.70860589834 IDR, 15.30% of NAV.

## Material risk

The open GLD short (0.023709775007278763 units) is exposed to a gold rebound: the market file shows GLD ret1d +0.006145337225380132 and last 327.45. Its unrealised P&L is +2109.6591673986636 IDR, so the adverse move is still open.

## Opportunity

AAPL is the only large-cap equity in the market file with a positive 20-day return: ret20d +0.03417386499142028, ret1d +0.004264693422204591, 303 bars, tradable true. The existing long is aligned with that trend.

## Action

Hold the AAPL buy at 0.02179093985297899 units; place no new order this tick, since the desk decision for AAPL is "already at target".

## Data integrity

Not clean: NVDA is non-tradable ("move of 31.5% on 2026-11-23 is beyond what a stocks can do"), CL non-tradable (30.5% of expected sessions missing), GC non-tradable (no cached series). Market gaps are empty; none of the flagged symbols is an open position.
