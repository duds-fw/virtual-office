# Standing Compliance Report — 2026-11-26

**Source:** `/home/stocks/state/business-snapshot.json` (generated 2026-11-26)  
**Role:** broker_dealer_compliance  
**Capital:** 1,000,000.00 IDR

## Account

| Metric | Value |
|---|---|
| NAV | 933,396.19 IDR |
| Cash | 933,411.28 IDR |
| Gross exposure | 281,307.46 IDR (30.14% of NAV) |
| Net | -15.10 IDR |
| Leverage | 0.3014× |
| Realized PnL | -63,738.22 IDR |
| Fees paid | 6,919.48 IDR |
| Drawdown | 6.66% (limit 25%) |
| Open positions | 2 |
| Trades today | 0 |

## Positions

| Symbol | Side | Units | Price IDR | Value IDR | % of NAV | Unrealised PnL IDR |
|---|---|---|---|---|---|---|
| AAPL | buy | 0.0217909399 | 6,454,342.03 | 140,646.18 | 15.07% | -201.20 |
| GLD | sell | 0.0237097750 | 5,932,628.05 | 140,661.28 | 15.07% | 4,255.09 |

## Hard Limits — all CLEAR

| Limit | Current | Threshold | Status |
|---|---|---|---|
| Position > 20% NAV | 15.07% (max) | > 20% | CLEAR |
| Gross > 100% NAV | 30.14% | > 100% | CLEAR |
| Leverage > 2× | 0.3014× | > 2× | CLEAR |
| Drawdown > 25% | 6.66% | > 25% | CLEAR |
| Daily loss > 5% | 0% (0 trades) | > 5% | CLEAR |
| Open positions > 6 | 2 | > 6 | CLEAR |
| Trades/day > 20 | 0 | > 20 | CLEAR |
| Order > 20% NAV | n/a (0 today) | > 20% | CLEAR |
| Kill switch | false | — | OFF |

## Orders / Refusals

- `refusals`: [] (count 0). No order refused by the risk engine in this snapshot.
- `tradesToday`: 0; no new orders placed this tick.
- Kill switch file `risk-kill-switch`: not active.

Notable strategy-registry events since prior review:
- Promoted (QA): XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, GLD-momentum-lookback30-threshold0-02, AAPL-trend-fast10-slow20 (all five criteria met).
- Demoted (QA): CL-mean_reversion-entry1-period10 — promotion refused: 9 out-of-sample trades below 10.
- Research-only (not promoted): XLE-trend-fast10-slow20 (OOS sharpe -0.97), XOM-trend-fast10-slow40 (OOS sharpe 0.40; 24 trades), XOM-trend-fast15-slow20 (OOS sharpe -0.24), NVDA-mean_reversion-entry1-period20 (sharpe 0.57; OOS sharpe -0.63), JPM-mean_reversion-entry1-period30 (sharpe 0.89), AUDUSD-momentum-lookback30-threshold0 (sharpe 0.868), CL-mean_reversion-entry1-5-period10 (22 trades; 5 OOS trades).

## Items Worth Noting

1. XMRUSD-mean_reversion-entry2-period30 drawdown 23.58% is 1.42 pp below the 25% hard limit — monitor; demotion triggers on breach.
2. GLD-momentum-lookback30-threshold0-02 (promoted) has an out-of-sample profit factor of 0.225 on 23 OOS trades — weak but criteria-compliant; watch.
3. Orphan exits previously executed for de-promoted strategies (IWM, XOM, GLD, NVDA) reduced book; no orphan exits this tick.
4. No compliance exceptions: all filled orders carried promoted strategies; no limit breached.

## Summary

Clear. No orders or refusals this tick; 2 open positions, gross exposure 30.14% of NAV, drawdown 6.66%, all hard limits CLEAR. 6 strategies promoted on book; CL-mean_reversion-entry1-period10 demoted (9 OOS trades < 10).

/home/stocks/virtual-office/docs/business-reports/standing-compliance-2026-11-26-1002.md