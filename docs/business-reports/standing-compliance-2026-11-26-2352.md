# Standing compliance patrol — 2026-11-26 23:52 (office clock)

VERDICT: hard-limit posture PASS, promotion-proof completeness FAIL — no change from the 23:42 patrol.

## Scope and change check
- Snapshot generatedAt 1795708329967; latest order createdAt 1795487567779 (GLD sell `ord_mwu2xtwj001`). The ~10-minute timestamp-only re-stamp cycle continues with no new orders; nothing material changed in this snapshot.
- Verified baseline holds: 28 orders, all filled, all with riskApproval and empty warnings; 0 refusals; `risk.tradesToday` 0 of 20; five skipped decisions (no entry signal / already at target).

## Orders and refusals
- Nothing new worth noting: no refusals, no blocked or rejected orders in the record.
- All 11 reduceOnly exits that were checked were filled with warnings empty; no risk-reducing order was blocked. All 11 omit `orderPctOfNav` from their approval measurements (proof gap, not a limit breach).
- Largest single order `ord_mw0eheuq001` GLD buy is a reduceOnly exit at 152,374.02 IDR ≈16.33% NAV, under the 20% single-order and 20% single-instrument caps.
- Separate, much smaller order `ord_mwu2xtwj001` GLD sell is 5,070.14 IDR ≈0.54% NAV. These are different orders and must not be conflated.
- Trades today 0 (≤20/day); no day-limit pressure from order flow.

## Exposure and backed positions
- NAV 933,129.87 IDR; two backed positions: AAPL buy 142,113.82 IDR ≈15.23% NAV, GLD sell 142,395.23 IDR ≈15.26% NAV. Both are covered by filled orders and current risk-approved records.
- Gross 284,509.04 IDR ≈30.49% NAV (≤100%); leverage 0.305 (≤2x); drawdown 6.69% (≤25%); 2 open positions (≤6). Kill switch false.
- `maxDailyLossPct` is configured at 0.05, but the snapshot has no current day-loss field — only per-order historical `dailyChangePct` snapshots. The 5% day-loss cap is NOT TESTABLE here and is not asserted; `net` -281.41 IDR is not a day-loss figure.

## Promotion gate
- FAIL: 16 of 17 risk-opening orders lack on-order promotion proof; only 2 of 28 orders carry `backingStrategy`/`strategyPromotedAt`. Risk approval passing does not substitute for the promotion gate.
- Six demoted strategy records carry nested `validation.refused` while `validation.result` reads `pass` — an internal data inconsistency, e.g. XOM buy `ord_mw1i3kdg001` attributed to demoted `XOM-trend-fast10-slow30`.
- Ledger holds 50 promotions and 2 demotions, all orderless; it does not close the on-order proof gap.

## Boundaries
- Enforced limits are exactly: 20% NAV per instrument, 100% NAV whole book, 2x leverage, 25% drawdown, 5% max day loss (not testable here), 6 positions, 20 trades/day, 20% NAV single order. No looser limit is implied.
- Live trading OFF, real capital OFF, external publishing OFF. Not a licensed broker or adviser.
