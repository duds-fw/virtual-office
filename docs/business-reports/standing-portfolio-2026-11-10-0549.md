# Standing portfolio — 2026-11-10 05:49

Simulated office only. No live trading, no real capital, no broker execution.

## 1. Capital

| Item | Value (IDR) |
|---|---|
| Starting capital | 1,000,000.00 |
| NAV | 942,086.59 |
| Cash | 803,751.66 |
| Gross exposure | 425,638.53 |
| Net exposure | 138,334.93 |
| Leverage (gross/NAV) | 0.4518 |
| Realised P&L | -23,689.54 |
| Fees paid | 3,275.90 |
| Drawdown | 5.79% |
| Open positions | 3 |

Risk state: kill switch off, trades today 0. Limits: max position 20% of NAV, max gross 100%, max leverage 2, max drawdown 25%, max daily loss 5%, max open positions 6, max daily trades 20, min notional 5,000, max order notional 20%.

## 2. Exposure

| Position | Side | Value (IDR) | % of NAV | Unrealised P&L | Strategies standing behind it |
|---|---|---|---|---|---|
| XOM | buy | 137,543.38 | 14.60% | -17,840.14 | XOM-trend-fast10-slow30, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40 (3 promoted) |
| NVDA | buy | 144,443.35 | 15.33% | -13,326.41 | NVDA-mean_reversion-entry1-period20 (1 promoted) |
| GLD | sell | 143,651.80 | -15.25% | +218.57 | GLD-momentum-lookback30-threshold0 (1 promoted) |

Total unrealised P&L across the three positions: -30,947.98 IDR.

Concentration: three open positions, each 14.6-15.3% of NAV, gross 45.2% of NAV, 85% of NAV sitting in cash. Every position sits just under the 20% single-position cap, so the book has almost no diversification left to add without breaching a limit.

Promoted strategies per symbol: XOM 3, XLE 1, NVDA 1, GLD 1, JPM 1, IWM 1 — 8 promoted in total. Two further strategies sit in `research`: XLE-trend-fast10-slow30 and JPM-mean_reversion-entry1-5-period10.

Desk decisions this cycle: all eight promoted strategies were skipped — XLE, JPM and IWM "below the notional floor", the rest "already at target". No orders were placed; `promotions` is empty.

## 3. Risk — one energy factor carried by four promoted strategies

XOM is driven by three promoted trend variants (10/30, 15/20, 10/40) and XLE-trend-fast10-slow20 is a fourth promoted strategy on the same energy/oil factor. If the three XOM variants align long, the risk engine's 20% single-position cap clips a combined 45%-of-NAV signal to 20% — nearly double the 14.60% XOM position held today — while XLE can add a fifth leg to the same factor in the same regime. One adverse energy move then hits several legs at once while 85% of NAV sits idle in cash and cannot cushion it.

Recorded anomalies, not hidden:
- Four promoted strategies carry notes stating they fail the promotion criteria as measured in the snapshot: XOM-trend-fast10-slow30 (OOS Sharpe -0.11), XLE-trend-fast10-slow20 (-0.08), XOM-trend-fast15-slow20 (0.46, and its validation note says OOS Sharpe 0.6079 "may be regime-dependent"), XOM-trend-fast10-slow40 (0.07, 23 trades below the 30 floor). Each is nonetheless marked `status: promoted` with a `pass` validation.
- Holdings' market data is 4 days old (last bar 2026-11-06 for all equity/ETF instruments); crypto bars are 1 day old. CL and GC are `tradable: false` (futures feed needs `ALPHAVANTAGE_API_KEY`).

## 4. Opportunity — AAPL-trend-fast10-slow20

Strongest passing candidate in `business-candidates.json` that is not promoted: `AAPL-trend-fast10-slow20`, `passes: true` on all five checks (Sharpe 1.0498, OOS Sharpe 1.3073, 40 trades, 12 OOS trades, max drawdown 12.37%). The measured fact that makes it worth taking is its turnover of 14.20% — the lowest of any passing candidate in the file, against 87.18% for the other passing non-promoted rule, `JPM-mean_reversion-entry1-5-period10` (OOS Sharpe 1.6322), and 108.03% for the promoted IWM rule. AAPL carries no promoted strategy today, so it would add a rule with no overlap with the energy cluster. Caveat: it is a technology equity, so it correlates with the existing NVDA position.

## 5. Action — recommendation to the desk

Re-check `XOM-trend-fast10-slow30` and `XLE-trend-fast10-slow20`, and cap the XOM strategy set at one rule. Both are marked promoted while their own recorded notes say OOS Sharpe is below the 0.5 floor (-0.11 and -0.08), and XOM already carries three promoted trend variants that can point the same way at once into a 20% cap. The desk should re-run out-of-sample validation on the two strategies before the next cycle and reduce the XOM strategy set to a single rule (the strongest of the three by recorded Sharpe, XOM-trend-fast15-slow20, though its own note says OOS Sharpe 0.46). Separately, promote `AAPL-trend-fast10-slow20` — it passes all five criteria with the lowest turnover of any passing candidate and adds a symbol with no promoted strategy behind it. No orders are placed by this office; the risk engine executes.
