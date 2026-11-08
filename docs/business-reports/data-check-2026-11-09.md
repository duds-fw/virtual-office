# Market data check — 2026-11-09

Source: `/home/stocks/state/business-market.json` (date 2026-11-09; 28 instruments registered; `gaps` empty).

Trade-capable coverage: 26 of 28 instruments report `tradable: true`.

## Non-tradable instruments (`tradable: false`)

- **CL** (futures, alphavantage, asset class crypto, USD) — not tradable because the latest cached bar is dated 2026-11-03 (6 days old) and 31.0% of expected sessions are missing. **May not be traded today.**
- **GC** (futures, alphavantage, USD) — not tradable because there is no cached series (0 bars). **May not be traded today.**

All other 26 instruments report `tradable: true` and are not affected. No configuration changes were made.