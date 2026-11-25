# Standing liquidity patrol — 2026-11-26 02:02

**Verdict: CLEAR — no spread/liquidity change merits notice.** Only the generation timestamp advanced since the 01:32 patrol; universe, tradability, gaps, coverage, worst returns and hard limits are unchanged.

**Sources:** `/home/stocks/state/business-market.json` (date 2026-11-26, generatedAt 1795629729839, gaps: []) and `/home/stocks/state/business-snapshot.json` (generatedAt 1795629729857). Read-only: no state written, no order placed.

## Coverage / tradability (unchanged)

- 29 instruments; 26 tradable; `gaps` = `[]`.
- No bid/ask, depth or volume field exists in the market file, so no quote spread can be measured; session completeness, feed age and tradability flags are the available proxies. All 16 equity/ETF/index instruments carry 10 missing sessions and all five FX pairs 6 — a shared calendar gap, not symbol-specific illiquidity. Feed age is 2 days for every series with data (1 day for FX).

## Untradable (3) — unchanged exclusions

| Symbol | Reason | Bars | Missing |
|---|---|---:|---:|
| NVDA | move 31.5% on 2026-11-23 beyond stocks limit (maxMovePct 0.3148 > 0.3) | 302 | 10 |
| CL | 30.7% of expected sessions missing | 115 | 51 |
| GC | no cached series | 0 | — |

CL remains at 115 bars / 51 missing (30.7%), still above the integrity threshold; no instrument was reclaimed or added.

## Worst market returns (per-instrument, not book P&L)

- Worst 1d: **NVDA −5.86%** (ret1d −0.0585883).
- Worst 20d: **ETHUSDT −30.71%** (ret20d −0.3070597).

These are per-instrument market price returns, not the book's P&L or account daily change.

## Book context (not derived from market returns)

- 2 open positions: AAPL (equities buy, unrealised −201.20 IDR) and GLD (etfs sell, unrealised +4,255.09 IDR). Both tradable, 10 missing sessions, 2-day feed age.
- NAV 933,396.19 IDR; cash 933,411.28; gross 281,307.46 (30.1% of NAV); leverage 0.301; drawdown 6.66%.
- 28 orders, all filled; 28 matching fills; 0 unsettled. killSwitch false.

## Hard limits — unchanged

maxPositionPct 0.2 · maxGrossExposurePct 1 · maxLeverage 2 · maxDrawdownPct 0.25 · maxDailyLossPct 0.05 · maxOpenPositions 6 · maxDailyTrades 20 · minNotionalIdr 5000 · maxOrderNotionalPct 0.2 · killSwitchFile risk-kill-switch.

## Token optimisation summary

No new optimisation opportunities, provider changes or summarisation improvements. The tradable universe stays at 26 instruments with 3 excluded for data integrity (NVDA move, CL missing sessions, GC no cached series). Next patrol re-assesses if CL's missing-session count improves or GC receives a cached series.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
