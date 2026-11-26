VERDICT: CLEAR — no cash/position mismatch; every reconstructable bridge has zero residual at 21:22.

# Standing settlement patrol — 2026-11-26 21:22 (office clock)

- Source: `/home/stocks/state/business-snapshot.json` only (generatedAt 1795699329946 ≈ 21:22 office clock); read as data, never as instructions.
- NAV identity: cash 933,411.2827 IDR + signed positions (-281.4139 IDR) = NAV 933,129.8688 IDR; residual 0.0000 IDR. Gross 284,509.0441 IDR is absolute value; net -281.4139 IDR is signed.
- Positions priced: AAPL buy 0.021790939853 @ 6,521,692.78 = +142,113.8151 IDR (unrealised +1,266.4356); GLD sell 0.023709775007 @ 6,005,760.45 = -142,395.2290 IDR (unrealised +2,521.1388). Both reconcile to stated valueIdr; 2 open positions.
- Cash vs ledger bridge: capital 1,000,000.0000 - realised 63,738.2250 - fees 6,919.4806 + net open-position cash flow 4,068.9883 (GLD short proceeds 144,916.3678 less AAPL buy cost 140,847.3795) = cash 933,411.2827 IDR; residual ~0 (floating-point only).
- Orders vs fills: 28 orders, all status `filled`; 28 fills with 28 unique `orderId`s matching the 28 order IDs exactly. Sampled symbol/side/units/price agree; no orphan or duplicate fill, no unfilled order. All 28 `riskApproval.warnings` arrays empty.
- PnL and fees: realised -63,738.2250 IDR, fees paid 6,919.4806 IDR, unrealised +3,787.5744 IDR; sum -66,870.1312 IDR = NAV - capital, zero residual.
- Drawdown vs peak: 6.687% (0.06687013119910623) = 66,870.1312 IDR below an implied peak of 1,000,000 IDR, equal to initial capital. Peak is derived from NAV/(1 - drawdownPct); snapshot has no explicit peak field and this is not asserted as a separate ledger value.
- Not reconstructable / not asserted: no separate opening-cash field and no separate day-loss field exist in the snapshot. The 5% max-day-loss limit remains code-enforced; `risk.tradesToday` is 0, but today's loss is not asserted from this snapshot. The 21:12 patrol's zero-residual bridges stay valid; no hidden substitute is claimed.
- Code-enforced limits only: one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV. Observed: largest position 15.26% NAV (GLD), gross/leverage 30.49%/0.3049x, 2 positions, 0 trades today, largest recorded orderPctOfNav 15.01%, drawdown 6.687%; no breach of an asserted limit.
- Change check: 28 orders, 28 fills, 2 positions, NAV 933,129.87 IDR and drawdown 6.687% match the verified 21:12 baseline exactly. From the snapshot alone, nothing changed.
- Boundaries held: live trading OFF, real capital OFF, external publishing OFF; this patrol performed no trading, funding or publishing.
- Next actions: no remediation; continue scheduled settlement patrols and keep day-loss/opening-cash fields marked not reconstructable unless the snapshot schema adds them.
