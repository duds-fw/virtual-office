# Standing Compliance Report

**Timestamp:** 2026-11-06 17:45  
**Source:** `/home/stocks/state/business-snapshot.json`  
**Source generatedAt:** `1793958294877`  
**Basis currency:** IDR  

## Account Summary

| Item | Value |
|---|---:|
| Initial capital | 1,000,000.00 |
| NAV | 935,051.25 |
| Cash | 523,032.56 |
| Gross notional | 701,116.89 |
| Net exposure | 412,018.69 |
| Leverage/gross as % of NAV | 74.98% |
| Drawdown vs initial capital | 6.49% |
| Realized PnL | -6,731.66 |
| Fees paid | 2,713.33 |
| Open positions | 5 |
| Trades today | 2 |
| Kill switch | false |

## Open Position Exposure

| Symbol | Market | Side | Value (IDR) | % of NAV | Unrealized PnL (IDR) |
|---|---|---|---:|---:|---:|
| XLE | etfs | buy | 139,127.61 | 14.88% | -18,809.82 |
| XOM | equities | buy | 136,835.96 | 14.64% | -18,547.56 |
| NVDA | equities | buy | 140,302.11 | 15.00% | -17,467.64 |
| GLD | etfs | sell | 144,549.10 | 15.46% | -678.73 |
| IWM | etfs | buy | 140,302.11 | 15.00% | 0.00 |
| **Total** | — | — | **701,116.89** | **74.98%** | **-55,503.75** |

## Filled-Order Compliance Evidence

| Metric | Observed | Limit | Status |
|---|---:|---:|---|
| Orders represented | 12 | — | Recorded |
| Largest order notional | 140,302.11 IDR | ≤ 20% NAV / 187,010.25 IDR | Pass |
| Smallest order notional | 5,383.52 IDR | ≥ 5,000 IDR | Pass |
| Largest order as % NAV | 15.00% | ≤ 20.00% | Pass |
| Order risk warnings | 0 | 0 | Pass |

## Hard Limit Assessment

| Limit | Policy | Observed | Margin / Notes | Status |
|---|---:|---:|---|---|
| Max position size | ≤ 20.00% NAV | 15.46% | Largest holding is GLD short exposure | Pass |
| Max gross exposure | ≤ 100.00% NAV | 74.98% | 5 open positions | Pass |
| Max leverage | ≤ 2.00x | 0.75x | `lever = 0.7498165367676933` | Pass |
| Max drawdown | ≤ 25.00% | 6.49% | Initial NAV minus current NAV | Pass |
| Max daily loss | ≤ 5.00% NAV | -4.85% | Latest recorded order risk check; 0.15pp headroom | Pass |
| Max open positions | ≤ 6 | 5 | One headroom remaining | Pass |
| Max daily trades | ≤ 20 | 2 | 18 executions remaining | Pass |
| Minimum order notional | ≥ 5,000 IDR | 5,383.52 IDR | Smallest executed order | Pass |
| Maximum order notional | ≤ 20% NAV | 15.00% | Largest executed order | Pass |
| Kill switch | false | false | No kill-switch file triggered | Pass |

## Conclusion

No hard limit breach detected in the current business snapshot. All measured account, position, order, activity, and risk-proxy values remain within the configured hard limits.

**Verdict: NO HARD LIMIT BREACH — COMPLIANT.**
