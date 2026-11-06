# Standing Compliance Report — 2026-11-06 17:15

Source snapshot: `/home/stocks/state/business-snapshot.json`
Generated from: snapshot generatedAt 1793956494756 (date 2026-11-06)

## Account state
| Metric | Value |
|---|---|
| NAV | 935,051.25 IDR |
| Cash | 523,032.56 IDR |
| Gross exposure | 701,116.89 IDR (74.98% of NAV) |
| Net | 412,018.69 IDR |
| Leverage | 0.75x |
| Realized PnL | -6,731.66 IDR |
| Fees paid | 2,713.33 IDR |
| Drawdown | 6.49% |
| Open positions | 5 |

## Positions vs limits
| Symbol | Side | Value (IDR) | % of NAV | Limit (20%) |
|---|---|---|---|---|
| XLE | buy | 139,127.61 | 14.88% | OK |
| XOM | buy | 136,835.96 | 14.63% | OK |
| NVDA | buy | 140,302.11 | 15.00% | OK |
| GLD | sell | 144,549.10 | 15.46% | OK |
| IWM | buy | 140,302.11 | 15.00% | OK |

## Limit checks
| Limit | Value | Actual | Status |
|---|---|---|---|
| maxPositionPct | 20% | 15.46% (max, GLD) | OK |
| maxGrossExposurePct | 100% | 74.98% | OK |
| maxLeverage | 2.0x | 0.75x | OK |
| maxDrawdownPct | 25% | 6.49% | OK |
| maxDailyLossPct | 5% | 0.72% realized loss | OK |
| maxOpenPositions | 6 | 5 | OK |
| maxDailyTrades | 20 | 2 | OK |
| minNotionalIdr | 5,000 | smallest filled 5,383.52 | OK |
| maxOrderNotionalPct | 20% | 15.00% | OK |
| killSwitch | false | false | OK |

## Result
No hard limit breach. All measured account, position, and order metrics remain within configured risk limits. Kill switch is off; 5 open positions across 5 symbols; daily trade count 2 of 20. No action required.
