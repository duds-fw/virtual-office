# Standing Compliance Report — 2026-11-06

Scope: `/home/stocks/state/business-snapshot.json` (generated 2026-11-06).

## Account and risk limits
- NAV IDR 935,051.25; leverage 0.75 of 2.00; gross exposure 75.0%; drawdown 6.49% of 25.0%; open positions 5 of 6; daily trades 2 of 20.
- Kill switch inactive.
- Twelve recorded orders are filled with empty risk-approval warnings.
- Aggregate unrealised loss IDR 55,503.73 (5.94% of NAV), versus realised P&L of -IDR 6,731.66; this may exceed the 5% daily-loss limit if mark-to-market daily loss is enforced. No intraday realised breach is recorded.

## Refusals / decisions
- Strategy orders skipped as already at target: XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, IWM-mean_reversion-entry1-5-period10.
- JPM-mean_reversion-entry1-period30 skipped: below the minimum notional floor (IDR 5,000).

## Compliance exceptions
- Four promoted trend strategies remain below the apparent out-of-sample Sharpe floor of 0.50:
  - XLE-trend-fast10-slow20: OOS Sharpe -0.11 (validation text claims 2.257 but measured value is -0.108).
  - XOM-trend-fast10-slow30: OOS Sharpe -1.51.
  - XOM-trend-fast15-slow20: OOS Sharpe 0.32.
  - XOM-trend-fast10-slow40: OOS Sharpe 0.34.
- Three promoted XOM trend strategies can produce overlapping signals for the same symbol; current XOM position is 14.6% of NAV, within the 20% position cap.

Conclusion: No order-level refusals or risk-warning exceptions, but 4 promoted strategy promotions, 1 notional-floor skip, and the unrealised-loss treatment warrant review.
