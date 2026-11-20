# Standing Intelligence Refresh — 2026-11-20 15:47

**Verdict: no material change vs the 15:37 baseline. Only the timestamp advanced.**

Sources: `/home/stocks/state/business-snapshot.json` (`generatedAt` `1795160830900`) and `/home/stocks/state/business-market.json` (`generatedAt` `1795160830870`); both `date` 2026-11-20. Local time ≈ 15:47 (UTC+8), ~10 min after the baseline.

## 1. Account / positions delta
| Metric | 15:37 baseline | Current (source) | Δ |
|---|---|---|---|
| NAV | 931,748.83 | 931,748.83 | 0 |
| Cash | 792,789.66 | 792,789.66 | 0 |
| Gross | 418,651.63 | 418,651.63 | 0 |
| Leverage | 0.4493 | 0.4493 | 0 |
| Drawdown | 6.83% | 6.83% | 0 |
| Fees paid | 6,637.67 | 6,637.67 | 0 |
| tradesToday | 2 | 2 | 0 |
| Kill switch | off | off (false) | 0 |
| Positions | 3 | 3 | 0 |
| Orders / fills | 26 / 26 | 26 / 26 | 0 |

Positions identical: AAPL (buy), GLD (sell), IWM (buy). Unrealised P&L is per-position `unrealisedPnlIdr`: AAPL −1,888.22; GLD 0; IWM 0. The account has no `dailyChangePct` field; no per-order figure is presented as book P&L.

## 2. Worst returns (per-instrument market returns, not book P&L)
- Worst 1d: **AMZN** `ret1d` −0.038731605288713 = **−3.87%**.
- Worst 20d: **NVDA** `ret20d` −0.31209650817586365 = **−31.21%**.

Both match the baseline exactly.

## 3. Instruments
28 instruments; 26 tradable; `gaps` empty. CL untradable — 112 bars, 49 missing sessions, reason "30.4% of expected sessions missing". GC untradable — 0 bars, reason "no cached series". Identical to baseline.

## 4. Largest order
Max order `ord_mw0eheuq001` (GLD buy) `notionalIdr` 152,374.02 / NAV 931,748.83 = **16.35%**, below the 20% cap.

## Hard limits (UNCHANGED — none relaxed)
maxPositionPct 0.2 (20%); maxGrossExposurePct 1 (100%); maxLeverage 2; maxDrawdownPct 0.25 (25%); maxDailyLossPct 0.05 (5%); maxOpenPositions 6; maxDailyTrades 20; minNotionalIdr 5,000; maxOrderNotionalPct 0.2 (20%).

## Verdict
Every figure traces to source and matches the 15:37 baseline. Only the `generatedAt` timestamp advanced; nothing material changed.
