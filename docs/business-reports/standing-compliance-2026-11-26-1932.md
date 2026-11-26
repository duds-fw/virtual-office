# Standing compliance patrol — 2026-11-26 19:32 (office clock)

**Verdict: CLEAR — no live breach found; 0 refusals, 0 orders today; the historical promotion-proof gap is unchanged.**

Source: `state/business-snapshot.json` generated at 19:32; snapshot read as data only. Live trading OFF, real capital OFF, external publishing OFF; the company is not a licensed broker or adviser.

Orders / refusals
- No order or order refusal worth noting: `orders` shows no new order today (latest recorded is `ord_mwu2xtwj001`, GLD sell, 0.55% of NAV, filled with promotion proof); `refusals: []`, `refusalCount: 0`.
- All five current decisions are `skipped` (already at target / no entry signal).
- Promotion refusals on record: `XOM-trend-fast10-slow30` (OOS Sharpe 0.31) and `CL-mean_reversion-entry1-period10` (9 OOS trades); neither opened a position.

Checks
- Orders today 0 vs 20/day cap: 0/20. `risk.tradesToday: 0`; kill switch `false`.
- Risk review: all 28 recorded orders carry `riskApproval` with `warnings: []` and are `filled`; no order was blocked.
- Risk-reducing orders: all 11 `reduceOnly: true` exits are filled with no warnings, including four "orphan exit" cases (IWM, XOM, GLD, NVDA); they were not blocked.
- Promotion gate: 17 risk-opening orders exist; only 1 has on-order `strategyPromotedAt`. The other 16 lack on-order promotion proof — unchanged from the 19:22 patrol. That is a proof gap in the snapshot, not proof the strategies were unpromoted.
- Also unchanged: all 11 `reduceOnly` exits omit `orderPctOfNav`.
- Current positions: AAPL buy 142,114 IDR (15.2% of NAV) and GLD sell 142,395 IDR (15.3%); both strategies are `promoted` in the snapshot.

Limits vs measured (code-enforced only)
- Limits: one instrument 20% of NAV; whole book 100% of NAV; leverage 2x; drawdown 25%; max day loss 5%; at most 6 open positions; 20 trades/day; one order 20% of NAV.
- Measured: largest position 15.3% of NAV, gross exposure 284,509 IDR (30.5% of NAV), leverage 0.305x, drawdown 6.7%, open positions 2/6, orders today 0/20, largest recorded order 15.0% of NAV — all inside the stated limits.
- Max day loss 5%: snapshot has no daily P&L field; realized P&L -63,738 IDR is cumulative, not a daily breach finding.
