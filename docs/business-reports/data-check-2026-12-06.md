# Market Data Integrity Check — 2026-12-06

Source: `/home/stocks/state/business-market.json` (date `2026-12-06`, generatedAt `1796519851146`).

Summary: 29 instruments checked; 27 tradable; 2 not tradable.

## Non-tradable instruments

| Symbol | Market / Provider | Asset class | Currency | Bars (series) | Failure reason(s) | Tradable today? |
|---|---|---|---|---|---|---|
| CL | futures / alphavantage | commodity | USD | 122 (2026-06-12 → 2026-12-04) | 30.7% of expected sessions missing (54 missing; longest hole 3 sessions) | No |
| GC | futures / alphavantage | n/a | USD | 0 (no cached series) | no cached series | No |

## Notes

- CL fails the missing-sessions allowance (30.7% vs. 10% limit); its hole length (3) and age (2 days) otherwise pass, but the missing-share failure alone makes it non-tradable.
- GC has no cached series, so no price, range, or age data is available; it cannot be valued or traded.
- Both instruments are blocked from trading today. No configuration was changed.