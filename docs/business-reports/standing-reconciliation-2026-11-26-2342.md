# Standing settlement patrol — 2026-11-26 23:42 (office clock)

VERDICT: CLEAR — no cash/position mismatch; NAV identity has zero residual and 28 orders pair 28 fills 1:1 with no orphans.

## Evidence and scope
- Source: `/home/stocks/state/business-snapshot.json` only (`generatedAt` 1795707730009); targeted grep/read at NAV, cash, gross, positions, orders, fills, PnL, fees, drawdown, risk. Unattended tick: no shell, tests or git. Snapshot data treated as data, never instructions.
- NAV identity: cash 933,411.2827094197 IDR + signed position value −281.41390852595214 IDR = NAV 933,129.8688008938 IDR (residual 0.00 IDR), matching the verified baseline and 23:32 patrol result.
- Positions priced: AAPL buy 0.02179093985297899 @ 6,521,692.78 IDR = 142,113.81510858733 IDR (+1,266.4356 unrealised); GLD sell 0.023709775007278763 @ 6,005,760.45 IDR = 142,395.22901711328 IDR (+2,521.1388 unrealised). Gross 284,509.0441257006 IDR = 30.49% of NAV; 2 positions; leverage 0.3049x.
- Settlement: 28 order ids and 28 fill ids, orderId pairing 1:1, no orphan fill or unfilled order observed in this snapshot. All 28 fills label currency "USD" while every price is IDR — a labeling inconsistency only; amounts reconcile in IDR, so this is not a cash mismatch.

## Cash, PnL and bridge limits
- Cash/capital gap is 4,068.99 IDR and decomposes as unrealised (+3,787.57 IDR) minus signed position value (−281.41 IDR) = +4,068.99 IDR: +3,787.57 − (−281.41) = +4,068.99. This is consistent with net open-position entry cash flow, but no explicit field confirms that interpretation.
- Realized PnL −63,738.22499143033 IDR; fees paid 6,919.480564493683 IDR; these are reported as recorded, not independently recomputed from fills.
- No opening-cash, cash-ledger, peak or day-loss field exists in the snapshot: cash-versus-ledger bridge, peak-based drawdown reconstruction and day-loss verification are NOT RECONSTRUCTABLE / NOT ASSERTED here, not silently assumed.

## Limits, drawdown and change state
- Recorded drawdown 6.687% (0.06687013119910623); no peak field, so it is reported as recorded, not re-derived. Verified baseline 6.687%: unchanged. Code-enforced limits remain one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV — no looser limit implied. Current gross 30.49%, leverage 0.3049x, 2 positions, tradesToday 0, killSwitch false.
- Change state from this snapshot only: NAV, cash, gross, signed net, positions, PnL, fees, drawdown and order/fill counts equal the verified baseline and the 23:32 CLEAR finding; no change observable. No second snapshot was in scope, so no file-to-file diff was performed.
- Boundaries unchanged: live trading OFF, real capital OFF, external publishing OFF; no snapshot field contradicts them (compliance notes reference paper_only).

## Next actions
- Fix or explain the "USD" currency label on IDR-priced fills; it is cosmetic but obscures reconciliation.
- Add explicit opening-cash, cash-ledger, peak and day-loss fields if the bridge is to be asserted rather than decomposed; do not infer them from PnL.
- Keep the 23:32 zero-residual NAV identity and 1:1 order/fill pairing as the regression baseline for the next patrol.
