# Standing Compliance Report — 2026-11-06 20:45

Account NAV 935,051 IDR (drawdown 6.49%), leverage 0.75, gross 70.1% of NAV, 5 open positions, 2 trades today. Kill switch off. All portfolio-level risk limits satisfied (max drawdown 25%, max leverage 2, max positions 6, max trades 20).

Refusals/orders worth noting:
- JPM-mean_reversion-entry1-period30: strategy decision skipped — below the notional floor (min 5,000 IDR). No JPM position ever opened.
- Eleven promoted strategies carry recorded notes that out-of-sample Sharpe is below the 0.5 gate (XLE-trend-fast10-slow20 −0.11; XOM-trend-fast10-slow30 −1.51; XOM-trend-fast15-slow20 0.32; XOM-trend-fast10-slow40 0.34), yet status remains "promoted" and several still hold thesis/validation evidence that conflicts with the recorded metrics (stale or mismatched validation claims, e.g. XLE validation citing Sharpe 1.81 IS / 2.26 OOS vs measured 1.19 / −0.11). These should be re-validated or demoted before further capital is added.
- Unrealised losses on four of five positions (XLE −18,810, XOM −18,548, NVDA −17,468, GLD −679 IDR) are unrealised only; IWM flat.
- GLD shows contradictory fill sequence (buy then sell of ~equal units) ending in a net short position; confirm intended exposure.
- XLE-trend-fast10-slow22 reported out-of-sample profitFactor cited as 4.48 within in-sample but 6516.95 out-of-sample on 15 trades — extreme outlier worth auditing.

No further action required on risk limits today. Strategy promotion gate enforcement should be reviewed.
