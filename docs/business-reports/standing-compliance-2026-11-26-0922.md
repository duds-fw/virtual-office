# Standing Compliance Report — 2026-11-26 09:22

**Scope:** order/risk/strategy compliance snapshot from `state/business-snapshot.json` (generated 2026-11-26).

## Account & Risk
- NAV: 933,396.19 IDR | Cash: 933,411.28 IDR | Gross exposure: 281,307.46 IDR (30.14% of NAV) | Net: -15.10 IDR
- Leverage: 0.30x (limit 2.0x) | Drawdown: 6.66% (limit 25%) | Open positions: 2 (limit 6)
- Realized PnL: -63,738.22 IDR | Fees paid: 6,919.48 IDR | Trades today: 0
- Kill switch: OFF. No limit breaches.

## Positions
- AAPL (buy, equities): 0.0218 units, value 140,646.18 IDR, unrealised -201.20 IDR
- GLD (sell, etfs): 0.0237 units, value 140,661.28 IDR, unrealised +4,255.09 IDR

## Orders
- 28 orders, all status `filled`, all cleared risk approval with zero warnings.
- No refused or cancelled orders (refusalCount: 0).

## Strategy Compliance (refusals worth noting)
5 promotion candidates refused by QA on 2026-11-26 for failing office criteria:
- XLE-trend-fast10-slow20 — OOS Sharpe -0.97 < 0.5
- XOM-trend-fast15-slow20 — OOS Sharpe -0.24 < 0.5
- XOM-trend-fast10-slow40 — OOS Sharpe 0.40 < 0.5; 24 trades < 30
- JPM-mean_reversion-entry1-5-period10 — Sharpe 0.55 < 1
- CL-mean_reversion-entry1-period10 — 9 OOS trades < 10 (also demoted)

Additional candidate refused validation: AUDUSD-momentum-lookback30-threshold0 — Sharpe 0.868 < 1 (research only).

## Promoted (live) strategies
6 promoted: XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02.

## Verdict
No order-level refusals or risk breaches; all 28 orders filled cleanly. Five strategy promotions refused on merit (Sharpe/trade-count shortfalls); one demotion executed. Account within all configured limits.

File: /home/stocks/virtual-office/docs/business-reports/standing-compliance-2026-11-26-0922.md