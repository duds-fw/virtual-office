# Standing Compliance Report — 2026-11-09 19:05

## Snapshot
- NAV 942,086 IDR (-5.79% DD from 1,000,000 capital), cash 803,752, gross 425,639, leverage 0.452, open positions 3 (XOM, NVDA long; GLD short), trades today 0.
- Risk limits intact: kill switch off; leverage/gross/DD within limits; no risk-approval warnings on any of 14 filled orders.

## Orders/refusals worth noting
- 14 orders, all `filled`; none rejected by risk. Most recent desk round: `ord_mw5whdjb015` IWM sell (reduce-only) and `ord_mw5whdin013` XLE sell (reduce-only), both filled 2026-11-07, flatten prior IWM/XLE longs.
- Strategy-decision refusals this cycle (recorded in `decisions`):
  - XLE-trend-fast10-slow20 — skipped, "below the notional floor"
  - JPM-mean_reversion-entry1-period30 — skipped, "below the notional floor"
  - IWM-mean_reversion-entry1-5-period10 — skipped, "below the notional floor"
  - (XOM, GLD, NVDA, XOM fast15/fast40, XOM fast10-slow30 all "already at target")
- `promotions` queue empty; account carries unrealised losses on XOM (-17,840) and NVDA (-13,326); realized PnL -23,690.

## Strategy-validation discrepancies requiring review (compliance flags)
Several `promoted` strategies have stored out-of-sample Sharpe below the documented 0.5 floor, contrary to their validation records:

| Strategy | Status | Stored OOS Sharpe | Flagged in its own notes |
|---|---|---|---|
| XLE-trend-fast10-slow20 | promoted | -0.075 (15 OOS trades) | "out-of-sample sharpe -0.08 is below 0.5" |
| XOM-trend-fast10-slow30 | promoted | -0.113 | "out-of-sample sharpe -0.11 is below 0.5" |
| XOM-trend-fast15-slow20 | promoted | 0.459 | validation claims OOS 0.6079 / 19 trades; actual 0.4586 / 21 trades |
| XOM-trend-fast10-slow40 | promoted | 0.070 (11 trades, below 30 floor) | "out-of-sample sharpe 0.07 is below 0.5; 23 trades is below 30" |
| GLD-momentum-lookback30-threshold0 | promoted | 0.308 (OOS profit factor 0.37 < 1) | validation claimed pass at promotion |

Additional inconsistencies between `validation.notes` and measured metrics: XLE validation cites in-sample Sharpe 1.814 / OOS 2.257 / 61 IS & 14 OOS trades vs. stored 1.960 / -0.075 / 43 & 15. XOM fast15 validation cites OOS 0.6079 / 19 trades vs. stored 0.4586 / 21. These records do not reproduce from the stored metrics and warrant reconciliation before further promotion or sizing.

## Recommendation
No immediate risk-limit breach; portfolio within limits. Recommend (1) reconciling or downgrading the five promoted strategies whose OOS Sharpe sits below the floor, and (2) validating the validation-note figures against stored metrics (possible authoring error). JPM-mean_reversion-entry1-5-period10 (research, OOS Sharpe 1.63, DD 2.34%) is the strongest unpromoted candidate.
