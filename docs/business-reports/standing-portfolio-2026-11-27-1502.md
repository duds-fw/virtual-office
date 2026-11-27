# Standing portfolio patrol — 2026-11-27 15:02

Simulated capital only: no live brokers and no real money.

## Capital (snapshot, verbatim)

NAV 933129.0555989336 IDR; cash 933411.2827094197 IDR; gross exposure 285331.19010131055 IDR; realised P&L (realizedPnl) -63738.22499143033 IDR; fees paid 6919.480564493683 IDR.

## Exposure by asset family

- Equities — AAPL: buy 0.02179093985297899 units; valueIdr 142524.4814954122; share of NAV = 142524.4814954122 / 933129.0555989336.
- ETFs — GLD: sell 0.023709775007278763 units; valueIdr 142806.70860589834; share of NAV = 142806.70860589834 / 933129.0555989336.

## One material risk

The book is a near-matched AAPL-long / GLD-short pair: gross 285331.19010131055 IDR against net -282.22711048612837 IDR. A GLD rebound would hit the short leg directly; GLD ret1d is already 0.006145337225380132.

## One market-supported opportunity

AAPL momentum is positive and the instrument is tradable: ret1d 0.004264693422204591, ret5d 0.00888069229677968, ret20d 0.03417386499142028. This supports the existing buy.

## One concrete action

Hold the AAPL buy at 0.02179093985297899 units and make no GLD short addition this tick; both snapshot decisions were "skipped — already at target".

## Data integrity

Not clean. NVDA is untradable ("move of 31.5% on 2026-11-23 is beyond what a stocks can do"), CL is untradable ("30.5% of expected sessions missing"), and GC has "no cached series". The market file's gaps list is empty.
