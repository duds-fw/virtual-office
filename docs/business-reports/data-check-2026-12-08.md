# Data Check — 2026-12-08

Source: `/home/stocks/state/business-market.json` (file `date`: 2026-12-09, `generatedAt`: 1796808781071).

## Non-tradable instruments

A failed instrument (`tradable: false`) must not be traded today.

### CL
- Market: futures; provider: alphavantage; asset class: commodity; currency: USD.
- Bars: 124; range: 2026-06-12 to 2026-12-08; last: 99.05.
- Missing sessions: 56; longest hole: 3; longest flat run: 0; age days: 1.
- Failure reason: "31.1% of expected sessions missing".
- Tradable today: No.

### GC
- Market: futures; provider: alphavantage; currency: USD.
- Bars: 0.
- Failure reason: "no cached series".
- Tradable today: No.

## Summary
Two instruments are marked `tradable: false` (CL, GC). Neither may be traded today.
