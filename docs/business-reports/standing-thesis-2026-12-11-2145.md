# Standing Thesis Refresh — 2026-12-11 21:45

Scope: standing thesis refresh between scheduled intakes. Simulated only. No live trading.

Sources (selective read): `/home/stocks/state/business-candidates.json` (40 candidates), `/home/stocks/state/strategies.json` (22 strategies, 5 promoted).

## Strongest candidate now (and what would change the call)
The strongest risk-adjusted candidate that clears the office promotion criteria (sharpe >= 1, max drawdown <= 25%, trades >= 30, held-out trades >= 10, held-out sharpe >= 0.5) remains **IWM-mean_reversion-entry1-5-period10** (IWM, sharpe 1.482, held-out sharpe 0.689, max DD 4.37%, 70 trades / 21 held-out). It is already promoted and live on IWM, so it confirms the current book rather than displacing it. The call changes if (a) a live rule's held-out sharpe falls below 0.5 or held-out trades drop below 10 at revalidation, (b) XMRUSD-mean_reversion-entry2-period30 drawdown breaches the 25% ceiling (currently 23.58%, 1.42 pts headroom), or (c) a repaired CL series makes CL-mean_reversion-entry1-period10 actionable (sharpe 1.295, held-out sharpe 3.844, DD 9.2% but only 7 held-out trades; currently untradable due to 30.8% missing sessions).

## Candidates clearing criteria (5 of 40) — all already promoted
| Candidate | Symbol | Sharpe | Held-out Sharpe | Max DD | Trades | Held-out | Status |
|---|---|---:|---:|---:|---:|---:|---|
| IWM-mean_reversion-entry1-5-period10 | IWM | 1.482 | 0.689 | 4.37% | 70 | 21 | promoted (live) |
| GLD-momentum-lookback30-threshold0 | GLD | 1.275 | 1.011 | 13.87% | 102 | 31 | promoted (live) |
| GLD-momentum-lookback30-threshold0-02 | GLD | 1.236 | 0.758 | 13.87% | 98 | 29 | promoted (live) |
| XMRUSD-mean_reversion-entry2-period30 | XMRUSD | 1.088 | 1.179 | 23.58% | 84 | 31 | promoted (live) |
| AAPL-trend-fast10-slow20 | AAPL | 1.035 | 1.289 | 12.37% | 43 | 14 | promoted (live) |

No research candidate displaces a live rule today. Note (carried): two promoted GLD rules point at the same instrument; exposure is contained (GLD at 15% NAV, "already at target" skip) and the 20% per-instrument limit is the backstop, but the duplicate promotion path remains a registry hygiene item.
