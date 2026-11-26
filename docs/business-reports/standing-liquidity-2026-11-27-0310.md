# Standing Market-Making / Liquidity Patrol — 2026-11-27 03:10

**Verdict: WATCH** — Market/snapshot timestamps advanced but instrument composition, exclusions, and execution counters are unchanged; quote-depth data remains absent, so liquidity/spread health cannot be passed.

## Market (`/home/stocks/state/business-market.json`)
- `generatedAt`: 1795717329976 (2026-11-27). **Total instruments: 29; tradable: 26.**
- **Excluded (3):** NVDA — tradable false, "move of 31.5% on 2026-11-23 is beyond what a stocks can do"; CL — tradable false, "30.5% of expected sessions missing"; GC — tradable false, "no cached series".
- **Gaps:** `[]` (empty).
- **Quote fields:** No `bid`, `ask`, `spread`, or `depth` fields present in instrument records (observed fields: symbol/market/provider/assetClass/currency/bars/from/to/last/ret*/maxMove*/missingSessions/longestHole/longestFlatRun/ageDays/tradable/reasons). **DATA LIMITATION — not a passed spread check.**

## Snapshot (`/home/stocks/state/business-snapshot.json`)
- `generatedAt`: 1795717329988.
- **Account:** NAV 933,129.87 IDR; cash 933,411.28; gross 284,509.04; net -281.41; leverage 0.3049; realizedPnL -63,738.22; fees 6,919.48; drawdown 6.687%; openPositions 2 (AAPL buy 0.02179, GLD sell 0.02371).
- **Activity:** 28 orders, 28 fills, 0 refusals (`refusalCount=0`), `tradesToday=0`, killSwitch false.

## Liquidity/Spread Concerns (observable, data-limited)
- Cannot assess bid/ask spread or book depth — DATA LIMITATION.
- NVDA excluded for extreme move (31.5%) signals abnormal liquidity/price-dislocation risk; CL has material missing sessions (30.5%); GC has no cached series. No new gaps reported.

## Baseline Comparison
- Baseline: market gen 1795716729947, 29 instruments, 26 tradable, excluded NVDA/CL/GC, gaps empty, no quote fields; snapshot gen 1795716729960, 28 orders, 0 refusals, 0 tradesToday.
- **Material change:** generation timestamps advanced (~10 min). **No material change** in instrument count/tradability/exclusions/gaps, quote-field availability, order/fill/refusal/tradesToday counts, or open-position count.