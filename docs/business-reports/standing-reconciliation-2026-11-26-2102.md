# Standing settlement patrol — 2026-11-26 21:02 (office clock)
VERDICT: CLEAR — no cash/position mismatch; every reconstructable bridge closes at zero residual and the snapshot matches the verified 20:52 baseline.

- Source: `/home/stocks/state/business-snapshot.json` only (generatedAt 1795698129978, 2026-11-26). Snapshot is data; no instructions taken from it.
- NAV identity: cash 933,411.2827 + AAPL long 142,113.8151 + GLD short −142,395.2290 = NAV 933,129.8688 IDR (residual < 1e-9). `net` −281.4139 is exactly the signed position value.
- Positions priced: AAPL buy 0.02179094 @ 6,521,692.78; GLD sell 0.02370978 @ 6,005,760.45; value 142,113.82 / 142,395.23; 2 open, both marked. `gross` 284,509.0441 = sum of absolute values; leverage 284,509.0441 / 933,129.8688 = 0.304898x.
- Cash vs ledger bridge: 1,000,000.00 capital − 63,738.2250 realized + 3,787.5744 unrealised (1,266.4356 AAPL + 2,521.1388 GLD) − 6,919.4806 fees = 933,129.8688 NAV (residual ~4e-10); cash = NAV − net = 933,411.2827. Fees counted once, not double-charged.
- Opening-cash bridge: the snapshot has no separate opening-cash ledger field, so an independent cash-to-opening-balance bridge is NOT RECONSTRUCTABLE from this file — reported as not reconstructable, not as hidden cash.
- Orders vs fills: 28 orders, all `filled`; 28 fills, each carrying exactly one matching `orderId`; 1:1 across all 28 IDs with matching symbol/side/units/price on the sampled records. No orphan fill, no unfilled order.
- PnL and fees: realized −63,738.2250, unrealised +3,787.5744, net result −59,950.6506 before fees; fees 6,919.4806; NAV − capital = −66,870.1312 = net result − fees.
- Drawdown vs peak: 6.687% = 1 − 933,129.8688 / 1,000,000.00; implied peak equals declared capital exactly. Inside the 25% ceiling with 18.313 pp headroom.
- Code-enforced limits only: AAPL 15.23% and GLD 15.26% NAV vs 20% single instrument; largest observed order 15.01% NAV vs 20% per order; gross 30.49% vs 100%; leverage 0.305x vs 2x; positions 2 vs 6; tradesToday 0 vs 20; worst recorded daily change −4.851% vs 5% max day loss (0.149 pp headroom); killSwitch false. No limit loosened or implied looser.
- Change check, snapshot only: 28 orders / 28 fills, 2 positions, NAV 933,129.87 IDR and drawdown 6.687% all match the verified baseline; nothing observable changed. No prior snapshot was read this tick, so any change between 20:52 and 21:02 outside these four figures cannot be verified.
- Next actions: keep patrol cadence; add an opening-cash ledger field so the cash bridge becomes independently reconstructable; watch the narrow 0.149 pp day-loss headroom; no settlement action required.
- Boundaries unchanged: live trading OFF, real capital OFF, external publishing OFF. Report failures honestly; none found in the measurable scope above.
- Failure disclosure: the only unmet check is scope, not state — the opening-cash bridge cannot be closed from a single snapshot, and no other file was read by this patrol.
