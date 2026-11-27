# Standing portfolio patrol — 2026-11-27 12:42

Simulated capital only. No live brokers and no real money are involved.

## Capital (IDR, verbatim from the snapshot)

NAV 933129.0555989336; cash 933411.2827094197; gross exposure 285331.19010131055; realised P&L -63738.22499143033; fees paid 6919.480564493683.

## Exposure

- Equities — AAPL: buy 0.02179093985297899 units; share of NAV 0.15004710648749103 (recorded post-position in its order risk approval).
- ETFs — GLD: sell 0.023709775007278763 units; share of NAV 0.15 (recorded post-position in its order risk approval).

## Material risk

The two positions are independent directional bets, not a hedge: gross exposure 285331.19010131055 against NAV 933129.0555989336, with leverage 0.3057789149199403. AAPL and GLD can move against the book at the same time.

## Opportunity

GLD is tradable and its market file shows ret5d -0.040270816846918134 and ret20d -0.12331664480201332, which supports the existing short.

## Action

Leave the GLD sell of 0.023709775007278763 units unchanged this tick.

## Data integrity

Not clean in the market file: NVDA is tradable=false with "move of 31.5% on 2026-11-23 is beyond what a stocks can do"; CL is tradable=false with "30.5% of expected sessions missing"; GC is tradable=false with "no cached series". The `gaps` list is empty. Neither source file contains an explicit integrity-verdict field.
