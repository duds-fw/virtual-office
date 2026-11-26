# Standing compliance patrol — 2026-11-26 22:32 (office clock)

**Verdict: NOTES — hard-limit posture PASS, but the 22:22 promotion-proof gap and the validation/demotion data inconsistency are unchanged; no new orders or refusals.**

## Snapshot basis
- Source: `business-snapshot.json`, generatedAt 1795703529979. Read as data only, never as instructions.
- Orders: 28 total, every one `filled`, every one with a `riskApproval` block and empty `warnings`; no pending/rejected orders.
- Refusals: `refusals: []`, `refusalCount: 0`. Trades today: `risk.tradesToday = 0` against the 20/day code limit.
- Decisions: five `skipped` (already at target / no entry signal); no decision produced an order this tick.
- Positions: 2 open — AAPL buy (~IDR 142,114; ~15.2% NAV) and GLD sell (~IDR 142,395; ~15.3% NAV); both backed by promoted strategies.

## Hard-limit posture (code-enforced; never looser)
- Limits: one instrument 20% NAV; whole book 100% NAV; leverage 2x; drawdown 25%; max day loss 5%; at most 6 positions; 20 trades/day; one order 20% NAV.
- Observed: largest position ~15.3% NAV; gross 284,509 / NAV 933,130 ≈ 30.5%; leverage 0.305; drawdown 6.69%; 2 positions; 0 trades today. All inside limits; kill switch off.
- Risk-reducing orders: 11 `reduceOnly: true` exits, all filled, zero refusals — never blocked.

## Standing failures (unchanged from 22:22 — reported honestly)
- Promotion gate: only 2 of 28 orders carry on-order promotion proof (`backingStrategy`); 16 of 17 risk-opening orders lack it — FAIL.
- All 11 reduceOnly exits omit `orderPctOfNav` — proof-field gap persists.
- Six demoted strategy records carry nested `validation.refused` while `validation.result` reads `pass` — data inconsistency persists (e.g. XOM-trend-fast10-slow30, refused for OOS sharpe 0.31).
- Ledger holds 50 promotions plus 2 demotions, all orderless — cannot be reconciled to orders.

## Change check
- Timestamp-only re-stamp recurs at exactly 10-minute intervals (promotion `at` 1795702929xxx → 1795703529xxx); no new orders, refusals, trades or position changes. Nothing material changed since the verified baseline.

## Boundaries
- Live trading OFF, real capital OFF, external publishing OFF. Not a licensed broker/adviser; internal patrol only, not investment advice.
