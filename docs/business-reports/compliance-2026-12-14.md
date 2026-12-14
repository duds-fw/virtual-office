# Compliance and Policy Check — 2026-12-14

**Disclaimer.** This office is not a licensed broker and does not present itself as one. All figures come from a simulated paper-trading account (capital IDR 1,000,000) run on the office's own risk engine. No real capital, live broker, customer funds, or third-party money is involved; the office holds no custody and no signing keys (the D14 trade-only credential path is not yet funded). Nothing here is investment advice or a solicitation.

Sources: `/home/stocks/state/business-snapshot.json` (generated 2026-12-14T00:42:28Z) and `/home/stocks/virtual-office/docs/agency-decisions.md` (D7, D12–D14). No figures invented.

## 1. Orders placed today

None. `risk.tradesToday = 0` and no order in the snapshot has a `createdAt` on 2026-12-14 (latest fill is 2026-12-12T23:06:25Z). Every promoted strategy's decision for the day is `skipped` (already at target / no entry signal), so no order was generated.

Most recent fills (context, 2026-12-12), each carrying a clean risk approval:

- ord_mxl0xm1w001 — EEM buy 0.1294u @ 1,053,804.30 IDR (notional 136,367.59). warnings []; orderPctOfNav 0.15; postGross 0.752; postLeverage 0.758; postOpenPositions 5; backingStrategy EEM-mean_reversion-entry1-period10 (promoted by QA, 2026-12-12T23:06:24Z).
- ord_mxjnyipf003 — CAT sell 0.0140u @ 9,746,136.40 (notional 136,691.12). warnings []; 0.15 of NAV; postGross 0.600; postLeverage 0.606; postOpenPositions 4; backingStrategy CAT-momentum-lookback40-threshold0 (promoted by out-of-sample-validation).
- ord_mxjnyilz001 — MXNUSD sell 148.05u @ 923.27 (notional 136,691.12). warnings []; 0.15 of NAV; postGross 0.450; postLeverage 0.456; postOpenPositions 3; backingStrategy MXNUSD-momentum-lookback30-threshold0 (promoted by out-of-sample-validation).

All three cleared `maxOrderNotionalPct` 0.2 and `minNotionalIdr` 5,000.

## 2. Orders refused

Trade level: none. `refusals = []`, `refusalCount = 0`, `killSwitch = false`. The risk engine refused no order today.

Strategy-promotion refusals recorded in the snapshot today (re-measurement at 2026-12-14T00:42:28Z), under the office's promotion gate (Sharpe ≥ 1, max drawdown ≤ 0.25, trades ≥ 30, out-of-sample trades ≥ 10, out-of-sample Sharpe ≥ 0.5):

- XLE-trend-fast10-slow20 — Sharpe 0.97 < 1; out-of-sample Sharpe −1.94 < 0.5.
- XOM-trend-fast10-slow30 — out-of-sample Sharpe −0.07 < 0.5.
- XOM-trend-fast15-slow20 — out-of-sample Sharpe −0.08 < 0.5.
- XOM-trend-fast10-slow40 — 24 trades < 30.
- JPM-mean_reversion-entry1-5-period10 — Sharpe 0.51 < 1; out-of-sample Sharpe 0.45 < 0.5.
- CL-mean_reversion-entry1-period10 — 7 out-of-sample trades < 10.

These are promotion refusals, not trade refusals; none of the six is promoted, so none can back an order.

## 3. Orders that opened risk without a promoted strategy

None. Every non-reduce-only order in the book carries a promoted `backingStrategy` (EEM, CAT, MXNUSD, GLD, IWM, AAPL, XMRUSD entries). The only orders with a null or absent backing strategy are five orphan exits, all `reduceOnly: true` closes of positions whose strategies were demoted: XMRUSD sell (ord_mxbb9tmy001), IWM sell (ord_mwq1q9c9009), XOM sell (ord_mwk6t684001), GLD buy (ord_mwe95qfj003), NVDA sell (ord_mwe95qen001). They reduced exposure; they opened none.

## 4. Risk-limit position (current book)

Capital 1,000,000 IDR; NAV 908,844.51; drawdown 9.12% (limit 25%); leverage 0.758 (limit 2); gross exposure 68.4% of NAV (limit 100%); open positions 5 (limit 6); committed notional 688,787.13; realized PnL −83,470.68; fees 11,643.90. Kill switch not armed (false). Recent orders sized at 15% of NAV against a 20% per-order cap.

## 5. Gaps found

1. Orphan exits are still required: five positions outlived their promoted strategies, and demotion did not auto-close exposure; manual reduce-only exits were needed. Demotion is not a position-management event.
2. Promotion/demotion churn: XMRUSD-mean_reversion-entry2-period30 and GLD-momentum-lookback30-threshold0-02 were demoted then re-promoted; GLD-momentum-lookback30-threshold0 was demoted by desk-remeasurement and re-promoted by QA. Churn is not blocked by the gate.
3. Six strategies fail the promotion criteria on today's re-measurement but remain in `research`; nothing purges or quarantines them, so they can be re-promoted on a later, weaker reading.
4. Reporting gap: `refusals` is empty even though six strategy re-validations failed today; trade-level and strategy-level refusals are not unified in one ledger.
5. Paper-only: no live broker, no funded account, no authentication layer on the agency API. D14 authorises real trading through a regulated broker, but the amount, broker, FX leg and tax position are open items; the snapshot account is simulated.
6. EEM promotion is thin: in-sample Sharpe 1.024 clears the 1.0 floor by 0.024, and the whole-window max drawdown equals the out-of-sample figure to the last digit, so the drawdown criterion is exercised once, not twice.
7. No orders today: all promoted strategies skipped (already at target / no entry signal). Not a limit breach, but the book is static.

## 6. Regulatory status

This office is not a licensed broker-dealer, investment adviser, or regulated intermediary, and does not present itself as one. Activity is simulated paper trading on an internal account; no client money is accepted, held, pooled, routed, or advised upon. D12/D13/D14 concern service revenue and a future, separately authorised live-trading path through a regulated broker with a trade-only credential; neither is live in this snapshot. Treat every figure above as an internal simulation metric, not a regulated activity or a solicitation.
