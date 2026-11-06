# Standing Compliance Report — 2026-11-06 19:25

Account/NAV: 935,051.25 IDR; cash 523,032.56; gross 701,116.89; leverage 0.75; drawdown 6.49%; open positions 5/6; trades today 2/20; kill switch off. All hard risk limits (position %, gross, leverage, drawdown, daily loss, open positions, daily trades, min notional, order %) within configured caps as of snapshot.

Orders/fills: 12 filled orders on record; latest filled 19:25 run (IWM buy, NVDA top-up). GLD held short (sell) — position present, within exposure cap.

Strategies: 13 total; 12 promoted, 1 research (XLE 10/30). Several promotions warrant review:
- XLE-trend-fast10-slow20: promoted with actual OOS Sharpe -0.108 (notes say below 0.5), yet validation cites in-sample/OOS Sharpes 1.81/2.26 inconsistent with recorded metrics (metric OOS Sharpe -0.108). Potential promotion-criteria discrepancy.
- XOM-trend-fast10-slow30: promoted with OOS Sharpe 0.18 (notes: below 0.5); validation OOS Sharpe 0.183.
- XOM-trend-fast15-slow20: promoted with OOS Sharpe 0.318, but validation note claims OOS Sharpe 0.6079 on 19 trades — conflicts with recorded 0.318 on 17 trades.
- XOM-trend-fast10-slow40: promoted with OOS Sharpe 0.341 (notes: below 0.5).
- NVDA mean reversion and GLD momentum / IWM / JPM: OOS Sharpe above floors (0.74, 0.738, 1.303, 1.663); JPM skipped today due to below notional floor (refusal, recorded).

Order/refusal worth noting: trade decision for JPM-mean_reversion-entry1-period30 refused — "below the notional floor". No kill-switch or limit breaches. Promotions list empty this run.

Verdict: portfolio within risk limits; compliance concern is promotion of four trend strategies with OOS Sharpe below the 0.5 floor plus metric/validation note discrepancies; recommend re-validation/reconciliation before further capital allocation to XLE/XOM trend book.
