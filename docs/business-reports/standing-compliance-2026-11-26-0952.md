# Standing Compliance Report — 2026-11-26 09:52

**Source:** `/home/stocks/state/business-snapshot.json` (generated 2026-11-26) · **Role:** broker_dealer_compliance

## Orders

- 28 orders on ledger, all status `filled`; **0 refused** (refusalCount 0); 0 risk warnings raised; kill switch OFF.
- Trades today: 0 (limit 20). No orders placed this tick; desk decisions were 6 skips (no entry signal / already at target).

## Risk limits (all CLEAR)

| Limit | Current | Threshold |
|---|---|---|
| Drawdown | 6.66% | 25% |
| Gross exposure | 30.14% of NAV (281,307.46 IDR) | 100% |
| Leverage | 0.30x | 2x |
| Open positions | 2 | 6 |
| Trades today | 0 | 20 |
| Largest instrument | 15.07% of NAV | 20% |
| Daily loss | 0% | 5% |

## Account (exact)

- Capital 1,000,000.00 IDR · NAV 933,396.19 IDR · Cash 933,411.28 IDR
- Gross 281,307.46 IDR · Net −15.10 IDR · Leverage 0.3014
- Realized PnL −63,738.22 IDR · Fees paid 6,919.48 IDR · Drawdown 6.66%
- Positions: AAPL buy 0.02179094 units @ 6,454,342.03 IDR, value 140,646.18 IDR, unrealised −201.20 IDR; GLD sell 0.02370978 units @ 5,932,628.05 IDR, value 140,661.28 IDR, unrealised +4,255.09 IDR.

## Refusals worth noting (promotion refusals, 2026-11-26 01:52)

5 strategies refused promotion by quality_assurance:
1. XLE-trend-fast10-slow20 — OOS Sharpe −0.97 < 0.5
2. XOM-trend-fast15-slow20 — OOS Sharpe −0.24 < 0.5
3. XOM-trend-fast10-slow40 — OOS Sharpe 0.40 < 0.5; 24 trades < 30
4. JPM-mean_reversion-entry1-5-period10 — Sharpe 0.55 < 1
5. CL-mean_reversion-entry1-period10 — 9 OOS trades < 10

Additional validation failures (no promotion attempt): NVDA-mean_reversion-entry1-period20, XOM-trend-fast30-slow40, JPM-mean_reversion-entry1-period30, CL-mean_reversion-entry1-5-period10, AUDUSD-momentum-lookback30-threshold0 (Sharpe 0.87 < 1).

## Demotions

- CL-mean_reversion-entry1-period10 demoted by quality_assurance (9 OOS trades < 10).

## Promotions (today)

- XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, GLD-momentum-lookback30-threshold0-02, AAPL-trend-fast10-slow20 (all by quality_assurance).

## Currently promoted (6)

XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02.

## Verdict

No order-level refusal or limit breach. Compliance clear on orders and risk. Strategy-registry churn is the only item: 5 promotion refusals, 1 demotion, 4 promotions today; XMRUSD-mean_reversion-entry2-period30 drawdown 23.6% remains near the 25% ceiling (monitor). No secrets included.

**Verdict: compliance clear.** Standing file: /home/stocks/virtual-office/docs/business-reports/standing-compliance-2026-11-26-0952.md