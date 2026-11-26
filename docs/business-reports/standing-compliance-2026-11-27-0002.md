# Standing compliance patrol — 2026-11-27 00:02 (office clock)

VERDICT: Hard-limit posture PASS; promotion-proof completeness FAIL — unchanged from the 23:52 patrol.

- No order or refusal worth noting: 0 refusals (`refusalCount: 0`); the ledger still holds 28 orders, all `filled`, each with `riskApproval` and empty `warnings`. Latest order `createdAt` remains 1795487567779.
- Orders today vs 20/day cap: `risk.tradesToday: 0`, well under the code-enforced 20 trades/day limit. Five decisions are all `skipped` (already at target / no entry signal) — unchanged.
- Risk approval on orders: present on all 28, but proof is incomplete — only 2 of 28 orders carry on-order promotion proof; 16 of 17 risk-opening orders lack it.
- Risk-reducing orders: 11 `reduceOnly` exits are all filled with empty warnings, i.e. never blocked; all omit `orderPctOfNav`, a measurement/proof gap, not a limit breach.
- Promotion gate: 6 demoted strategy records still carry nested promotion refusals while `validation.result` reads `pass` (data inconsistency), e.g. the XOM buy on `XOM-trend-fast10-slow30`.
- Promotion ledger: 50 promotions plus 2 demotions, all orderless; entries keep repeating in the ~10-minute timestamp-only re-stamp cycle with no new order or fill.
- Largest single order: `ord_mw0eheuq001` GLD buy, a `reduceOnly` exit, 152,374.02 IDR ≈16.33% NAV — under the 20% one-order cap.
- Separate, much smaller GLD sell: `ord_mwu2xtwj001`, 5,070.14 IDR (0.54% NAV) — a different order, not the figure above.
- Backed positions: 2 open (`AAPL` buy ≈142,113.82 IDR, `GLD` sell ≈142,395.23 IDR), each ≈15% NAV, under the 20% single-instrument cap.
- Whole-book exposure: gross ≈284,509.04 IDR (~30.5% NAV), leverage 0.305x, drawdown 6.69% — all inside 100% NAV, 2x and 25% drawdown caps.
- Day-loss limit: `maxDailyLossPct` is configured at 0.05, but the snapshot has NO current day-loss field (only per-order historical `dailyChangePct` snapshots). The 5% cap is NOT TESTABLE / not asserted; `net` (-281.41 IDR) is not a day-loss figure.
- Change check from snapshot only: `generatedAt` advanced to 1795708929989 and promotion timestamps re-stamped; orders, fills, refusals, risk state and positions are unchanged. No substantive change.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF; not a licensed broker or adviser.
- Code-enforced limits only: 20% NAV per instrument, 100% NAV whole book, 2x leverage, 25% drawdown, 5% max day loss, at most 6 positions, 20 trades/day, 20% NAV per order.
- Open failure carried forward: promotion proof is not joined to orders — the FAIL stands until on-order proof and the demotion/validation inconsistency are reconciled.
