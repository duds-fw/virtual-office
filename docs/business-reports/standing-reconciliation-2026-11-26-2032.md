# Standing settlement patrol — 2026-11-26 20:32 (office clock)

VERDICT: CLEAN — no cash/position mismatch; every recomputable settlement bridge reconciles to zero residual.

Scope: `state/business-snapshot.json` (date 2026-11-26, generatedAt 1795696329964), read as data only. Patrol = settlement and cash integrity. Boundaries: live trading OFF, real capital OFF, external publishing OFF.

- NAV bridge: cash 933,411.28 + signed positions (AAPL buy +142,113.82; GLD sell −142,395.23 = −281.41) = 933,129.87 IDR = reported NAV. Residual ≈ 0 IDR (floating-point only).
- Net/gross: net −281.41 IDR equals the signed position value; gross 284,509.04 IDR equals the sum of absolute position values. Both reconcile.
- Positions priced: AAPL 0.021791 × 6,521,692.78 = 142,113.82; GLD 0.023710 × 6,005,760.45 = 142,395.23 — both match `valueIdr`; 2 open positions = `openPositions`.
- Cash vs ledger: cash 933,411.28 IDR; realized PnL −63,738.22 IDR; fees paid 6,919.48 IDR. The snapshot has no opening-cash/cash-flow ledger field, so an independent opening-balance residual is not reconstructable from this data; the cash↔NAV leg (cash minus short position value) reconciles to zero and is not contradictory. Unrealised on the open book +3,787.57 IDR (AAPL +1,266.44, GLD +2,521.14).
- Orders vs fills: 28 orders, all `status: filled`; 28 fills, each with a distinct `orderId`. All 28 order IDs map 1:1 onto the 28 fill `orderId` values; no orphan, duplicate, pending, rejected or cancelled order.
- PnL and fees: realized −63,738.22 IDR; fees paid 6,919.48 IDR; unrealised +3,787.57 IDR. No PnL or fee field absent.
- Drawdown vs peak: drawdownPct 0.06687 = (1,000,000 − 933,129.87) / 1,000,000; peak = initial capital 1,000,000 IDR. Matches verified 6.687%.
- Limits (code-enforced, `risk.limits`): one instrument 20% NAV, whole book 100% NAV, leverage 2×, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV. Observed: leverage 0.305×, gross 30.5% NAV, largest position 15.2% NAV, drawdown 6.687%, 2/6 positions, 0/20 trades today — all inside limits; killSwitch false.
- Change vs baseline: none from the snapshot — 28 orders / 28 fills, 2 positions, NAV 933,129.87 IDR and drawdown 6.687% are identical to the verified 20:22 patrol (CLEAN, zero-residual bridges).

Next actions: none required; no mismatch to escalate. Continue the standing patrol and hold live trading OFF, real capital OFF, external publishing OFF.
