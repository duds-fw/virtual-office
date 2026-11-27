# Standing portfolio patrol — 2026-11-27

Simulated capital only: no live brokers and no real money. Figures come from `state/business-snapshot.json` and `state/business-market.json`, both dated 2026-11-27.

## Capital (IDR, verbatim)

NAV 933129.8688008938; cash 933411.2827094197; gross exposure 284509.0441257006; realised P&L -63738.22499143033; fees paid 6919.480564493683. Net -281.41390852595214; leverage 0.30489758568258585; 2 open positions.

## Exposure by asset family

Shares are computed as position `valueIdr` ÷ snapshot NAV.

- **Equities** — AAPL, buy, 0.02179093985297899 units, valueIdr 142113.81510858733: ≈15.23% of NAV.
- **ETFs** — GLD, sell (short), 0.023709775007278763 units, valueIdr 142395.22901711328: ≈15.26% of NAV.

## Material risk

The GLD short is the single largest directional bet at ≈15.26% of NAV. GLD last is 327.45 with ret1d 0.006145337225380132, so an upward move marks the short against the portfolio.

## Opportunity

AAPL is the only tradable equity in the market file with a positive 20-day return: ret20d 0.03417386499142028, last 355.58. Its AAPL-trend-fast10-slow20 strategy is promoted, and the snapshot decision records the long as already at target.

## Action

Keep both positions at their current targets and place no new orders until the flagged series below clear their data checks.

## Data integrity

Not clean. The market file reports `gaps: []`, but three instruments are `tradable: false`: NVDA ("move of 31.5% on 2026-11-23 is beyond what a stocks can do"), CL ("30.5% of expected sessions missing") and GC ("no cached series"). No instrument flagged non-tradable is held in the portfolio.
