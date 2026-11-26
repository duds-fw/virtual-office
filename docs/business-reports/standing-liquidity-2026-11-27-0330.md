# Standing Liquidity Patrol — 2026-11-27 03:30

**Verdict: UNCHANGED** — Market and snapshot state materially unchanged from prior baseline; no new liquidity signals observable in available data.

## Market (`/home/stocks/state/business-market.json`)
- `generatedAt`: 1795718529940 (baseline 1795717929962; +5998ms)
- Instruments: 29 total, 26 tradable
- Excluded: `NVDA` (move 31.5% on 2026-11-23 > 30% stocks limit), `CL` (30.5% expected sessions missing), `GC` (no cached series)
- Gaps: `[]`
- **DATA LIMITATION — not a passed spread check.** No `bid`/`ask`/`spread`/`depth` fields exist in instrument records; only bar/return/quality metadata present. Spread/depth cannot be assessed from this file.

## Snapshot (`/home/stocks/state/business-snapshot.json`)
- `generatedAt`: 1795718529951 (baseline 1795717929973)
- Account: NAV 933,129.87 IDR; cash 933,411.28; gross 284,509.04; net -281.41; leverage 0.3049; drawdown 6.687%; realizedPnL -63,738.22; fees 6,919.48
- Orders: 28 | Fills: 28 | Refusals: 0 | `tradesToday`: 0 | Open positions: 2
- Positions: `AAPL` buy 0.021791 (142,113.82 IDR, uPnL +1,266.44); `GLD` sell 0.023710 (142,395.23 IDR, uPnL +2,521.14)

## Liquidity/Spread Concerns
- No observable spread/depth deterioration (data absent). NVDA remains untradable due to extreme move; CL/GC remain excluded for data quality/availability. No refusals, no new trades, leverage and drawdown stable. No material liquidity concern evidenced by available fields.

## Baseline Comparison
Baseline: market gen 1795717929962, 29 instruments, 26 tradable, excluded NVDA/CL/GC, gaps empty, no quote fields; snapshot gen 1795717929973, 28 orders, 0 refusals, 0 tradesToday. **Material change: none** (timestamps advanced only; counts, exclusions, gaps, quote-field absence, orders/fills/refusals/tradesToday unchanged).