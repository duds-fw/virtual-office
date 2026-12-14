# Standing Positions Report — 2026-12-14 10:24

Execution Trader patrol (task_66uuer). Source: `/home/stocks/state/business-snapshot.json` (date 2026-12-14). Account NAV 908,844.51 IDR, drawdown 9.12%, leverage 0.76, realised P&L −83,470.68 IDR, fees 11,643.90 IDR. 5 open positions, gross exposure 684,050.38 IDR. 0 trades today; all strategy decisions this run were "skipped" (already at target / no entry signal). Nothing has changed since the last patrol — no new entries or exits.

## Open positions (total unrealised +3,959.09 IDR)

| Symbol | Side | Units | Avg price (IDR) | Mark (IDR) | Value (IDR) | Unrealised P&L (IDR) | Backing strategy (status) | Close trigger |
|---|---|---|---|---|---|---|---|---|
| GLD | sell (short) | 0.021998 | 6,468,857.44 | 6,267,468.89 | 137,873.08 | +4,430.19 | GLD-momentum-lookback30-threshold0 (promoted) | Momentum crossover flips (target weight changes sign) |
| IWM | buy (long) | 0.028162 | 4,855,237.66 | 4,841,430.75 | 136,345.20 | −388.83 | IWM-mean_reversion-entry1-5-period10 (promoted) | z-score mean-reverts through 1.5σ entry → target weight 0 |
| MXNUSD | sell (short) | 148.0506 | 923.27 | 923.72 | 136,758.05 | −66.93 | MXNUSD-momentum-lookback30-threshold0 (promoted) | Momentum crossover flips (target weight changes sign) |
| CAT | sell (short) | 0.014025 | 9,746,136.40 | 9,747,230.00 | 136,706.46 | −15.34 | CAT-momentum-lookback40-threshold0 (promoted) | Momentum crossover flips (target weight changes sign) |
| EEM | buy (long) | 0.129405 | 1,053,804.30 | 1,053,804.30 | 136,367.59 | 0.00 | EEM-mean_reversion-entry1-period10 (promoted) | z-score mean-reverts through 1σ entry → target weight 0 |

## Close decision

Hold all five. GLD is the only position carrying meaningful unrealised profit (+4,430.19 IDR) and its backing strategy remains promoted, so closing now would forfeit the trend for a small gain. The remaining four carry small unrealised losses (−471.10 IDR combined) well inside normal noise; three are momentum shorts held to crossover reversal and EEM/IWM are mean-reversion longs held to their z-score exits. No stop-loss, drawdown (9.12% vs 25% limit) or leverage (0.76 vs 2.0 limit) breach warrants a manual close.

## Orphan positions

None. All five open positions trace to a currently promoted backing strategy via their filled orders; no position is backed by a demoted or null strategy. Historical orphan exits (XMRUSD, XOM, NVDA, and earlier GLD/IWM/AAPL instances) were already closed and do not appear in the open book.
