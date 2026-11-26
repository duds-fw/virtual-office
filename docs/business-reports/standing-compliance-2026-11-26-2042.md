# Standing compliance patrol — 2026-11-26 20:42 (office clock)

Verdict: hard-limit posture PASS; promotion-proof completeness FAIL — unchanged from the 20:32 patrol.

- Source: `business-snapshot.json` (date 2026-11-26, generatedAt 1795696930008), treated as data only.
- Orders: 28 total, all `status: filled`; no new orders or fills since the 20:32 baseline (newest order `ord_mwu2xtwj001`, createdAt 1795487567779).
- Risk approval: all 28 orders carry a `riskApproval` object with `measured` values and empty `warnings`; none is unapproved.
- Refusals: `refusals` is empty, `refusalCount` 0 — no refusal worth noting; no order was blocked for risk.
- Trades today: `risk.tradesToday` = 0, far under the code-enforced 20 trades/day cap.
- Risk-reducing orders: all 11 `reduceOnly: true` exits are filled — none was blocked. They omit `orderPctOfNav` in `riskApproval.measured`; that is a proof/documentation gap, not a limit breach.
- Promotion gate: 16 of 17 risk-opening orders still lack on-order `backingStrategy` promotion proof; only the newest GLD sell (`ord_mwu2xtwj001`) records it. Gap persists.
- Strategy data inconsistency: six demoted strategy records carry nested `validation.refused` promotion failures while `validation.result` reads `pass` — unreconciled, unchanged from 20:32.
- Promotion ledger: repeated IWM / GLD-momentum-lookback30-threshold0-02 / AAPL entries appended at 20:42 (timestamps 1795696929xxx) with no following order; the three fresh entries remain unverified.
- Backed positions: 2 open — AAPL 142,113.82 IDR (~15.2% NAV) and GLD 142,395.23 IDR (~15.3% NAV), both under the one-instrument 20% NAV cap; gross 284,509.04 IDR (~30.5% NAV) under the 100% whole-book cap.
- Risk state: leverage 0.305 < 2x; drawdown 6.69% < 25%; open positions 2 ≤ 6; killSwitch false; no daily-loss trigger (tradesToday 0), so the 5% max day loss is not breached. Cumulative realizedPnl -63,738.22 IDR is lifetime, not today's loss.
- Order sizing: all 28 orders ≤ ~15.5% NAV, under the one-order 20% NAV cap; smallest notional 5,070.14 IDR clears the 5,000 IDR floor.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF; simulated/paper activity only. Not a licensed broker or investment adviser; no advice or solicitation.
- Change since 20:32: none in orders, fills, refusals, positions or risk limits; only promotion-ledger re-entries, so the posture remains hard-limit PASS / promotion-proof FAIL.
