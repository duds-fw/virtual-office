# Standing Compliance Report — 2026-11-09

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1794157495378). Broker-Dealer Compliance.

## Kill switch
- **Off.** No emergency halt active.

## Account / risk posture
- NAV IDR 942,086.59 | cash IDR 803,751.66 | gross 42.56% of NAV | leverage 0.45x | 3 open positions | drawdown 5.79%.
- Limits (maxPosition 20%, maxGross 100%, maxLeverage 2x, maxDrawdown 25%, maxDailyLoss 5%, maxOpen 6, maxDailyTrades 20): **all within bounds.** No breach.

## Orders today
- 0 trades executed (tradesToday 0). All 12 historical orders in snapshot **filled** with empty risk-approval warnings. No denied/refused orders on record.

## Strategy decisions / refusals worth noting
Three promoted strategies were skipped by the desk because their signal sized below the notional floor (minNotional IDR 5,000):
- **XLE-trend-fast10-slow20** — XLE (below notional floor)
- **JPM-mean_reversion-entry1-period30** — JPM (below notional floor)
- **IWM-mean_reversion-entry1-5-period10** — IWM (below notional floor)

Five others skipped as "already at target" (XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40) — no compliance concern.

## Promoted-strategy caveat
Several promoted strategies carry documented OOS-Sharpe shortfalls noted at promotion (e.g., XLE-trend-fast10-slow20 -0.08; XOM-trend-fast10-slow30 -0.11; XOM-trend-fast10-slow40 0.07). These were QA-validated and accepted under the paper-only, tradable-instrument, validated policy; no refusal issued, but flagged for ongoing review. No new promotions this cycle (promotions: []).

## Verdict
Account, exposure, and daily-trade usage compliant; no kill-switch event; no refused/failed orders. Standing clear with three below-notional skips and five paper-policy promotions noted above.
