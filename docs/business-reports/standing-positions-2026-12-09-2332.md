# Standing Positions — 2026-12-09 23:32 (patrol)

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1796830338632).

## Open positions (2)
| Symbol | Market | Side | Units | Avg price (IDR) | Mark (IDR) | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---|---|---|---|---|---|
| GLD | etfs | sell (short) | 0.021799 | 6,385,572 | 6,340,135 | 138,210 | +990.51 |
| AAPL | equities | buy (long) | 0.020979 | 6,513,812 | 6,513,812 | 136,653 | 0.00 |

Account: NAV 910,745.92 IDR, cash 912,303.23, gross 274,863.08, net -1,557.31, leverage 0.303, drawdown 8.93%, realised PnL -80,532.42, fees 9,712.17.

## Orphans
Five orphan exits executed in window (strategy not promoted at time of exit), all filled:
- XMRUSD sell (ord_mxbb9tmy001) — XMRUSD-mean_reversion-entry2-period30
- IWM sell (ord_mwq1q9c9009) — IWM-mean_reversion-entry1-5-period10
- XOM sell (ord_mwk6t684001) — XOM-trend-fast30-slow40
- GLD buy (ord_mwe95qfj003) — GLD-momentum-lookback30-threshold0
- NVDA sell (ord_mwe95qen001) — NVDA-mean_reversion-entry1-period20

No orphan open positions remain; current GLD/AAPL positions are backed by promoted strategies (GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20).

## Breaches
- Risk limits: none. Drawdown 8.93% vs 25% ceiling; leverage 0.30 vs 2.0 cap; 2/6 open positions; 1 trade today vs 20 cap; kill switch false; refusals 0.
- Strategy demotions in window: 2 — XMRUSD-mean_reversion-entry2-period30 (desk-remeasurement, IS sharpe 0.93 < 1), GLD-momentum-lookback30-threshold0-02 (QA, OOS sharpe 0.36 < 0.5).
- Research-only failures (not traded): XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-period30, JPM-mean_reversion-entry1-5-period10, CL-mean_reversion-entry1-period10, NVDA-mean_reversion-entry1-period20, XOM-trend-fast30-slow40, AUDUSD-momentum, AMZN-mean_reversion-entry1-period20, COMP-mean_reversion-entry2-period20, CL-mean_reversion-entry1-period5 (validation fail); GLD-momentum-lookback30-threshold0-02 refused (OOS sharpe 0.41).

## Verdict
Execution book clean: 2 open positions, no outstanding orphans, no risk-limit breaches; demotion overhang only on XMRUSD and GLD-02 candidates.