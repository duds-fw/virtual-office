# Standing Liquidity Patrol — 2026-11-27 02:00

## Verdict
**UNCHANGED** — Market/snapshot structure and risk posture are materially unchanged from baseline; no new fills/refusals and no quote-depth data to evidence liquidity deterioration.

## Market (`/home/stocks/state/business-market.json`)
- `generatedAt`: 1795713129945 (2026-11-27)
- Instruments: **29 total**, **26 tradable**
- Excluded: `NVDA` (equities, nasdaq) — “move of 31.5% on 2026-11-23 is beyond what a stocks can do”; `CL` (futures, alphavantage) — “30.5% of expected sessions missing”; `GC` (futures, alphavantage) — “no cached series”
- Gaps: `[]` (empty)

**Quote fields check:** No `bid`, `ask`, `spread`, `depth`, or `quote` fields present in market records (grep). **DATA LIMITATION - not a passed spread check.**

## Snapshot (`/home/stocks/state/business-snapshot.json`)
- `generatedAt`: 1795713129964 (2026-11-27)
- Account: NAV **933,129.87 IDR**, cash **933,411.28 IDR**, gross **284,509.04 IDR**, net **-281.41 IDR**, leverage **0.3049**, drawdown **6.687%**, realized PnL **-63,738.22 IDR**, fees **6,919.48 IDR**
- Open positions: **2** (AAPL buy 0.02179, value 142,113.82 IDR, unreal +1,266.44; GLD sell 0.02371, value 142,395.23 IDR, unreal +2,521.14)
- Orders: **28** | Fills: **28** | Refusals: **0** (`refusalCount=0`) | `tradesToday`: **0** | killSwitch: **false**

## Liquidity/Spread Concerns
- **Observable:** CL has degraded data quality (30.5% missing sessions, longest hole 3) and is non-tradable; GC has no cached series. NVDA excluded for extreme move, indicating volatility/liquidity stress risk on that name.
- **Not observable:** No bid/ask/spread/depth in state. Cannot assess live spreads, book depth, or execution slippage from available data; do not infer pass/fail.

## Baseline Comparison
- Baseline: market gen 1795712530088, 29 instruments, 26 tradable, excluded NVDA/CL/GC, gaps empty, no quote fields; snapshot gen 1795712530099, 28 orders, 0 refusals, 0 tradesToday.
- **Current:** market gen 1795713129945, 29/26 tradable, same exclusions/gaps, no quote fields; snapshot gen 1795713129964, 28 orders, 28 fills, 0 refusals, 0 tradesToday, 2 open positions. **No material change.**
