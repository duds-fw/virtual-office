# Standing Compliance Report — 2026-11-06 (19:45)

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1793965494775).

- Risk state: kill switch off; no order-level risk refusals (all `riskApproval.warnings` empty). 11 orders, all filled; open positions 5/6; leverage 0.7498 (limit 2); drawdown 6.49% (limit 25%); trades today 2 (limit 20).
- Skipped action: `JPM-mean_reversion-entry1-period30` — `below the notional floor` (min notional 5,000 IDR not met).
- Validation evidence mismatch to note:
  - `XLE-trend-fast10-slow20` validation notes claim OOS Sharpe 2.257 on 14 trades, but snapshot metrics show OOS Sharpe -0.108 over 15 trades.
  - `XOM-trend-fast15-slow20` validation notes claim OOS Sharpe 0.6079 on 19 trades, but snapshot metrics show 0.3181 over 17 trades.
- Several promoted strategies carry notes that their OOS Sharpe is below 0.5 (XLE 10/20: -0.11, XOM 10/30: 0.18, XOM 15/20: 0.32, XOM 10/40: 0.34), despite promotion. Review these before further live deployment.
- Overall: no blocked orders or compliance refusals at execution time; standing compliance clear, with the above evidence/metric discrepancies and below-floor OOS Sharpe promotions as items to track.