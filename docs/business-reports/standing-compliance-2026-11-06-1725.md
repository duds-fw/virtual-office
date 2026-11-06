# Standing Compliance Report — 2026-11-06 17:25

**Source:** `/home/stocks/state/business-snapshot.json` (generated 2026-11-06)
**Verdict: CLEAR — NO HARD LIMIT BREACH.**

## Account state

| Metric | Value |
| --- | --- |
| NAV | IDR 935,051.25 |
| Cash | IDR 523,032.56 |
| Gross exposure | IDR 701,116.89 |
| Net exposure | IDR 412,018.69 |
| Leverage | 0.7498x |
| Realized PnL | IDR -6,731.66 |
| Fees paid | IDR 2,713.33 |
| Drawdown | 6.49% |
| Open positions | 5 |
| Trades today | 2 |
| Kill switch | Disarmed (false) |

## Limit check (risk.limits vs. measured account)

| Limit | Configured | Measured / Derived | Status |
| --- | --- | --- | --- |
| Max position % | 20% | Max position 15.5% (GLD) | OK |
| Max gross exposure % | 100% | 74.98% | OK |
| Max leverage | 2.0x | 0.75x | OK |
| Max drawdown % | 25% | 6.49% | OK |
| Max daily loss % | 5% | Worst daily change -4.85% | OK |
| Max open positions | 6 | 5 | OK |
| Max daily trades | 20 | 2 | OK |
| Min notional (IDR) | 5,000 | Smallest order notional IDR 5,383.52 | OK |
| Max order notional % | 20% | ~15% | OK |
| Kill switch trigger | — | not tripped | OK |

## Position-level detail

| Symbol | Market | Side | Value (IDR) | % of NAV | Limit (20%) | Status |
| --- | --- | --- | --- | --- | --- | --- |
| XLE | etfs | buy | 139,127.61 | 14.9% | 20% | OK |
| XOM | equities | buy | 136,835.96 | 14.6% | 20% | OK |
| NVDA | equities | buy | 140,302.11 | 15.0% | 20% | OK |
| GLD | etfs | sell | 144,549.10 | 15.5% | 20% | OK |
| IWM | etfs | buy | 140,302.11 | 15.0% | 20% | OK |

## Order / trade activity (today)

- 2 fills executed: NVDA (7,769.75 IDR notional) and IWM (140,302.11 IDR notional).
- Both risk-approval blocks carried empty warning arrays.
- No rejected or pending orders present; 1 strategy decision skipped ("below the notional floor" — JPM-mean_reversion), consistent with the min-notional guard operating as designed, not a breach.

## Strategy / promotion notes (advisory — not a hard risk breach)

Several promoted strategies carry out-of-sample Sharpe below the 0.5 reference level flagged on their notes:
- XLE-trend-fast10-slow20: OOS Sharpe -0.11
- XOM-trend-fast10-slow30: OOS Sharpe 0.18
- XOM-trend-fast15-slow20: OOS Sharpe 0.32
- XOM-trend-fast10-slow40: OOS Sharpe 0.34

No promotion made today (promotions array empty). These are quality/thesis observations for the research track; they do not breach any trading risk limit.

## Conclusion

All configured hard risk limits hold as of 2026-11-06 17:25. Kill switch remains disarmed. No position, leverage, drawdown, exposure, order-notional, position-count, or daily-trade limit has been breached. No action required on risk grounds.
