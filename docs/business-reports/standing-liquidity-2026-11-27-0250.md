# Standing Liquidity Patrol — 2026-11-27 02:50

**Verdict: UNCHANGED** — No material change from prior baseline; market/snapshot refreshed, exclusions and risk posture stable.

## Market (`/home/stocks/state/business-market.json`)
- `generatedAt`: 1795716129973 (2026-11-27)
- Instruments: **29 total**, **26 tradable**, **3 excluded**
- Excluded: `NVDA` (equities, nasdaq) — "move of 31.5% on 2026-11-23 is beyond what a stocks can do"; `CL` (futures, alphavantage) — "30.5% of expected sessions missing"; `GC` (futures, alphavantage) — "no cached series"
- Gaps: `[]` (empty)

**DATA LIMITATION — not a passed spread check.** No `bid`, `ask`, `spread`, or `depth` fields exist in market instruments; data is bar-derived only (`last`, returns, bars, age/missing-session metadata). Spread/depth cannot be assessed from available data.

## Snapshot (`/home/stocks/state/business-snapshot.json`)
- `generatedAt`: 1795716129985 (2026-11-27)
- Account: NAV 933,129.87 IDR; cash 933,411.28; gross 284,509.04; net -281.41; leverage 0.3049; realizedPnL -63,738.22; feesPaid 6,919.48; drawdown 6.687%; openPositions 2
- Open positions: `AAPL` buy 0.021791 (142,113.82 IDR, uPnL +1,266.44); `GLD` sell 0.023710 (142,395.23 IDR, uPnL +2,521.14)
- Orders: 28; fills: 28; refusals: 0; tradesToday: 0; killSwitch: false

## Liquidity/Spread Concerns (observable)
- No spread/depth data available — cannot confirm executable liquidity quality. **DATA LIMITATION.**
- `CL` has 30.5% expected sessions missing (116 bars, longestHole 3, ageDays 2) — degraded data continuity; excluded.
- `GC` has no cached series (bars 0) — untradable/data gap.
- `NVDA` excluded for extreme move (31.5% on 2026-11-23) — abnormal volatility/liquidity-risk signal, but not a direct spread observation.

## Baseline Comparison
Prior baseline: market gen 1795715529961, 29 instruments, 26 tradable, excluded NVDA/CL/GC, gaps empty, no quote fields; snapshot gen 1795715529980, 28 orders, 0 refusals, 0 tradesToday. **Material change: none** (timestamps advanced ~10 min; counts, exclusions, positions, refusals, tradesToday unchanged).