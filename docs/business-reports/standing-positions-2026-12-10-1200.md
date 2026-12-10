# Standing Execution-Book Patrol

- Date: 2026-12-10 12:00
- Task: task_dwm79s (Standing execution-book patrol)
- Owner role: trader_execution

## Verdict
CLEAR (no position requires forced close)

## Open positions
| Symbol | Market | Side | Qty | Avg/Mark (IDR) | Notional (IDR) | Unrealised PnL |
|---|---|---:|---:|---:|---:|---:|
| GLD | etfs | sell (short) | 0.02098775 | 6,481,046.25 | 136,022.57 | 0 |

## What I would close
- Nothing. The single GLD short is within all hard limits (15.0% NAV gross, drawdown 9.4%/25%, 1/6 positions, kill switch off). No limit is binding and no data-integrity issue affects GLD.

## Recent fills (context)
- XOM sell filled (trend-fast15-slow20, target weight changed sign)
- AAPL buy filled (trend-fast10-slow20, target weight 1.00)
- IWM sell/buy filled (mean_reversion-entry1-5-period10, target weight changed sign then 1.00)
- XLE sell filled (trend-fast10-slow20, target weight changed sign)

Source: `/home/stocks/state/business-snapshot.json`.
