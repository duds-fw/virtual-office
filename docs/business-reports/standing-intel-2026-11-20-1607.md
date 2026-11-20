# Standing Intelligence Refresh — 2026-11-20 16:07

Baseline: 15:57 same-day snapshot. Sole sources: `/home/stocks/state/business-snapshot.json` (generatedAt `1795162030858` = 2026-11-20T08:07:10.858Z) and `/home/stocks/state/business-market.json` (generatedAt `1795162030846` = 2026-11-20T08:07:10.846Z).

## 1. Account / positions delta vs 15:57
| Metric | Source now | Baseline |
|---|---|---|
| NAV | 931748.83 | 931748.83 |
| Cash | 792789.66 | 792789.66 |
| Gross | 418651.63 | 418651.63 |
| Leverage | 0.4493 | 0.4493 |
| Drawdown | 6.83% | 6.83% |
| Fees paid | 6637.67 | 6637.67 |
| tradesToday | 2 | 2 |
| Kill switch | off (`false`) | off |
| Open positions | 3 | 3 |
| Orders / fills | 26 / 26 | 26 / 26 |

Positions identical (AAPL buy, GLD sell, IWM buy). Account has **no** `dailyChangePct` field; unrealised P&L is per-position `unrealisedPnlIdr` (AAPL -1888.22, GLD 0, IWM 0) — per-order `dailyChangePct` is not book P&L. Max order `ord_mw0eheuq001` notional 152374.02 ≈ 16.35% of current NAV (931748.83).

## 2. Worst returns (per-instrument market returns, not book P&L)
- Worst 1d: **AMZN −3.87%** (`ret1d` -0.038731605288713).
- Worst 20d: **NVDA −31.21%** (`ret20d` -0.31209650817586365).

## 3. Instruments
28 instruments, 26 tradable; `gaps` empty `[]`. Non-tradable: **CL** — "30.4% of expected sessions missing" (49 missing / 112 bars); **GC** — "no cached series" (0 bars).

## 4. Verdict
No material change vs 15:57. **Only the timestamp advanced** — account, positions, orders/fills, worst 1d/20d returns, instrument counts and gaps are byte-identical to baseline. Promoted strategies' `promotedAt` advance with each desk run (XOM, IWM, AAPL show newer values) — an expected refresh, not a data change.

**Hard limits UNCHANGED** (`risk.limits`): maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2, maxDrawdownPct 0.25, maxDailyLossPct 0.05, maxOpenPositions 6, maxDailyTrades 20, minNotionalIdr 5000, maxOrderNotionalPct 0.2. No limit loosened.
