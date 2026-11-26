# Standing compliance patrol — 2026-11-27 00:32 (office clock)

**Verdict:** CLEAR on snapshot-enforced limits checked; 5% max daily loss NOT TESTABLE from snapshot (no current day-loss field). No material change from verified baseline.

| Check | Result |
|---|---|
| Refusals | 0 (`refusals: []`) |
| Orders today vs 20/day | 0 trades today; 28 orders total in snapshot, all `filled`, all with `riskApproval` and empty `warnings` |
| Risk approval on orders | Present on all 28; 2/28 carry `backingStrategy`; 16/17 risk-opening orders lack on-order promotion proof (baseline) |
| Risk-reducing exits | 11 `reduceOnly` exits all filled; all omit `orderPctOfNav`; risk-reducing orders never blocked (baseline) |
| Positions / exposure | 2 open: AAPL buy ≈142,113.82 IDR, GLD sell ≈142,395.23 IDR (~15% NAV each); gross 284,509.04 IDR (30.49% NAV), leverage 0.3049x, drawdown 6.687% |
| Largest order | `ord_mw0eheuq001` GLD buy `reduceOnly` 152,374.02 IDR ≈16.33% NAV (<20% cap). Separate `ord_mwu2xtwj001` GLD sell 5,070.14 IDR (0.54% NAV) — different orders, not conflated |
| Promotion gate / ledger | 16/17 risk-opening orders lack on-order promotion proof; 6 demoted strategy records have nested `validation.refused` while `validation.result` reads pass. Ledger 50 promotions + 2 demotions, all orderless (baseline) |
| Day-loss cap (5%) | **NOT TESTABLE / NOT ASSERTED** — `maxDailyLossPct: 0.05` configured but snapshot has no current day-loss field (only per-order historical `dailyChangePct`). `net` −281.41 IDR is not a day-loss figure; no day-loss % reported |

**Code-enforced limits (snapshot):** max position 20% NAV, gross 100% NAV, leverage 2x, drawdown 25%, max day loss 5% (configured, untestable here), max open positions 6, 20 trades/day, max order 20% NAV. Observed values within testable limits.

**Boundaries:** live trading OFF, real capital OFF, external publishing OFF; not a licensed broker/adviser. Report is snapshot-only; failures reported honestly.

**Change from snapshot:** none detected vs verified baseline; timestamp-only re-stamp cycle ~10 min, no new orders; latest order `createdAt` remains 1795487567779. `generatedAt` 1795710729949.