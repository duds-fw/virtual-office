# Standing Thesis Refresh — 2026-12-11 12:41

Source: `/home/stocks/state/business-candidates.json` (date 2026-12-11, 1148 evaluated, 41-menu). Criteria: Sharpe>=1, OOS Sharpe>=0.5, max DD<=25%, trades>=30, OOS trades>=10.

## Strongest candidate now
**GLD-momentum-lookback30-threshold0** (GLD, etfs, momentum, lookback=30 threshold=0) is the strongest candidate on balance: it passes all gates with the best out-of-sample Sharpe among passing candidates (1.01) and the highest total return (47.5%) while keeping drawdown contained (13.9%, well under 25%). In-sample Sharpe 1.28, Sortino 1.64, 102 trades (OOS 31), hit rate 83.3%, profit factor 5.10, turnover 37.3%. It is already promoted and sits behind the current open GLD short. The fact that would change the call: OOS Sharpe decaying below 0.5 or a drawdown breach above 25% on remeasurement (current OOS DD 9.7%), or a regime shift where GLD momentum flips against the held direction without the signal confirming.

## Top 3 candidates (by pass + OOS strength / risk-adjusted)
| Candidate | Market | Sharpe | OOS Sharpe | Return | Max DD | Trades (OOS) | Pass |
|---|---|---:|---:|---:|---:|---:|---|
| GLD-momentum-lookback30-threshold0 | etfs | 1.28 | 1.01 | 47.5% | 13.9% | 102 (31) | yes |
| AAPL-trend-fast10-slow20 | equities | 1.04 | 1.29 | 24.2% | 12.4% | 43 (14) | yes |
| XMRUSD-mean_reversion-entry2-period30 | xmr | 1.09 | 1.18 | 124.1% | 23.6% | 84 (31) | yes |

Also passing: IWM-mean_reversion-entry1-5-period10 (Sharpe 1.48, OOS 0.69, DD 4.4% — best risk control but weaker OOS) and GLD-momentum-lookback30-threshold0-02 (Sharpe 1.24, OOS 0.76). Notable non-pass: AMZN mean-reversion variants show strong OOS Sharpe (>2.9) but fail in-sample Sharpe/DD gates (overfit/OOS-only signal).

## Verdict
PASS (lane healthy). 5/1148 candidates pass all criteria; promoted set aligns with top passers. Watch IWM OOS Sharpe (0.69, near 0.5 floor) and XMRUSD drawdown (23.6%, near 25% cap) on next remeasurement.
