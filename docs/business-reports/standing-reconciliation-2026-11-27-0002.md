# Standing settlement patrol — 2026-11-27 00:02 (office clock)

VERDICT: CLEAR — no cash/position mismatch; NAV identity closes with zero residual and all 28 fills pair 1:1 to orders.
- Source: `/home/stocks/state/business-snapshot.json` (snapshot date 2026-11-26, generatedAt 1795708929989), read as data only. All amounts below are IDR.
- Cash/position mismatch: none. NAV = cash + signed position value = 933,411.2827094197 + (−281.41390852595214) = 933,129.8688008938; residual 0.0000000000.
- Positions priced (2): AAPL buy 0.02179093985297899 × 6,521,692.78 = +142,113.81510858733; GLD sell 0.023709775007278763 × 6,005,760.45 = −142,395.22901711328.
- Gross = |+142,113.8151| + |−142,395.2290| = 284,509.0441257006 (30.49% NAV); net = signed sum = −281.41390852595214; leverage 0.3049; openPositions 2.
- Cash vs ledger bridge: the snapshot has no opening-cash field and no cash-ledger field. This bridge is NOT RECONSTRUCTABLE and is not asserted; only the identity above is checkable.
- Capital bridge (explicit fields only): capital 1,000,000 + realisedPnl (−63,738.22499143033) − feesPaid (6,919.480564493683) + unrealised (+3,787.57435681741) = NAV 933,129.8688008938 — exact.
- The 4,068.99 IDR cash/capital gap: cash 933,411.28 − (capital + realised − fees) 929,342.29 = +4,068.99, decomposed as unrealised (+3,787.57) − signed position value (−281.41) = +4,068.99 (subtracting a negative). Consistent with net open-position entry cash flow, unconfirmed by any explicit field.
- Orders vs fills: 28 orders, 28 fills; every fill orderId matches an order, every order status is "filled", no orphans, no duplicates; units, price, side and symbol agree pair by pair.
- Labeling inconsistency only: all 28 fills carry `currency: "USD"` while the amounts are `priceIdr`; every amount still reconciles in IDR. This is not a settlement mismatch.
- PnL and fees: realised −63,738.22, fees paid 6,919.48, unrealised +3,787.57 (AAPL +1,266.44; GLD +2,521.14).
- Drawdown: 6.687% (snapshot field), inside the 25% code limit. No peak field, so peak-to-trough is NOT RECONSTRUCTABLE; no day-loss field, so the 5% day-loss check is NOT ASSERTED (risk.tradesToday = 0).
- Code-enforced limits only, no looser reading: one instrument ≤20% NAV; whole book ≤100% NAV; leverage ≤2x; drawdown ≤25%; max day loss 5%; at most 6 positions; 20 trades/day; one order ≤20% NAV.
- Change since last patrol: the snapshot has no prior-state or diff field. Every patrol metric equals the verified 23:52 baseline (28 orders/28 fills, 2 positions, NAV 933,129.87, drawdown 6.687%, gross 30.49% NAV); no change is evidenced from the snapshot alone.
- Failures: none in the settlement and cash checks. Unverifiable items are named above rather than hidden.
- Next actions: correct the per-fill currency label to IDR; add explicit opening-cash, cash-ledger, peak and day-loss fields so both bridges can be asserted; no settlement action this tick.
- Boundaries (patrol mandate, not snapshot fields): live trading OFF, real capital OFF, external publishing OFF. No trades, state writes or publishing performed.
