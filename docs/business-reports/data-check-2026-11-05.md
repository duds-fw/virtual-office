# Data check — 2026-11-05

Source: /home/stocks/state/business-market.json

## Non-tradable instruments

- **CL** (futures, alphavantage) — not tradable: 31.0% of expected sessions
  missing. May not be traded today; retry after data backfill.
- **GC** (futures, alphavantage) — not tradable: no cached series
  (zero bars). May not be traded today; data fetch required first.

All other instruments report tradable: true.
