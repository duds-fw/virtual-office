# Standing Liquidity Patrol — 2026-11-27 02:40

**Verdict: UNCHANGED** — Market/snapshot refreshed; instrument universe, tradability, and execution counters match baseline. No quote/liquidity depth data available.

## Market (`/home/stocks/state/business-market.json`)
- `generatedAt`: 1795715529961 (baseline 1795714929974; +599987ms)
- Total instruments: 29; tradable: 26; non-tradable: 3
- Excluded: `NVDA` (equities, nasdaq) — "move of 31.5% on 2026-11-23 is beyond what a stocks can do"; `CL` (futures, alphavantage) — "30.5% of expected sessions missing"; `GC` (futures, alphavantage) — "no cached series"
- `gaps`: [] (empty)

**DATA LIMITATION — not a passed spread check:** No `bid`, `ask`, `spread`, or `depth` fields exist in any instrument record. Quote/liquidity quality cannot be verified from this file.

## Snapshot (`/home/stocks/state/business-snapshot.json`)
- `generatedAt`: 1795715529980 (baseline 1795714929991; +599989ms)
- Account: NAV 933,129.87 IDR; cash 933,411.28; gross 284,509.04; net -281.41; leverage 0.3049; drawdown 6.687%; openPositions 2 (AAPL long, GLD short)
- Execution: orders 28, fills 28, refusals 0 (no refusal records/field observed), tradesToday 0; risk killSwitch false

## Observable liquidity/data concerns
- No spread/depth data — cannot assess executable liquidity; mark as monitoring gap, not pass.
- `CL` excluded for 30.5% missing expected sessions (data quality/liquidity proxy concern).
- `NVDA` excluded for 31.5% single-day move exceeding stocks limit; `GC` has no cached series.
- No material change vs baseline: counts, exclusions, gaps, orders/refusals/tradesToday unchanged.