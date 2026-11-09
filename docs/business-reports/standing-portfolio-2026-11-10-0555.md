# Standing Portfolio Report — 2026-11-10 05:55 WIB

Simulated paper book only: no live trading, no real capital, no real-money orders. Every number below is read from `/home/stocks/state/business-snapshot.json` (account, positions, risk, desk decision log) and `/home/stocks/state/business-market.json` (per-instrument verdicts, freshness, asset class); limits and costs come from `/home/stocks/virtual-office/business-config.js` and `/home/stocks/virtual-office/risk-engine.js`. Timestamp derived from the snapshot's own `generatedAt` (1794264937330 ms = 2026-11-09 22:55:37 UTC = 2026-11-10 05:55:37 Asia/Jakarta).

## Capital and risk

| Metric | Value | Limit (business-config.js) | Headroom |
|---|---|---|---|
| NAV | 941,803.97 IDR | — (reference) | — |
| Cash | 662,156.05 IDR (70.31% of NAV) | no configured cash limit | — |
| Gross exposure | 566,951.52 IDR (60.20% of NAV) | maxGrossExposurePct 100% | 39.80 pp (393,852 IDR) |
| Net exposure | 279,647.92 IDR (29.69% of NAV) | no configured net limit | — |
| Leverage | 0.602x | maxLeverage 2.0x | 1.398x |
| Drawdown from peak | 5.82% | maxDrawdownPct 25% | 19.18 pp |
| Realised P&L | −23,689.54 IDR (−2.52% of NAV) | none (P&L, not a limit) | — |
| Fees paid | 3,558.52 IDR | none (cost, not a limit) | — |
| Open positions | 4 | maxOpenPositions 6 | 2 positions |
| Trades today | 1 | maxDailyTrades 20 | 19 trades |
| Largest single position (NVDA) | 144,443.35 IDR (15.33% of NAV) | maxPositionPct 20% | 4.67 pp |
| Kill switch | not engaged | — | — |

## Positions

| Symbol | Asset class | Side | Value (IDR) | % of NAV | Unrealised P&L (IDR) |
|---|---|---|---|---|---|
| XOM | stocks (equities) | buy (long) | 137,543.38 | 14.60% | −17,840.14 |
| NVDA | stocks (equities) | buy (long) | 144,443.35 | 15.33% | −13,326.41 |
| GLD | etf (ETFs) | sell (short) | 143,651.80 | 15.25% | +218.57 |
| AAPL | stocks (equities) | buy (long) | 141,312.99 | 15.01% | 0.00 |

Tradability (business-market.json): all four held instruments — AAPL, NVDA, XOM (stocks, provider nasdaq) and GLD (etf, provider nasdaq) — are `tradable: true`, each with `ageDays: 4`, inside the 5-day staleness limit, and 290 bars (above the 80-bar minimum). No held instrument is untradable. The only untradable series in the universe are CL and GC (futures: stale/absent feed), and neither is held.

## Strategy posture

Promoted now (3):
- `IWM-mean_reversion-entry1-5-period10` — sharpe 1.67, held-out sharpe 1.24 over 22 held-out trades, drawdown 4.4%.
- `JPM-mean_reversion-entry1-5-period10` — promoted today; sharpe 1.01, held-out sharpe 1.63 over 14 held-out trades, drawdown 5.2%.
- `AAPL-trend-fast10-slow20` — promoted today; sharpe 1.05, held-out sharpe 1.31 over 12 held-out trades, drawdown 12.4%.

Demoted today by desk-remeasurement (7), each back to `research`: `XLE-trend-fast10-slow20` ("out-of-sample sharpe -0.08 is below 0.5"), `XOM-trend-fast10-slow30` ("out-of-sample sharpe -0.11 is below 0.5"), `GLD-momentum-lookback30-threshold0` ("out-of-sample sharpe 0.31 is below 0.5"), `NVDA-mean_reversion-entry1-period20` ("sharpe 0.57 is below 1; out-of-sample sharpe -0.63 is below 0.5"), `XOM-trend-fast15-slow20` ("out-of-sample sharpe 0.46 is below 0.5"), `XOM-trend-fast10-slow40` ("out-of-sample sharpe 0.07 is below 0.5; 23 trades is below 30"), `JPM-mean_reversion-entry1-period30` ("sharpe 0.89 is below 1"). `XLE-trend-fast10-slow30` remains in research (never promoted). No strategy was promoted or demoted in the `promotions`/`demotions` log this snapshot.

What the desk did or refused to do last run (snapshot `decisions`, quoted literally — all three entries are skips):
- `IWM-mean_reversion-entry1-5-period10` (IWM) — skipped: **"below the notional floor"**
- `JPM-mean_reversion-entry1-5-period10` (JPM) — skipped: **"below the notional floor"**
- `AAPL-trend-fast10-slow20` (AAPL) — skipped: **"already at target"**

"Below the notional floor" means the computed order notional was under the 5,000 IDR `minNotionalIdr`; "already at target" means the desk was within the floor of its target. The snapshot records no target weight for the two strategies skipped as below the floor, and no cause other than those quoted. The one target weight on record is on today's filled order: reason **"AAPL-trend-fast10-slow20: target weight 1.00"**, notional 141,312.99 IDR — AAPL now sits at 141,312.99 IDR, 15.01% of NAV, matching the desk's 15% target (`TRADING.positionPct`). That AAPL buy was the only trade of the day (trades today = 1).

## One risk

Almost a third of NAV is now held in longs whose strategy was demoted this morning, with real losses on the book and no live strategy to justify holding them. XOM (137,543.38 IDR, 14.60% of NAV, −17,840.14 unrealised) and NVDA (144,443.35 IDR, 15.33% of NAV, −13,326.41 unrealised) total 281,986.73 IDR = 29.94% of NAV under strategies demoted today (out-of-sample Sharpe −0.11 and −0.63), and the short GLD (143,651.80 IDR, 15.25% of NAV) rides on a demoted momentum rule as well. Combined unrealised loss on XOM+NVDA is −31,166.55 IDR (3.31% of NAV), and the desk's decision log shows the run ended with three skips and no order to reduce any of it. Risk-engine headroom is not the binding constraint — drawdown is 5.82% of a 25% limit and gross 60.20% of a 100% limit — so nothing forces this to be cleaned up unless the desk acts.

## One opportunity

`JPM-mean_reversion-entry1-5-period10` was promoted today on a held-out Sharpe of 1.63 over 14 held-out trades with 5.2% drawdown, and it is idle for one mechanical reason: its last computed order was "below the notional floor" (under 5,000 IDR). The desk has the capacity to act on it — cash is 662,156.05 IDR, 70.31% of NAV, and leverage is only 0.602x — while JPM itself is tradable (ageDays 4, 290 bars, max 1-session move 4.66% against a 30% corruption limit, 20-day return +0.45%). A clean JPM signal can therefore be sized at the full 15% of NAV (≈141,271 IDR) without touching gross, position, leverage, position-count or daily-trade limits.

## One action for the desk

**Sell (reduce-only) the full XOM position: 0.045813480147741524 units at 3,002,247 IDR, notional ≈ 137,543.38 IDR.** It is allowed under `risk-engine.js` because the order is reduce-only against an existing long, so the desk needs no promoted strategy to close it (only *opening* risk requires one, and every XOM strategy was demoted today). `reduces = true` exempts the order from `minNotionalIdr` (5,000), `maxOrderNotionalPct` (20% of NAV), `maxDrawdownPct`, `maxDailyLossPct` and `maxDailyTrades` (currently 1 of 20). The remaining checks pass: post-position XOM 0% of NAV (limit 20%), gross falls from 566,951.52 to 429,408.14 IDR = 45.59% of NAV (limit 100%), post-leverage 0.456x (limit 2.0x), open positions 4 → 3 (limit 6), and the kill switch is not engaged. This retires a demoted-strategy position and removes 17,840.14 IDR of unrealised loss from the risk set without adding new risk.
