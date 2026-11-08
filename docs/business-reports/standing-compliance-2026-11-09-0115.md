# Standing Compliance Report — 2026-11-09 01:15

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1794158095108)

## Account / risk limits
- NAV 942,086.59 IDR; cash 803,751.66; gross 425,638.53; leverage 0.45 (limit 2.0).
- Drawdown 5.79% (limit 25%); open positions 3 (limit 6); trades today 0 (limit 20); kill switch off.
- All risk limits within bounds. Open positions: XOM buy (14.6% NAV), NVDA buy (15.3%), GLD sell (15.2%) — each under 20% cap.

## Orders / refusals of note
- All 12 recorded orders filled; none refused at the gate.
- Decision skips: XLE-trend (XLE) — below notional floor; JPM-mean_reversion (JPM) — below notional floor; IWM-mean_reversion (IWM) — below notional floor.
- Remaining skips: XOM/GLD/NVDA strategies skipped as "already at target".

## Promoted-strategy compliance flags (paper record)
- XLE-trend-fast10-slow20 promoted despite OOS Sharpe -0.08 (notes acknowledge <0.5).
- XOM-trend-fast10-slow30 promoted despite OOS Sharpe -0.11 (notes acknowledge <0.5).
- XOM-trend-fast15-slow20 promoted despite OOS Sharpe 0.46 (notes acknowledge <0.5).
- XOM-trend-fast10-slow40 promoted despite OOS Sharpe 0.07 and only 23 total trades (notes acknowledge <0.5, <30 trades).
- GLD-momentum-lookback30 promoted despite OOS profit factor 0.37 (<1) and OOS Sharpe 0.31.

## Unrealized P&L
- XOM -17,840 IDR; NVDA -13,326 IDR; GLD +219 IDR.

## Standing verdict
No hard risk-limit breaches; kill switch inactive. Compliance attention warranted on five promoted strategies whose paper records show out-of-sample Sharpe below the 0.5 floor / profit factor below 1, despite promotion approval.
