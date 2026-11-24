# Standing liquidity patrol — 2026-11-25 23:35

**Sources:** `/home/stocks/state/business-market.json` (date 2026-11-25, generatedAt 1795556529785) and `/home/stocks/state/business-snapshot.json` (book date 2026-11-25). Read-only: no state written, no order placed.

## Verdict: CLEAR — one-line report

No spread, bid/ask depth or volume field exists in the market file, so no quote spread can be measured; the available proxies are session completeness and feed age. 23 instruments carry 2-day-old bars to 2026-11-23, 5 are 1 day old, 1 has no age (GC, 0 bars). Missing sessions are uniform at 10 for all equities, ETFs, indices, the two held symbols and most FX pairs (a shared calendar gap, not symbol-specific illiquidity); EURUSD/JPYUSD/GBPUSD/SGDUSD/AUDUSD show 6. **CL is the one merit-notice exception: 51 missing sessions (30.9%) over 114 bars and marked non-tradable.** GC has no cached series and is non-tradable; NVDA is non-tradable on an implausible 31.5% move.

| Held symbol | Bars | Last | Missing sessions | Feed age | Verdict |
|---|---:|---:|---:|---:|---|
| AAPL | 301 | 349.08 | 10 | 2 days | tradable |
| GLD | 301 | 333.02 | 10 | 2 days | tradable |

Cash 933,411.28 IDR against gross 282,488.57 IDR of exposure (30.44% of NAV) leaves ample simulated liquidity for any NAV-sized order; the single-instrument cap is 20% of NAV and no order may exceed it. No liquidity change warrants a close of AAPL or GLD. No new risk on CL, GC or NVDA until clean bars are restored.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
