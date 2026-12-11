# Market data integrity check — 2026-12-11

Source: `state/business-market.json` (`date` 2026-12-11, `generatedAt` 1796948920034). 29 instruments checked. 27 pass their tradable verdict; 2 fail and must not be traded.

## Instruments failing the tradable verdict

| Symbol | Market / Provider | Tradable | Reason (from file) | May be traded today? |
|---|---|---|---|---|
| CL | futures / alphavantage (commodity, USD) | false | 30.8% of expected sessions missing (56 of ~182 missing sessions; longest hole 3 bars; 126 bars from 2026-06-12 to 2026-12-10; ageDays 1) | No |
| GC | futures / alphavantage (commodity, USD) | false | no cached series (`bars` 0; no price, returns, or `ageDays`; 7-key stub) | No |

## Why

- **CL**: data is too sparse to trust — over 30% of expected sessions are missing and the longest gap is 3 sessions, so the close/return series cannot be relied on for a trade decision.
- **GC**: no series exists at all; there is nothing to price or evaluate, so no position can be sized or risk-checked.

## Verdict

CL and GC fail their tradable verdict and **must not be traded today**. All other 27 instruments carry `tradable: true` with empty `reasons` and are unaffected by this check. No configuration, code, or state file was changed; `business-market.json` was read only.
