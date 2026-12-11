# Compliance and Policy Check — 2026-12-11

**Disclaimer: This is not a licensed broker.** All activity is simulated paper trading on a virtual office account (capital IDR 1,000,000). No real capital, live broker, or customer funds are involved.

## Orders placed today
None. Snapshot `risk.tradesToday = 0`; no order has `createdAt` on 2026-12-11. Last trading session (2026-12-10) had 3 filled orders, each with `riskApproval.warnings = []` and a promoted backing strategy:
- ord_mxh12tka001 GLD buy, GLD-momentum-lookback30-threshold0 (promoted by QA)
- ord_mxh12tlc003 GLD sell, same strategy
- ord_mxh12tmb005 AAPL sell, AAPL-trend-fast10-slow20 (promoted by QA)

## Refused orders
None. `refusals = []`, `refusalCount = 0`. Trade-level risk gate refused no order today.

## Strategy promotion refusals today (re-measurement, 2026-12-11 00:48 UTC)
- XLE-trend-fast10-slow20: out-of-sample Sharpe -1.06 below 0.5
- XOM-trend-fast10-slow30: out-of-sample Sharpe 0.02 below 0.5
- XOM-trend-fast15-slow20: out-of-sample Sharpe -0.30 below 0.5
- XOM-trend-fast10-slow40: 24 trades below 30
- CL-mean_reversion-entry1-period10: 7 out-of-sample trades below 10
- GLD-momentum-lookback30-threshold0-02: out-of-sample Sharpe 0.32 below 0.5
- JPM-mean_reversion-entry1-5-period10: Sharpe 0.54 below 1
- XMRUSD/XLE/GLD variants refused on OOS Sharpe or trade count (see snapshot).

Demotions today: XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02.

## Orders opening risk without a promoted strategy
None. Every non-reduceOnly order in the book carried a promoted `backingStrategy`. Orphan exits (XMRUSD, IWM, XOM, GLD, NVDA) were reduce-only closes of stale positions whose strategies had been demoted; they opened no new risk.

## Gaps found
1. Orphan exits required because positions outlived their promoted strategies — demotion did not auto-close exposure; manual reduce-only exits needed.
2. GLD-momentum re-promoted today by QA despite an earlier desk-remeasurement demotion; promotion/demotion churn on the same strategy.
3. No live broker or authentication layer; paper-only simulation. Account drawdown 9.4% (limit 25%), leverage 0.15 (limit 2), 1 open position, realized PnL -83,470 IDR.
4. `refusals` array empty but strategy re-validation failures are not surfaced as trade refusals — reporting gap.

*Compliance delegate — task_4yeuct.*