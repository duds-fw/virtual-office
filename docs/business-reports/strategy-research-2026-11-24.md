# Strategy Research Report — 2026-11-24

**Passing candidates** (6 of 1148 evaluated; criteria: sharpe>=1, maxDrawdown<=0.25, minTrades>=30, minOOS>=10, OOS sharpe>=0.5):

| ID | Strategy | Sharpe | MaxDD | Trades | OOS | OOS Sharpe | Status |
|---|---|---|---|---|---|---|---|
| CL-mean_reversion-entry1-period10 | CL mean reversion, p=10, e=1 | 1.205 | 9.2% | 46 | 11 | 4.086 | promoted |
| GLD-momentum-lookback30-threshold0 | GLD 30-day momentum, thr=0 | 1.494 | 13.9% | 95 | 24 | 1.478 | promoted |
| XMRUSD-mean_reversion-entry2-period30 | XMRUSD mean reversion, p=30, e=2 | 1.074 | 23.6% | 81 | 29 | 1.437 | promoted |
| GLD-momentum-lookback30-threshold0-02 | GLD momentum, thr=0.02 | 1.458 | 13.9% | 91 | 22 | 1.247 | research |
| AAPL-trend-fast10-slow20 | AAPL 10/20 trend | 1.018 | 12.4% | 40 | 11 | 1.197 | promoted |
| XOM-trend-fast10-slow30 | XOM 10/30 trend | 1.159 | 22.7% | 35 | 16 | 0.702 | promoted |

**Status:** 5 promoted, 1 research (GLD-momentum-lookback30-threshold0-02 not yet in pipeline). All 6 meet every criterion.

**Recommendations:**
1. **Promote GLD-momentum-lookback30-threshold0-02 next.** Meets all criteria (sharpe 1.458, OOS sharpe 1.247, 91/22 trades, maxDD 13.9%). The 0.02 threshold variant merits validation to confirm robustness over the parent strategy.
2. **Reconcile CL-mean_reversion-entry1-period10 decision log.** Prior refusal for data integrity was superseded by the 2026-11-23 re-measurement; add a note confirming all five criteria pass on the current data.
3. **No urgent re-validation needed** for the other four promoted strategies; all have recent validation evidence (2026-11-21/23).
4. **Monitor XMRUSD-mean_reversion-entry2-period30 drawdown** at the 25% ceiling; if exceeded, remediate.
5. **Watch new candidates near thresholds** (e.g., XOM-trend OOS sharpe 0.702 is just above 0.5); re-check frequently.

**Sources:** business-candidates.json (2026-11-23), business-snapshot.json (2026-11-23). Total evaluated: 1148; passing: 6.