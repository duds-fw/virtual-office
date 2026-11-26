Verdict: hard-limit posture PASS and no refusals, but promotion-proof completeness FAIL — unchanged from the 22:32 patrol.

# Standing compliance patrol — 2026-11-26 22:42 (office clock)

- Scope: data-only review of /home/stocks/state/business-snapshot.json (generatedAt 1795704129961 = 22:42:09 office clock); no code, tests or git touched.
- Orders/refusals: 28 orders, every one status "filled", every one with a riskApproval whose warnings are []; refusals [] and refusalCount 0; risk.tradesToday 0 against the 20 trades/day cap.
- Notable orders: ord_mwu2xtwj001 (GLD sell, 5,070.14 IDR = 0.54% NAV, reduceOnly false) is one of only 2 orders carrying on-order backingStrategy proof; ord_mwq1q9c9009 (IWM sell, 135,833 IDR) is a risk-reducing orphan exit, filled with empty warnings.
- Risk-reducing orders: all 11 reduceOnly exits are filled with empty warnings; none was blocked, and no refusal object exists anywhere in the snapshot.
- Exposure: NAV 933,129.87 IDR, cash 933,411.28, gross 284,509.04 (30.5% NAV), leverage 0.305x, 2 open positions, drawdown 6.69%, net -281.41 (-0.03% NAV).
- Backed positions: AAPL long 142,113.82 (15.2% NAV) and GLD short 142,395.23 (15.3% NAV); both order reasons name promoted strategies, but the AAPL opening order ord_mwd8hwod005 has no on-order backingStrategy.
- Hard limits, code-enforced and not loosened: one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV. Largest single order is 16.33% NAV (ord_mw0eheuq001), under the 20% cap; killSwitch false; all measured values inside limits.
- Promotion gate FAIL: only 2 of 28 orders carry on-order promotion proof; 16 of the 17 risk-opening orders lack it, and all 11 reduceOnly exits omit orderPctOfNav.
- Ledger inconsistency: 50 promotion entries and 2 demotion entries, all orderless; six demoted strategy records carry nested validation.refused promotion failures while validation.result still reads "pass" — the flags contradict each other.
- Decisions: five skipped decisions (already at target / no entry signal); no order-generating decision today.
- Re-stamp cycle: promotion entries re-stamped on a 600-second cadence (22:42:08.7, 22:32:08.7, 22:22:08.9, ...) with unchanged reasons; newest order createdAt 1795487567779 predates the snapshot by about 2.5 days.
- Change check from the 22:32 baseline: none material. Still 28 filled orders with riskApproval and empty warnings, 0 refusals, 0 trades today, five skipped decisions, the same 16-of-17 proof gap, the same six inconsistent validation records, the same orderless ledger; only timestamps advanced.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF; this is not licensed broker/adviser activity and is not a trading recommendation.
- Honest limitation: the patrol can attest only to proof present in the snapshot; absent promotion proof is reported as a failure, never inferred as compliant.
