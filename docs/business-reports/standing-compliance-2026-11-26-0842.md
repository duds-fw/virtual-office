# Standing Compliance Report — 2026-11-26 08:42

Source: /home/stocks/state/business-snapshot.json (date 2026-11-26).

## Account / risk
- NAV: IDR 933,396.19; cash IDR 933,411.28; gross exposure IDR 281,307.46 (30.14% of NAV); net -IDR 15.10; leverage 0.3014; realized PnL -IDR 63,738.22; fees IDR 6,919.48; drawdown 6.66%; open positions 2.
- Kill switch: OFF. All limits within bounds (position ~15% each vs 20% cap; gross 30.14% vs 100%; leverage 0.30 vs 2; drawdown 6.66% vs 25%; open positions 2 vs 6; trades today 0 vs 20).

## Positions
- AAPL long 0.02179094 units, IDR 140,646.18, unrealised -IDR 201.20.
- GLD short 0.02370978 units, IDR 140,661.28, unrealised +IDR 4,255.09.

## Orders
- All recorded orders status: filled. Most recent: GLD sell 0.00086178 units, IDR 5,070.14.
- Notable: 4 orphan-exit orders closed positions because backing strategy was not promoted (IWM, XOM, GLD, NVDA). No order rejections.
- Top-level refusals: none (refusalCount 0).

## Strategy gate
- Promoted: XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, GLD-momentum-lookback30-threshold0-02, AAPL-trend-fast10-slow20.
- Refused promotion: XLE-trend-fast10-slow20 (OOS Sharpe -0.97 < 0.5); XOM-trend-fast15-slow20 (OOS Sharpe -0.24 < 0.5); XOM-trend-fast10-slow40 (OOS Sharpe 0.40 < 0.5; 24 trades < 30); JPM-mean_reversion-entry1-5-period10 (Sharpe 0.55 < 1); CL-mean_reversion-entry1-period10 (9 OOS trades < 10, demoted).
- Failed validation: NVDA-mean_reversion-entry1-period20, XOM-trend-fast30-slow40, JPM-mean_reversion-entry1-period30, CL-mean_reversion-entry1-5-period10, AUDUSD-momentum-lookback30-threshold0.

Conclusion: No trade-order refusals; account and risk limits compliant. Strategy-gate refusals are research-stage only and did not result in live orders.

File: /home/stocks/virtual-office/docs/business-reports/standing-compliance-2026-11-26-0842.md