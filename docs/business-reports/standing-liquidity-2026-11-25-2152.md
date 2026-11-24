# Standing liquidity patrol — 2026-11-25 21:52

**Sources:** `/home/stocks/state/business-market.json` (date 2026-11-25, generatedAt 1795557129790, gaps: none) and `/home/stocks/state/business-snapshot.json` (generatedAt 1795557129813). Read-only: no state written, no order placed.

## Verdict: CLEAR — one exception merits notice

No bid/ask, depth or volume field exists in the market file, so no quote spread can be measured; session completeness and feed age are the available proxies. All 29 instruments are two days old (bars to 2026-11-23), except GC, which has no series and no age. Missing sessions are 10 for every equity, ETF, index and the two held symbols, and 6 for EURUSD/JPYUSD/GBPUSD/SGDUSD/AUDUSD — a shared calendar gap, not symbol-specific illiquidity.

**Exception:** CL carries 51 missing sessions (30.9% of an expected series) over 114 bars and is marked `tradable: false`; it must stay refused. GC has 0 bars (`no cached series`) and NVDA is non-tradable on a 31.5% move — none may be opened.

| Held symbol | Bars | Last | Missing sessions | Feed age | Verdict |
|---|---:|---:|---:|---:|---|
| AAPL | 301 | 349.08 | 10 | 2 days | tradable |
| GLD | 301 | 333.02 | 10 | 2 days | tradable |

Cash 933,411.28 IDR against gross 282,488.57 IDR (30.44% of NAV) leaves ample simulated liquidity for any NAV-sized order; a single order is capped at 20% of NAV and one instrument at 20% of NAV. No liquidity change warrants closing AAPL or GLD.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
