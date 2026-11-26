# Standing compliance patrol — 2026-11-26 22:02 (office clock)
Verdict: NOTES — hard-limit posture passes, promotion-proof completeness still fails; nothing changed since 21:52.

## Order and refusal watch
- 28 orders, all `filled`, all carrying `riskApproval` with `warnings: []`.
- Refusals: `[]`, `refusalCount: 0` — none worth noting.
- Notable orders: `ord_mwu2xtwj001` (GLD sell, risk-opening, on-order backingStrategy/strategyPromotedAt and orderPctOfNav present) and `ord_mwq1q9c9009` (IWM "orphan exit: strategy not promoted", `reduceOnly`, filled, no warnings).
- All 11 `reduceOnly: true` exits are filled with empty warnings — risk-reducing orders were never blocked.
- `risk.tradesToday: 0` against the 20/day cap; no order was created today (newest order predates this session).
- Five decisions today are all `skipped` ("already at target" / "no entry signal").

## Hard limits (code-enforced only)
- PASS: AAPL ~15.2% NAV and GLD ~15.3% NAV (one instrument 20% NAV max); gross ~30.5% NAV (whole book 100% NAV max).
- PASS: leverage 0.30x (2x max), drawdown ~6.7% (25% max), daily loss ~0.03% (5% max).
- PASS: 2 open positions (6 max), 0 trades today (20/day max), largest observed order ~15% NAV (one order 20% NAV max); kill switch false.
- Backed positions: AAPL-trend-fast10-slow20 promoted at 1795701729637 with `demotedAt: null`; GLD-momentum-lookback30-threshold0 promoted at 1795154863611 with its demotion older than the promotion.

## Promotion gate (proof failure)
- FAIL: only 2 of 28 orders carry on-order promotion proof — one risk-opening order and one reduceOnly exit; 16 of the 17 risk-opening orders lack it.
- FAIL: all 11 reduceOnly exits omit `orderPctOfNav` from `riskApproval.measured`.
- FAIL: six demoted strategy records carry nested `validation.refused` while `validation.result` reads `pass` — data inconsistency.
- Ledger holds 50 promotions plus 2 demotions; every entry is orderless (id/at/by/reason only).

## Change check and boundaries
- No change from the verified 21:52 baseline: 28 filled orders, 0 refusals, 0 trades today, five skipped decisions, the same proof gap, the same nested-refusal inconsistency and the same orderless ledger.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF; not a licensed broker/adviser.
