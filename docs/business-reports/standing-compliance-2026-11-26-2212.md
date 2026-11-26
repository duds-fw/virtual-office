# Standing compliance patrol — 2026-11-26 22:12 (office clock)

**Verdict:** Hard-limit posture PASS; promotion-proof completeness FAIL — no new orders, but the 10-minute re-stamp cycle advanced again at 22:12:09. Basis: snapshot only (`generatedAt` 1795702329964 = 14:12:09 UTC = 22:12 office clock; NAV 933,129.87 IDR); no code, tests or git consulted.

## Orders and refusals
- 28 orders, all `status: filled`, all with a `riskApproval` block and `"warnings": []`. `refusals` is `[]`, `refusalCount` 0, `risk.tradesToday` 0 against the 20/day cap. No individual order or refusal worth escalating: all 11 `reduceOnly` exits filled warning-free, so risk-reducing orders were never blocked.
- Five decisions are `skipped` (three "already at target", two "no entry signal"); none produced a refusal.

## Hard limits (code-enforced only)
- One instrument 20% NAV: largest position 15.3% (AAPL 15.2%, GLD 15.3%) — pass. Whole book 100% NAV: gross 284,509.04 = 30.5% — pass.
- Leverage 2x: actual 0.305x — pass. Drawdown 25%: actual 6.69% — pass.
- Max day loss 5%: no same-day loss metric in the snapshot and 0 trades today, so no breach is evidenced; cumulative realised PnL −63,738.22 is not a daily figure.
- At most 6 positions: 2 — pass. 20 trades/day: 0 — pass. One order 20% NAV: max `orderPctOfNav` 0.1501 — pass. Kill switch `false`.

## Promotion gate — FAIL
- 16 of 17 risk-opening orders still lack on-order promotion proof. Only 2 of 28 orders carry `backingStrategy`, and one of those is the IWM `reduceOnly` exit (proof on a closed trade), leaving just 1 opening order — the GLD sell with `promotedAt` 1795154863611 (`out-of-sample-validation`) — with on-order evidence.
- All 11 `reduceOnly` exits still omit `orderPctOfNav` from `riskApproval.measured` while carrying `postPositionPctOfNav` and `postGrossPctOfNav`.

## Ledger and data consistency
- Ledger holds 50 promotions plus 2 demotions, all orderless: no `orderId` in the ledger; the 28 `orderId`s exist only in `fills`. Five strategies `promoted`, twelve `research`.
- Six strategy records still show nested `validation.refused` (re-stamped 2026-11-26T14:12:09Z) while `validation.result` reads `pass` — e.g. XOM, `demotedAt` 1795665181064, refusal "out-of-sample sharpe 0.31 is below 0.5". The inconsistency is being refreshed, not resolved.

## Backed positions and change since 22:02
- AAPL long 142,113.82 IDR and GLD short 142,395.23 IDR both map to promoted strategies (AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0), but order-level backing proof is absent on the AAPL opening order.
- Structurally unchanged: same 28 filled orders, 0 refusals, 0 trades today, 5 skipped decisions, 50+2 ledger rows, 6 inconsistency records and the same proof gap. Timestamp-only churn recurred on the same ~10-minute cadence: 3 promotion-ledger `at` values (1795702329652, 1795702329689, 1795702329701), 14 strategy `updatedAt` values in 1795702329623–9801, and 3 strategy `promotedAt` values matching the ledger timestamps, all at snapshot time; the prior 22:02 batch is at 1795701729xxx. Latest order `createdAt` remains 1795487567779 — no new orders or fills accompanied the fresh promotion timestamps.

## Boundaries
Live trading OFF; real capital OFF; external publishing OFF. This patrol is internal observation only and is not licensed broker or investment-adviser activity.
