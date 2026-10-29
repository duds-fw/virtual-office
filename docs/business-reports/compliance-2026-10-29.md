# Compliance & Policy Check — 2026-10-29

**Scope:** Virtual Office simulated book for 2026-10-29. Capital IDR 1,000,000; account NAV IDR 1,146,823.70; cash IDR 573,680.87; gross exposure IDR 573,142.83; leverage 0.50; 3 open positions; realized PnL IDR 56,295.69 (fees IDR 1,155.51); drawdown 0.013%; kill switch off. Source of truth: `/home/stocks/state/business-snapshot.json`.

## 1. Orders placed today (5, all filled)

| # | Order id | Created (epoch ms) | Symbol | Market | Side | Units | Price IDR | Notional IDR | Source | Strategy/reason | Risk approval |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | ord_mvsew86v015 | 1793209933687 | JPM | equities | buy | 0.05 | 1,600,000 | 80,000 | office | harness | approved; warnings []; order 8% NAV, post position 8%, post gross 8%, leverage 0.08, 1 open position, trades today 0 |
| 2 | ord_mvsew8ai017 | 1793209933818 | XLE | etfs | buy | 0.058694 | 2,555,200 | 149,976 | desk | desk_promoted: target weight 1.00 | approved; warnings []; order 15% NAV, post position 15%, post gross 23.0%, leverage 0.23, 2 open positions, trades today 1 |
| 3 | ord_mvseyver001 | 1793210057091 | XLE | etfs | buy | 0.080135 | 1,239,853.17 | 99,355.42 | desk | desk_promoted: target weight 1.00 | approved; warnings []; order 8.66% NAV, post position 15%, post gross 41.6%, leverage 0.416, 2 open positions, trades today 2 |
| 4 | ord_mvseyvfn003 | 1793210057123 | XOM | equities | buy | 0.052635 | 3,270,224.07 | 172,127.89 | desk | XOM-trend-fast10-slow30: target weight 1.00 | approved; warnings []; order 15.00% NAV, post position 15%, post gross 56.6%, leverage 0.566, 3 open positions, trades today 3 |
| 5 | ord_mvsg6886001 | 1793212079910 | JPM | equities | sell | 0.0125 | 6,103,654.83 | 76,295.69 | office | (blank) | approved with warning `near_max_position`: "JPM would be at 20.0% of NAV, close to the 20% limit"; reduceOnly true; post position 19.96% NAV, post gross 49.97%, leverage 0.4997, trades today 4 |

All five fills (fil_*) match their orders. Kill switch remained false; no order is marked refused/blocked/cancelled in the snapshot.

## 2. Refusals and rules

- **None recorded.** The risk engine permitted all five orders; there is no refused or rejected order in the snapshot. The single intervention was the `near_max_position` warning on order 5, which still cleared because the trade was `reduceOnly` and left JPM at 19.96% of NAV, under the 20% `maxPositionPct` limit.
- Applied limits (risk.limits): max position 20% NAV, max gross/leverage 100% NAV (leverage 2x), max open positions 6, max daily trades 20, min notional IDR 5,000, max order notional 20% NAV, max drawdown 25%, max daily loss 5%, kill switch file `risk-kill-switch`. Observed 3/6 positions, 5/20 trades, 0.50 leverage, ~0.013% drawdown — all within limits.

## 3. Orders that opened risk without a promoted strategy

- **ord_mvsew86v015 (JPM buy, IDR 80,000)** opened the JPM book (0.05 unit @ IDR 1.6M) with `reason: "harness"`, `source: "office"`, citing no strategy id. This is the one case of risk opened without a promoted (or any) strategy. It is a test-harness artifact, not desk research.
- **ord_mvsew8ai017 / ord_mvseyver001 (XLE buys)** were routed on `desk_promoted`, whose status field is `promoted`. Counted by status, these are promoted-strategy trades. However, that strategy carries **no metrics, no validation, no promotedAt, and no promotedBy** — see gap G1 below. No evidence the XLE exposure (XLE now ~IDR 172,127.89, unrealized -IDR 77,203.53) traces to a defensible promotion.
- All other strategies in `research`/`retired` status were not traded; `XOM-trend-fast10-slow30` is the only promoted strategy with full validation and was the basis of order 4.

Note: a 15% NAV XOM position (unrealized ~0) and ~15% XLE position now exist; XLE's -44.9% unrealized drawdown on ~IDR 172k is a monitoring item but does not trip the 25% portfolio drawdown limit (0.013%).

## 4. Gaps found (G1–G7)

1. **G1 — Unevidenced "promoted" strategy.** `desk_promoted` (etfs/XLE, momentum) has `status: promoted` but `metrics: null`, `validation: null`, `promotedAt: null`, `promotedBy: null`. It carried no validation record, yet it is the driver behind ~IDR 249,331 of XLE buys (orders 2+3) and the current XLE position at -IDR 77,203.53 unrealized. Promotion is not evidenced.
2. **G2 — Real book risk opened by a test harness.** Order 1 (`reason: "harness"`) put IDR 80,000 of JPM exposure into the live book with no strategy, no eligibility check, and no audit trail beyond the risk approval. The eventual JPM position (IDR 228,887.06 at +IDR 168,887.06 unrealized) rests partly on this leg.
3. **G3 — Promotion gate admitted an out-of-distribution strategy.** Strategy `proposed` shows `validation.result: pass` (validatedBy QA) and `status: retired` with notes admitting it was promoted on unrealistic metrics (Sharpe 5.00, max drawdown 0.01, identical in- and out-of-sample) on only an evidence stub and as a duplicate of the XLE momentum book. It is now retired, but the audit trail shows the promotion checks passed it.
4. **G4 — Promotion criteria unevenly applied.** `XLE-trend-fast10-slow20` (sharpe 1.667, OOS 1.305, drawdown 13.94%, 58 trades) has strong evidence but is still `research` with `validation: null` and `promotedAt: null`; conversely `strat_test_good` is `retired` with `type: null` ("unknown strategy type null" — desk skips it), so it holds no book and no executable rule. Promotion state and evidence are not consistent across the registry.
5. **G5 — Currency labelling inconsistency.** Fills are tagged `currency: "USD"` while the account, risk limits, and capital are IDR-denominated and positions are priced in IDR (priceIdr). Notional arithmetic is internally consistent (unit × priceIdr), but the currency field on fills is wrong and would misstate reporting if consumed by an external tool.
6. **G6 — Daily-loss limit not evidenced as active.** Every riskApproval in today's snapshot shows `dailyChangePct: 0` (no intraday P&L captured), even though the JPM book gained ~IDR 168,887 unrealized during the session. Verify whether the 5% `maxDailyLossPct` check is wired to realized+unrealized P&L or only to a flat zero.
7. **G7 — No refusals/exceptions log beyond warnings.** Risk approvals carry warnings arrays but there is no recorded blocked/exception queue entry for near-limit activity; near_max_position events should be tracked rather than only cleared.

## 5. Disclaimer

This document is a compliance/policy review of a **simulated, software-only trading office**. It is **not** produced by, and does not make available, a licensed broker, dealer, investment adviser, fund manager, or custodian. Nothing herein is an offer, solicitation, recommendation, or advice to buy or sell any security or strategy, and it does not rely on or constitute regulatory disclosure, audit, or certification. Figures are derived from the office's own snapshot and are unverified; no independent audit has been performed. Users are responsible for compliance with their own jurisdiction's licensing, suitability, disclosure, and reporting requirements before applying any of this to real capital.
