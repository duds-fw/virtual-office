# Standing Positions Patrol — 2026-12-10 (15:49)

Source: `state/business-snapshot.json` only (date 2026-12-10, generatedAt 1796888919167). Observation only — no order placed, nothing promoted.

## Account (from file)
- NAV 905,990.95 IDR | cash 1,042,013.52 | gross 136,022.57 | net -136,022.57
- Leverage 0.1501 | tradesToday 3 | killSwitch false
- Open positions 1 | orders 30 (all `filled`) | fills 30
- Newest fill timestamp: not recorded (null)

## Open positions (1 of 1)
| Symbol | Market | Side | Units | Avg price IDR | Price IDR | Value IDR | % NAV | Unrealised IDR |
|---|---|---|---:|---:|---:|---:|---:|---:|
| GLD | etfs | sell | 0.02098774909824573 | 6,481,046.25 | 6,481,046.25 | 136,022.57 | 15.01% | 0.00 |

## Desk decisions (from file)
- GLD-momentum-lookback30-threshold0 / GLD: skipped — "already at target"
- IWM-mean_reversion-entry1-5-period10 / IWM: skipped — "no entry signal"
- AAPL-trend-fast10-slow20 / AAPL: skipped — "no entry signal"
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD: skipped — "no entry signal"

## Patrol result
Nothing changed: no close or trim. GLD is 15.01% of NAV vs the 20% per-instrument max; 1 open position vs the 6 max; gross 15.01% of NAV vs 100% max; leverage 0.1501 vs 2x max; tradesToday 3 vs 20 max; drawdown 9.40% vs 25% max (from risk/account). All within recorded limits. Observation only / NOT a trade instruction; no limit treated as looser than recorded.
