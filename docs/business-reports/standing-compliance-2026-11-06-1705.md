# Standing Compliance Report

**Snapshot:** `/home/stocks/state/business-snapshot.json`  
**Report date (snapshot):** 2026-11-06  
**Generated at (epoch ms):** 1793955894728  
**Currency:** IDR

## Executive verdict

**STANDING COMPLIANCE: OK — no hard-limit breach.**

No kill-switch condition, no position-size breach, no gross-exposure breach, no leverage breach, no open-position-count breach, no daily-trade-count breach, no drawdown breach, and no daily-loss basis is above the configured hard limits.

## Account summary

| Metric | Value |
|---|---:|
| Capital | 1,000,000.00 |
| NAV | 935,051.25 |
| Cash | 523,032.56 |
| Gross exposure | 701,116.89 |
| Net exposure | 412,018.69 |
| Leverage | 0.7498 |
| Realized PnL | -6,731.66 |
| Fees paid | 2,713.33 |
| Drawdown | 6.49% |
| Open positions | 5 |
| Trades today | 2 |
| Kill switch | false |

## Limit checks

| Hard limit | Configured | Actual | Status |
|---|---:|---:|---|
| Kill switch | false / inactive | inactive | OK |
| Max position % of NAV | 20.00% | 15.46% largest | OK |
| Max gross exposure % of NAV | 100.00% | 74.98% | OK |
| Max leverage | 2.00x | 0.75x | OK |
| Max drawdown | 25.00% | 6.49% | OK |
| Max daily loss | 5.00% | realized loss 0.67% of capital | OK |
| Max open positions | 6 | 5 | OK |
| Max daily trades | 20 | 2 | OK |
| Min notional per order | 5,000 IDR | no new order pending | OK / N/A |
| Max order notional % of NAV | 20.00% | no new order pending | OK / N/A |

## Position compliance

| Symbol | Market | Side | Value (IDR) | % of NAV | Limit | Status |
|---|---|---|---:|---:|---:|---|
| XLE | etfs | buy | 139,127.61 | 14.88% | 20% | OK |
| XOM | equities | buy | 136,835.96 | 14.63% | 20% | OK |
| NVDA | equities | buy | 140,302.11 | 15.00% | 20% | OK |
| GLD | etfs | sell | 144,549.10 | 15.46% | 20% | OK |
| IWM | etfs | buy | 140,302.11 | 15.00% | 20% | OK |

Aggregate gross exposure is 701,116.89 IDR, or 74.98% of NAV. No single position exceeds 20% of NAV.

## Order history / risk approvals

The snapshot contains 11 filled desk orders. Every `riskApproval.warnings` array is empty. Recorded order notional percentages range up to approximately 15.00% of NAV, below the 20% order-notional hard limit. Trades today are 2, below the daily limit of 20.

## Strategies

Promoted strategy records are present and include validations marked `pass`. No strategy record indicates a current limit-breach condition in this snapshot. Some promoted strategies carry notes flagging out-of-sample Sharpe below 0.5; those are strategy-quality notes, not hard-limit breaches under the configured risk limits.

## Conclusion

All applicable standing hard limits are satisfied as of the 2026-11-06 snapshot. **No hard-limit breach. No action required.**
