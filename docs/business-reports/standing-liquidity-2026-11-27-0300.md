# Standing Liquidity Patrol — 2026-11-27 03:00

**Verdict: WATCH** — No material liquidity/spread deterioration observable from available data, but quote-depth fields remain absent (DATA LIMITATION); account drawdown 6.69% and net exposure near-flat (-281 IDR) warrant continued watch.

## Market (`/home/stocks/state/business-market.json`)
- **generatedAt:** 1795716729947 (Δ +599,974 ms vs baseline 1795716129973)
- **Total instruments:** 29 | **Tradable:** 26 | **Excluded:** 3
  - NVDA (equities/nasdaq): tradable=false — "move of 31.5% on 2026-11-23 is beyond what a stocks can do"
  - CL (futures/alphavantage): tradable=false — "30.5% of expected sessions missing"
  - GC (futures/alphavantage): tradable=false — "no cached series"
- **Gaps:** [] (empty)
- **Quote fields (bid/ask/spread/depth):** **ABSENT in instrument records. DATA LIMITATION — not a passed spread check.** No spread/depth can be verified from this snapshot.

## Snapshot (`/home/stocks/state/business-snapshot.json`)
- **generatedAt:** 1795716729960 (Δ +599,975 ms vs baseline 1795716129985)
- **NAV:** 933,129.87 IDR | **Cash:** 933,411.28 IDR | **Gross:** 284,509.04 IDR | **Net:** -281.41 IDR
- **Leverage:** 0.305 | **Drawdown:** 6.687% | **Open positions:** 2 (AAPL long, GLD short)
- **Orders:** 28 | **Fills:** 28 | **Refusals:** 0 (refusalCount 0) | **TradesToday:** 0

## Liquidity/Spread Concerns (observable only)
- No bid/ask/spread/depth data available; cannot confirm executable spreads or book depth. **DATA LIMITATION.**
- Exclusions unchanged (NVDA extreme move, CL missing sessions, GC no series) — reduces tradable universe but no new liquidity break observed.
- Low leverage/gross exposure and zero refusals/tradesToday suggest no immediate execution stress in recorded state.

## Baseline Comparison
- **Material change:** timestamps advanced (~10 min). Market structure unchanged: 29 instruments, 26 tradable, excluded NVDA/CL/GC, gaps empty, no quote fields — same as baseline.
- **Snapshot:** baseline reported 28 orders, 0 refusals, 0 tradesToday; current matches (28 orders, 28 fills, 0 refusals, 0 tradesToday). NAV/cash/gross/net/drawdown/positions reflect current state; no refusal or trade-count increase.