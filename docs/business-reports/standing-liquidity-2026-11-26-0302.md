# Standing liquidity patrol — 2026-11-26 03:02

**Sources:** `/home/stocks/state/business-market.json` (date 2026-11-26, generatedAt 1795633329853) and `/home/stocks/state/business-snapshot.json` (book date 2026-11-26). Read-only: no state written, no order placed.

## Verdict: CLEAR — one-line report

No spread, bid/ask depth or volume field exists in the market file, so no quote spread can be measured; proxies are session completeness and feed age, and neither changed. Tradability status is identical to the prior patrol: the same three instruments remain excluded (NVDA — implausible 31.5% move on 2026-11-23; CL — 51 of 115 sessions missing, 30.9%; GC — no cached series). All 23 remaining instruments still show 10 missing sessions (a shared calendar gap, not symbol-specific illiquidity) at 2 days of feed age; FX pairs show 6 missing at 1 day; crypto shows 0. No instrument flipped tradable/non-tradable and no missing-session count moved.

| Held symbol | Bars | Last | Missing sessions | Feed age | Verdict |
|---|---:|---:|---:|---:|---|
| AAPL | 302 | 354.07 | 10 | 2 days | tradable |
| GLD | 302 | 325.45 | 10 | 2 days | tradable |

Held-symbol marks moved (AAPL 349.08→354.07, +1.4%; GLD 333.02→325.45, -2.3%), but GLD is held short, so the mark is a mark-to-market gain, not a liquidity event. Cash 933,411.28 IDR against gross 281,307.46 IDR (30.1% of NAV, leverage 0.30x) leaves ample simulated liquidity for any NAV-sized order within the 20%-of-NAV single-instrument cap; drawdown 6.7%, two open positions, zero trades today. No liquidity change warrants action on AAPL or GLD, and no new risk on CL, GC or NVDA until clean bars are restored.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
