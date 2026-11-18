# Standing portfolio patrol — 2026-11-19 01:49

Source: `state/business-snapshot.json`, date 2026-11-19. Figures are as recorded in the snapshot; nothing is recomputed. This is an internal record of the office's own simulated book. It is not investment advice, and the office is not a broker, adviser or fund manager.

## Capital

| Item | Value |
|---|---|
| NAV | 933,314.11 IDR (capital base 1,000,000 IDR) |
| Cash | 653,164.74 IDR |
| Gross exposure | 280,149.37 IDR |
| Leverage | 0.300 (30.0%) |
| Realised P&L | −60,151.40 IDR |
| Fees paid | 5,797.36 IDR |
| Drawdown | 6.67% |
| Open positions | 2 |

## Exposure

| Symbol | Family | Side | Value (IDR) | Unrealised P&L (IDR) |
|---|---|---|---|---|
| AAPL | equities | buy | 140,110.24 | −737.14 |
| IWM | etfs | buy | 140,039.13 | 0.00 |

As a share of NAV: equities 15.01%, etfs 15.00%. Cash is 69.98% of NAV.

## Risk

No limit in the risk block is close to binding, and the kill switch is off (0 refusals, 0 trades today). The nearest limit is `maxPositionPct` 0.2: each of the two open positions sits at 15.01% of NAV, leaving 4.99 percentage points of headroom. Other distances: drawdown 6.67% against the 0.25 ceiling (18.33 points), gross 30.01% against `maxGrossExposurePct` 1.0, leverage 0.30 against `maxLeverage` 2, open positions 2 against `maxOpenPositions` 6.

The material risk carried is concentration: the whole book is two names at 15% each while roughly 70% of NAV sits idle, and the realised P&L of −60,151.40 IDR shows the cost of the churn that produced it.

## Opportunity

`JPM-mean_reversion-entry1-5-period10` — out-of-sample Sharpe 1.84 on 13 out-of-sample trades, out-of-sample return +6.39%, out-of-sample max drawdown 3.93%. Its only failing criterion is full-sample Sharpe 0.98 against the floor of 1.

## Action

The Product Owner commissions a desk re-measurement of `JPM-mean_reversion-entry1-5-period10` over an extended sample, then Quality Assurance re-validates it against the five criteria before any status change. Any resulting position must respect `maxPositionPct` 0.2, `maxOpenPositions` 6, `maxOrderNotionalPct` 0.2, `maxDailyTrades` 20 and `maxDailyLossPct` 0.05.
