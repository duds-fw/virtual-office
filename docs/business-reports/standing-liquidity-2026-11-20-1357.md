# Standing Liquidity & Spread Patrol — 2026-11-20 13:57

Role: Market Making (mm). Between-scheduled-intake patrol. Sources (only):
`state/business-market.json`, `state/business-snapshot.json` (both `date: 2026-11-20`).

## Clear finding — no spread claim possible
Neither source carries a bid/ask spread, depth/order-book, or liquidity-metric field.
No spread change can be asserted from these sources; none is estimated here.

## Coverage / freshness verdict
- 28 instruments; 26 `tradable: true`; `gaps: []` (no freshness gaps flagged).
- Non-tradable:
  - CL (futures/commodity): `tradable: false`, reason "30.4% of expected sessions
    missing"; bars 112, missingSessions 49, longestHole 3, ageDays 1.
  - GC (futures): `tradable: false`, reason "no cached series"; bars 0.
- All other instruments report ageDays 1–2 with longestHole 0–2; no gaps raised.

## Fill recency
- Newest fill `at: 1795066166153` (~2026-11-19 UTC), IWM sell. No fills or
  refusals dated 2026-11-20 in the snapshot. No `refusals` field present.

## Account context (snapshot)
- NAV ~933,543.73; cash ~793,349.05; gross ~140,194.68; 1 open position (AAPL).

No order placed, nothing promoted, no trade instruction.
