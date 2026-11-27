# Standing portfolio patrol — 2026-11-27 13:22

Simulated capital only. No live brokers, no real money.

## Capital (snapshot, verbatim, IDR)

NAV 933129.0555989336; cash 933411.2827094197; gross exposure 285331.19010131055; realised P&L -63738.22499143033; fees paid 6919.480564493683.

## Exposure by asset family

Share of NAV = position valueIdr / NAV, rounded.

- Equities: AAPL, buy 0.02179093985297899 units (valueIdr 142524.4814954122) — 15.27% of NAV.
- ETFs: GLD, sell 0.023709775007278763 units (valueIdr 142806.70860589834) — 15.30% of NAV.

## Material risk (one)

GLD is short 15.30% of NAV, and the market file shows GLD up 0.006145337225380132 on the latest day (ret1d) — an adverse move against that short.

## Opportunity (one)

AAPL is the only tradable instrument in the market file with a positive 20-day return: ret20d 0.03417386499142028 (ret1d 0.004264693422204591).

## Action (one)

Hold the AAPL buy at 0.02179093985297899 units; the snapshot decision is "skipped — already at target".

## Data integrity

Not clean. The market file marks NVDA tradable false ("move of 31.5% on 2026-11-23 is beyond what a stocks can do"), CL tradable false ("30.5% of expected sessions missing") and GC tradable false ("no cached series"). Its gaps list is empty.
