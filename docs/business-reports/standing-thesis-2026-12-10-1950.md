# Standing Thesis Refresh — 2026-12-10 19:50

## Strongest candidate now
Strongest candidate (risk-adjusted, by Sharpe) is **IWM-mean_reversion-entry1-5-period10** (etfs, IWM, mean_reversion, period=10 entry=1.5; 312 bars 2025-09-15→2026-12-09). Metrics: Sharpe 1.5002, Sortino 2.1164, total return 20.28%, max drawdown 4.37%, trades 70, hit rate 57.14%. It leads the 40-candidate menu (next: CL-mean_reversion-entry1-period10 Sharpe 1.3001; GLD-momentum-lookback30-threshold0 Sharpe 1.1668 but higher DD 13.87%). This is already a promoted strategy; thesis remains intact on measured risk-adjusted edge.

## Fact that would change the call
Fact that would change the call: a fresh out-of-sample / forward validation showing IWM mean-reversion Sharpe falling below 1.0 or max drawdown exceeding the 25% book limit envelope (or a regime shift where IWM drawdown/flat-run breaks the entry-1.5/period-10 assumption), at which point GLD-momentum (higher return 41.68%, Sharpe 1.17) or a newly measured candidate would supersede it.

Evidence: /home/stocks/state/business-candidates.json (date 2026-12-10, menuSize 40, evaluated 40)
