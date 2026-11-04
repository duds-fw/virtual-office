# Data Check 2026-11-05

Source: `/home/stocks/state/business-market.json`

Instruments with `tradable: false`:

- **CL** — 31.0% of expected sessions missing (45 of ~145 bars; longest hole 3 days). Not tradable today; missing data must be backfilled first.
- **GC** — no cached series (0 bars). Not tradable today; requires full series fetch before trading.
