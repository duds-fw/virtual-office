# Standing compliance patrol — 2026-11-26 19:52 (office clock)

Verdict: UNCHANGED from 19:42 — hard-limit posture PASS; promotion-proof completeness FAIL (16 of 17 risk-opening orders lack on-order promotion proof; all 11 reduceOnly exits omit orderPctOfNav).

Source: /home/stocks/state/business-snapshot.json (date 2026-11-26, generatedAt 1795693929945), read as data only.

Orders and refusals
- 28 orders, all status "filled", all 28 carrying a riskApproval block.
- refusals = [], refusalCount = 0; risk.tradesToday = 0 against the 20/day cap.
- No new order or refusal worth noting this tick. Only unusual historical reason: ord_mwq1q9c9009, an "orphan exit" of an unpromoted IWM strategy — filled as risk-reducing, not blocked.

Risk approval and risk-reducing orders
- 28/28 orders have riskApproval with warnings []; no blocked or rejected status anywhere.
- 11 reduceOnly exits identified; all filled, none refused or blocked — correct posture.

Promotion gate
- promotions list holds QA re-validations, so promotion records exist.
- On-order proof (backingStrategy / top-level strategyId + strategyPromotedAt) appears on only 2 of 28 orders: one risk-opening order and one reduceOnly exit.
- Therefore 16 of 17 risk-opening orders still lack on-order promotion proof — FAIL, unchanged.
- All 11 reduceOnly exits omit orderPctOfNav from riskApproval.measured — unchanged.

Backed positions and exposure
- 2 open: AAPL buy 142,113.82 IDR (~15.2% NAV), GLD sell 142,395.23 IDR (~15.3% NAV); both trace to promoted strategies.
- NAV 933,129.87 IDR; cash 933,411.28 IDR; gross 284,509.04 IDR (~30.5% NAV); leverage 0.305; drawdown 6.69%; realizedPnl -63,738.22 IDR.

Hard limits (code-enforced; no looser interpretation)
- One instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV.
- Observed: max position ~15.3%, gross ~30.5%, leverage 0.305, drawdown 6.69%, 2/6 positions, 0/20 trades — PASS. killSwitch false.

Boundaries and change assessment
- Live trading OFF, real capital OFF, external publishing OFF; paper-only, not a licensed broker or adviser.
- From the snapshot alone nothing changed since 19:42: hard-limit PASS and the same proof-completeness FAIL both persist; the gap is reported, not cleared.
