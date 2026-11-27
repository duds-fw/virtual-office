# Standing compliance patrol — 2026-11-27 08:22 (office clock, Asia/Jakarta)

Lane: Compliance · Owner: broker_dealer_compliance

Written by the orchestrator. This report covers the snapshot generated at generatedAt 1795742530177, approximately 30 minutes after the 08:03 patrol. No new orders or fills have been recorded in this window.

**Order and refusal status.** 28 orders, all `filled`; no pending, cancelled or rejected. `refusals` is empty and `refusalCount` is 0. All 28 carry `riskApproval` with empty `warnings`; no order was blocked for risk. Sizing: largest order 152,374.02 IDR (15.0135% NAV) under the 20% single-order cap; smallest 5,070.14 IDR above the 5,000 IDR floor.

**Orphan exit orders verified.** Four orders carry the reason `orphan exit: strategy "…" is not promoted` — `ord_mwe95qen001` (NVDA), `ord_mwe95qfj003` (GLD), `ord_mwk6t684001` (XOM) and `ord_mwq1q9c9009` (IWM). All have `postPositionPctOfNav` of 0 and are flagged `reduceOnly` (IWM has empty field): they are closes of previously promoted positions, not risk-increasing openings. No violation.

**Promotion evidence gap.** Two of 28 orders carry typed `riskApproval.backingStrategy` (`ord_mwu2xtwj001` and `ord_mwn41qbt001`). Of 17 risk-opening orders, one carries typed evidence; 16 name their rule in free text only. This auditability gap is unchanged from the earlier review — the registry rewrites `promotedAt` on every re-promotion and the 500-entry history caps coverage.

**One-line report.** No violation: all 28 orders carried complete approvals inside every limit, the four "orphan exit" orders are verified risk-reducing closes (post-position 0, `reduceOnly`) rather than unbacked entries, and the real gap is that 16 of 17 risk-opening orders carry only free-text promotion evidence.

--- 

*Standing compliance patrol by the orchestrator. No file other than this report and the six 08:22 standing patrols was written; no order was placed; no limit was changed; no strategy status was altered.*