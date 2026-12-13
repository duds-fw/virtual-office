# Standing portfolio patrol — 2026-12-13 22:23 UTC

Sources: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json` (50 instruments, 0 gaps).

## Capital
- Simulated NAV: 908,844.51 IDR (start 1,000,000; drawdown 9.12%, limit 25%). Cash 1,047,469.32 IDR.
- Gross 684,050.38 IDR (75.3% of NAV) | Net -138,624.81 IDR | Leverage 0.758x | Kill switch off.
- Realised PnL: -83,470.68 IDR | Fees: 11,643.90 IDR.

## Exposure (5/6 slots)
| Symbol | Market | Side | Value (IDR) | uPnL (IDR) |
|---|---|---:|---:|---:|
| GLD | etfs | sell | 137,873 | +4,430 |
| IWM | etfs | buy | 136,345 | -389 |
| MXNUSD | fx | sell | 136,758 | -67 |
| CAT | equities | sell | 136,706 | -15 |
| EEM | etfs | buy | 136,368 | 0 |

## One risk
Net-short, fee-draining book (-83,471 IDR realised, 11,644 IDR fees) with 9.1% drawdown and no fresh entry signals from promoted strategies; continued churn risks creeping toward the 25% drawdown cap.

## One opportunity
17 research candidates remain unvalidated (0 validated) while 8 promoted rules are idle at target/no-signal — validating the top candidate can restore an evidence-backed edge.

## One action
Have quant/AI engineer validate the top research candidate from `business-candidates.json` and write a verdict under `docs/business-reports/exchange/verdicts/` so the desk can promote or retire on evidence.
