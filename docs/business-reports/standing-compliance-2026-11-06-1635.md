# Standing Compliance Report — 2026-11-06 16:35

**Source snapshot:** `/home/stocks/state/business-snapshot.json` (date 2026-11-06, generatedAt 1793954094760)

**Verdict:** No hard limit breach — every measured value is within the configured risk limits. Kill switch is off.

## Account summary

| Metric | Value |
|---|---|
| Capital (reference) | 1,000,000 IDR |
| NAV | 935,051.25 IDR |
| Cash | 523,032.56 IDR (55.9% of NAV) |
| Gross exposure | 701,116.89 IDR |
| Net exposure | 412,018.69 IDR |
| Leverage | 0.75 |
| Realized PnL | -6,731.66 IDR (-0.72% of NAV) |
| Fees paid | 2,713.33 IDR |
| Drawdown | 6.49% |
| Open positions | 5 |

## Limit checks

| Limit | Configured | Measured | Status |
|---|---|---|---|
| maxPositionPct | 20% | max single position 15.46% (GLD) | PASS |
| maxGrossExposurePct | 100% | 74.98% | PASS |
| maxLeverage | 2.0x | 0.75x | PASS |
| maxDrawdownPct | 25% | 6.49% | PASS |
| maxDailyLossPct | 5% | -4.85% | PASS (margin 0.15pp) |
| maxOpenPositions | 6 | 5 | PASS |
| maxDailyTrades | 20 | 2 | PASS |
| minNotionalIdr | 5,000 | all filled orders ≥ 5,383 | PASS |
| maxOrderNotionalPct | 20% | largest 15.00% (IWM) | PASS |
| killSwitch | off | off | PASS |

## Open positions (% of NAV)

| Symbol | Market | Side | Value (IDR) | % of NAV | Unrealised PnL (IDR) |
|---|---|---|---|---|---|
| XLE | etfs | buy | 139,127.61 | 14.88% | -18,809.82 |
| XOM | equities | buy | 136,835.96 | 14.63% | -18,547.56 |
| NVDA | equities | buy | 140,302.11 | 15.00% | -17,467.64 |
| GLD | etfs | sell | 144,549.10 | 15.46% | -678.73 |
| IWM | etfs | buy | 140,302.11 | 15.00% | 0.00 |

## Orders

- Filled orders on record: 13 (earliest 2026-11-05, latest 2026-11-06).
- Trades today (risk counter): 2, within the 20-trade daily ceiling.
- All order `riskApproval.warnings` arrays are empty; no order was flagged at approval time.

## Notes

- No position, aggregate exposure, or order breached a hard limit; the tightest margin is `maxDailyLossPct` at 0.15 percentage points (daily change -4.85% vs -5.00% limit).
- Drawdown remains well below the 25% ceiling (6.49%).
- Kill switch file `risk-kill-switch` is not armed.

**Conclusion: standing compliance — clear, no hard limit breach.**
