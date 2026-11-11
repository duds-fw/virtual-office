# Position & Portfolio Review — 2026-11-11

- Task: `task_9w3wid` · Phase: Monitoring · Snapshot: `/home/stocks/state/business-snapshot.json`

**Book:** NAV 934,848 IDR · gross exposure 564,787 IDR (60.4% leverage) · realized P&L -23,690 IDR · drawdown 6.5% · 4 open positions · 0 trades today · kill switch off.

## Open positions

- **AAPL** (long equities): unrealised **+3,130 (+2.2%)**. Backed by promoted strategy **AAPL-trend-fast10-slow20** (target weight 1.00). Close if the fast/slow crossover reverses or momentum decays.
- **XOM** (long equities): unrealised **-19,072 (-14.0%)**. Held under demoted **XOM-trend-fast10-slow30**. Close on trend/thesis invalidation.
- **NVDA** (long equities): unrealised **-19,785 (-14.3%)**. Held under demoted **NVDA-mean_reversion-entry1-period20**. Close if the mean-reversion signal fails.
- **GLD** (etf short): unrealised **-2,177 (-1.5%)**. Held under demoted **GLD-momentum-lookback30-threshold0**. Close if the momentum sign flips.

## Finding

Three of four open positions (XOM, NVDA, GLD) sit behind **demoted** strategies — no promoted strategy backs them. The risk engine refuses un-promoted strategies, so they should not exist open; demotion should have triggered closure.
