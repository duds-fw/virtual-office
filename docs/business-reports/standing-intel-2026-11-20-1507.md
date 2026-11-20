# Standing Intelligence Refresh — 2026-11-20 15:07

Source of truth (sole authority): `state/business-snapshot.json`, `state/business-market.json`.
- snapshot `generatedAt`: `1795158430918` (≈2026-11-20 15:07:10 local)
- market `generatedAt`: `1795158430886` (≈2026-11-20 15:07:10 local)

## Verdict
No material change vs the 14:57 baseline. Account, positions, orders/fills, risk state and hard limits are all identical. **Only the timestamp advanced** (~14:57 → 15:07); every measured figure matches the baseline.

## 1. Account / positions delta (vs 14:57 baseline)
| Metric | Source | Baseline | Δ |
|---|---|---|---|
| NAV | 931748.83 | 931748.83 | 0 |
| Cash | 792789.66 | 792789.66 | 0 |
| Gross | 418651.63 | 418651.63 | 0 |
| Leverage | 0.4493 | 0.4493 | 0 |
| Drawdown | 6.83% | 6.83% | 0 |
| Fees paid | 6637.67 | 6637.67 | 0 |
| tradesToday | 2 | 2 | 0 |
| Kill switch | off (`false`) | off | 0 |
| Orders / fills | 26 / 26 | 26 / 26 | 0 |

Positions: 3 open — AAPL (buy, equities), GLD (sell, etfs), IWM (buy, etfs) — identical to baseline in symbol, side, units, price and value.

## 2. Worst returns (source, exact)
- Worst 1d: **AMZN** `ret1d = -0.038731605288713` (−3.8732%).
- Worst 20d: **NVDA** `ret20d = -0.31209650817586365` (−31.2097%).

## 3. Instruments / tradable / gaps
- Instruments: **28**. Tradable: **26**. Non-tradable: **2** — CL ("30.4% of expected sessions missing"; 49 missing sessions, 112 bars) and GC ("no cached series"; 0 bars).
- `gaps`: `[]` — none recorded.

## 4. Material change vs baseline
None. Only the timestamp advanced. Hard limits **UNCHANGED**: maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2, maxDrawdownPct 0.25, maxDailyLossPct 0.05, maxOpenPositions 6, maxDailyTrades 20, minNotionalIdr 5000, maxOrderNotionalPct 0.2. No limit was loosened.
