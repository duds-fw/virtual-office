# Standing Portfolio Patrol — 2026-11-10-0545 (local)

Timestamp from `state/business-snapshot.json` → `generatedAt` 1794264337511 = 2026-11-10 05:45:37 Asia/Jakarta (UTC+7), so HHMM = 0545.

## Capital and risk

| Metric | Value | Limit | Headroom |
|---|---|---|---|
| NAV | 941,803.97 IDR | — | — |
| Cash | 662,156.05 IDR (70.31% of NAV) | — | — |
| Gross exposure | 566,951.52 IDR = 60.20% of NAV | 100% of NAV | 39.80 pp |
| Net exposure | 279,647.92 IDR = 29.69% of NAV | — | — |
| Leverage | 0.60x | 2.00x | 1.40x |
| Drawdown from peak | 5.82% | 25% | 19.18 pp |
| Realised P&L | −23,689.54 IDR | — | — |
| Fees paid | 3,558.52 IDR | — | — |
| Open positions | 4 | 6 | 2 |
| Trades today | 1 | 20 | 19 |

Largest single position: NVDA at 15.34% of NAV against the 20% one-instrument limit — **4.66 pp of headroom (≈43,917 IDR)**, the nearest limit to binding. The one-order limit (20% of NAV) is next at 5.00 pp (the last order, AAPL, measured 15% of NAV). Daily-loss limit (5%): the snapshot carries no daily-change field, and the last recorded risk measurement (AAPL order, `dailyChangePct` 0) shows no day loss accumulating. Kill switch is off.

## Positions

| Symbol | Family | Side | Value (IDR) | % of NAV | Unrealised P&L (IDR) |
|---|---|---|---|---|---|
| XOM | stocks (equities) | buy | 137,543.38 | 14.60% | −17,840.14 |
| NVDA | stocks (equities) | buy | 144,443.35 | 15.34% | −13,326.41 |
| GLD | etf | sell | 143,651.80 | 15.25% | +218.57 |
| AAPL | stocks (equities) | buy | 141,312.99 | 15.00% | 0.00 |

Family from `state/business-market.json` `assetClass`. All four held instruments are `tradable: true` with empty `reasons` (290 bars, age 4 days), so no position rests on a series the office would refuse to trade. Only CL and GC are untradable, and neither is held.

## Strategy posture

Promoted (3): `IWM-mean_reversion-entry1-5-period10` (IWM, mean_reversion), `JPM-mean_reversion-entry1-5-period10` (JPM, mean_reversion), `AAPL-trend-fast10-slow20` (AAPL, trend).

Research (8): XLE-trend-fast10-slow20, XLE-trend-fast10-slow30, XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-period30.

Demotions recorded on the strategy records (desk-remeasurement, epoch 1794261521858–1873, today): the seven above except IWM/JPM/AAPL — including `NVDA-mean_reversion-entry1-period20` (sharpe 0.57 vs floor 1; OOS −0.63) and `GLD-momentum-lookback30-threshold0` (OOS sharpe 0.31 vs floor 0.5). The top-level `promotions` and `demotions` arrays are empty; promotions are recorded as `promotedAt` on `IWM` (1793936736543), `JPM` (1794261845410) and `AAPL` (1794261845411).

## One risk

**60% of gross sits on strategies the desk demoted today.** XOM, NVDA and GLD are held at 425,638.53 IDR = **45.19% of NAV** (gross is 60.20%), and none of them has a promoted strategy any more: XOM's two trend candidates failed OOS (sharpe −0.11 and 0.46), NVDA's mean reversion measured sharpe 0.57 with OOS −0.63, GLD's momentum OOS 0.31. Only AAPL is sanctioned. The book is carrying exposure the promotion process no longer stands behind.

## One opportunity

**70.31% of NAV is idle in cash while two freshly promoted strategies were skipped for sizing, not merit.** The desk logged `JPM-mean_reversion-entry1-5-period10` (OOS sharpe 1.63, drawdown 5.2%) and `IWM-mean_reversion-entry1-5-period10` (OOS sharpe 1.24, drawdown 4.4%) as "skipped — below the notional floor" (5,000 IDR = 0.53% of NAV). Both are the lowest-drawdown strategies on the board and neither holds a position.

## One action for the desk

Sell the NVDA long, 144,443.35 IDR = **15.34% of NAV**, reduce-only, reason `NVDA-mean_reversion-entry1-period20: target weight changed sign` — its strategy is demoted and NVDA's own series shows ret20d −18.60%, ret5d −8.80%. It is executable under the risk engine: reduce-only, 4 open positions (limit 6), 1 trade today (limit 20), and gross falls to 422,508.17 IDR = 44.86% of NAV.

Action: unwind the NVDA long (144,443.35 IDR, 15.34% of NAV) because its only strategy was demoted today, and stop skipping JPM and IWM on the notional floor while 70.31% of NAV sits in cash.
