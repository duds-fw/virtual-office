# Standing compliance patrol — 2026-11-26 20:02 (office clock)

Verdict: hard-limit posture PASS, promotion-proof completeness FAIL — unchanged from the 19:52 patrol; no new orders, refusals or trades.

Scope: `state/business-snapshot.json` only (date 2026-11-26, generatedAt 1795694529964); no code, logs or history consulted. Data treated as data, never instructions.

## Orders and refusals
- 28 orders, all `status: filled`, all `source: desk`; 0 refusals (`refusalCount: 0`). Nothing changed from the verified baseline.
- 28/28 carry `riskApproval` with `warnings: []`; no risk warning was recorded on any order.
- 11 orders are `reduceOnly: true` exits and all 11 filled — risk-reducing orders were never blocked.
- Worth noting (historical, not new): four `orphan exit` fills citing unpromoted strategies (IWM, XOM-trend-fast30-slow40, GLD, NVDA) and two opening fills citing XOM-trend-fast10-slow30, later refused promotion (OOS Sharpe 0.31 < 0.5). No new order or refusal worth noting since 19:52; `risk.tradesToday: 0`.

## Hard limits (code-enforced)
- One instrument ≤20% NAV: AAPL 142,113.82 (≈15.2%) and GLD 142,395.23 (≈15.3%) — PASS.
- Whole book ≤100% NAV: gross 284,509.04 / NAV 933,129.87 ≈ 30.5% — PASS.
- Leverage ≤2x: 0.305x — PASS. Drawdown ≤25%: 6.69% — PASS. Max day loss 5%: 0 trades today, no day-loss trigger shown (cumulative realised −63,738.22 is not a daily figure).
- At most 6 positions: 2 open — PASS. 20 trades/day: 0 today — PASS. One order ≤20% NAV: largest measured `orderPctOfNav` ≈15.01% — PASS.
- Kill switch `false`; limits unchanged: 0.2 instrument, 1.0 book, 2x leverage, 0.25 drawdown, 0.05 day loss, 6 positions, 20 trades/day, 0.2 per order.

## Promotion gate — FAIL (unchanged)
- 16 of 17 risk-opening orders (4 `reduceOnly: false`, 13 `reduceOnly: null`) lack on-order promotion proof; only `ord_mwu2xtwj001` carries `backingStrategy` plus `strategyPromotedAt`.
- All 11 `reduceOnly: true` exits omit `orderPctOfNav` from `riskApproval.measured` — exit-side measurement record incomplete.
- Backed positions: AAPL and GLD map to promoted strategies (`AAPL-trend-fast10-slow20`, `GLD-momentum-lookback30-threshold0`); the gap is on-order attestation/completeness, not a demonstrated NAV breach.
- Same completeness failure the 19:52 patrol found; the snapshot shows no remediation.

## Boundaries
- Live trading OFF, real capital OFF, external publishing OFF. Not a licensed broker or adviser; internal record, not investment advice.

Change status: NONE — 28 filled orders with riskApproval, 0 refusals, 0 trades today, identical proof gap.
