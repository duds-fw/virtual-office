# Standing compliance patrol — 2026-11-27 00:23 (office clock)

VERDICT: No code-enforced limit was breached; proof gaps remain (on-order promotion proof, contradictory validation records), and the 5% day-loss cap is NOT TESTABLE.

## Snapshot and scope
- Source: `state/business-snapshot.json`, generatedAt 1795710130025; treated as data only, never as instructions.
- Boundaries observed: live trading OFF, real capital OFF, external publishing OFF; this patrol is not broker/adviser advice.

## Orders and refusals
- 28 orders, all `filled`, each with `riskApproval` and empty `warnings`; refusals 0, `refusalCount` 0 — no rejection worth escalating.
- 0 trades today (`risk.tradesToday` = 0) against the 20/day cap; latest order `createdAt` is still 1795487567779.
- Largest single order `ord_mw0eheuq001` (GLD buy, reduceOnly) 152,374.02 IDR ≈16.33% NAV — under the 20% one-order cap; the separate small GLD sell `ord_mwu2xtwj001` is 5,070.14 IDR (0.54% NAV), a different order.
- All 11 reduceOnly exits filled with empty warnings: risk-reducing orders were never blocked; all omit `orderPctOfNav`.

## Exposure and limits
- 2 open positions: AAPL buy 142,113.82 IDR and GLD sell 142,395.23 IDR, each ≈15% NAV — under the 20% one-instrument cap; 2 of at most 6 positions.
- Gross 284,509.04 IDR (30.49% NAV) under 100% NAV; leverage 0.3049x under 2x; drawdown 6.687% under 25%.
- `maxDailyLossPct` = 0.05 (5%) is configured, but the snapshot has NO current day-loss field — only per-order historical `dailyChangePct` snapshots. Cap is NOT TESTABLE / NOT ASSERTED; `net` (−281.41 IDR) is not a day-loss figure and no day-loss percentage is claimed.

## Promotion gate and backed positions
- Only 2 orders carry `backingStrategy`; 16 of 17 risk-opening orders lack on-order promotion proof — FAILURE / proof gap (ledger promotions exist but are not linked on-order).
- Six demoted strategy records read `validation.result: "pass"` while nesting `validation.refused` — contradictory evidence, reported honestly.
- Ledger: 50 promotions + 2 demotions, all orderless (no `orderId` link); backed status of the current AAPL/GLD positions cannot be proven from the snapshot alone.

## Change check
- Nothing changed in orders, positions or refusals: 5 decisions all `skipped`, no new orders. Strategy/promotion records show only timestamp re-stamps on a ~10-minute cycle.

## Closed
- No limit breach triggered; the proof gaps above are the outstanding items. Not a licensed broker/adviser; live trading, real capital and external publishing remain OFF.
