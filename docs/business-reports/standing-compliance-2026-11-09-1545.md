# Standing Compliance — 2026-11-09 15:45

**Source snapshot:** `/home/stocks/state/business-snapshot.json` (date 2026-11-09, generatedAt 1794210295184)  
**Verdict:** No hard limit breach — every measured value is within configured risk limits. Kill switch is off.

## Account summary
| Metric | Value |
|---|---|
| Capital (reference) | 1,000,000 IDR |
| NAV | 942,086.59 IDR |
| Cash | 803,751.66 IDR (85.3% of NAV) |
| Gross exposure | 425,638.53 IDR |
| Net exposure | 138,334.93 IDR |
| Leverage | 0.45x |
| Realized PnL | -23,689.54 IDR (-2.51% of NAV) |
| Fees paid | 3,275.90 IDR |
| Drawdown | 5.79% |
| Open positions | 3 |
| Trades today (risk counter) | 0 |

## Limit checks
| Limit | Configured | Measured | Status |
|---|---|---|---|
| maxPositionPct | 20% | max single position 15.33% (NVDA) | PASS |
| maxGrossExposurePct | 100% | 45.18% | PASS |
| maxLeverage | 2.0x | 0.45x | PASS |
| maxDrawdownPct | 25% | 5.79% | PASS |
| maxDailyLossPct | 5% | 0 trades today; no daily-loss trigger | PASS |
| maxOpenPositions | 6 | 3 | PASS |
| maxDailyTrades | 20 | 0 | PASS |
| minNotionalIdr | 5,000 | top-up fills 7,769.75 (NVDA), 5,383.52 (XOM) | PASS |
| maxOrderNotionalPct | 20% | 15.33% | PASS |
| killSwitch | off | off | PASS |

## Open positions (% of NAV)
| Symbol | Market | Side | Value (IDR) | % of NAV | Unrealised PnL (IDR) |
|---|---|---|---|---|---|
| XOM | equities | buy | 137,543.38 | 14.60% | -17,840.14 |
| NVDA | equities | buy | 144,443.35 | 15.33% | -13,326.41 |
| GLD | etfs | sell | 143,651.80 | 15.25% | +218.57 |

## Orders
- Recorded orders: 14, all filled; no rejected or cancelled orders.
- Every `riskApproval.warnings` array is empty; nothing was flagged at approval time.
- Decision log: 5 routine "already at target" skips (XLE-trend, XOM×3, GLD, NVDA); 3 "below the notional floor" refusals — XLE-trend-fast10-slow20, JPM-mean_reversion-entry1-period30, IWM-mean_reversion-entry1-5-period10. These promoted strategies have no live exposure (XLE was exited 2026-11-07 and its re-entry is blocked by the 5,000 IDR floor; JPM and IWM never held).
- Untraded promoted strategies (no position): JPM-mean_reversion-entry1-period30, IWM-mean_reversion-entry1-5-period10 plus the XLE re-entry noted above. GLD is held short (-1.00 target weight) per the promoted momentum strategy.

## Standing flags (unchanged since prior patrol)
- Four strategies carry `status: promoted` despite `notes` stating out-of-sample Sharpe below the office's 0.5 floor: XLE-trend-fast10-slow20 (-0.08), XOM-trend-fast10-slow30 (-0.11), XOM-trend-fast15-slow20 (0.46), XOM-trend-fast10-slow40 (0.07). XLE-trend-fast10-slow20's validation note contradicts its promotion note on the same record; two of the four were validated by `quality_assurance` rather than `out-of-sample-validation`.
- Persistent reconciliation item before next promotion review.

## Change since 2026-11-06 patrol
- XLE and IWM positions exited; book reduced from 5 to 3 positions; gross exposure fell from 74.98% to 45.18% of NAV; cash rose to 85.3%; drawdown improved from 6.49% to 5.79%.
- No daily-loss proximity concern today (zero trades), in contrast with the 0.15 pp margin flagged on 2026-11-06.
- Losses widened in cash terms (realized -23,689.54 IDR vs -6,731.66 IDR), driven by the XLE/IWM exits.

**Conclusion:** standing compliance is **clear** — no order or refusal requires escalation; the only items to track are the three below-notional-floor refusals (live exposure gap for promoted research) and the four promoted-below-floor strategies' reconciliation.