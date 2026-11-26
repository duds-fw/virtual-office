# Standing settlement patrol — 2026-11-26 23:02 (office clock)

VERDICT: CLEAR — NAV identity closes at zero residual, 28 orders map 1:1 to 28 fills, and no cash/position mismatch is visible.

- Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-26, `generatedAt` 1795705329980); read as data only.

- NAV = cash + signed position value: 933,411.2827094197 + (142,113.81510858733 AAPL buy − 142,395.22901711328 GLD sell) = 933,129.8688008938 IDR, i.e. zero residual against reported NAV; signed value −281.41390852595 equals reported `net`.

- Cash/position mismatch: none. Gross 284,509.0441257006 IDR = |AAPL| + |GLD|; `openPositions` = 2.

- Positions priced: AAPL 0.02179093985297899 × 6,521,692.78 = 142,113.81510858733 IDR (unrealised +1,266.4356006336873); GLD sell 0.023709775007278763 × 6,005,760.45 = 142,395.22901711328 IDR (unrealised +2,521.138756183727). Total unrealised +3,787.57435681741 IDR.

- Orders vs fills: 28 order IDs, all `"status": "filled"`; 28 fill IDs with 28 distinct matching `orderId` references — no orphan, duplicate, partial or unfilled order.

- PnL and fees: `realizedPnl` −63,738.22499143033 IDR; `feesPaid` 6,919.480564493683 IDR. No per-fill fee field, so fee attribution cannot be reconstructed.

- Capital bridge: capital 1,000,000 + realized −63,738.22499143033 − fees 6,919.480564493683 = 929,342.294444076 IDR; cash exceeds this by 4,068.9882653437 IDR. That gap decomposes exactly as unrealised +3,787.57435681741 − signed position value (−281.41390852595) = +4,068.98826534370, consistent with net open-position entry cash flow, but unconfirmed by any explicit field.

- Not reconstructable / not asserted: no opening-cash field; no cash-ledger field; no peak field; no day-loss field. The reported drawdown is consistent with loss from the 1,000,000 capital figure, but true peak-to-trough drawdown and the 5% day-loss cap cannot be proven from this snapshot.

- Drawdown vs peak: `drawdownPct` 0.06687013119910623 = 6.687%; equals (1,000,000 − NAV) / 1,000,000; unchanged versus the 22:52 patrol; no separate peak value to cross-check.

- Code-enforced limits (`risk.limits`, unchanged): one instrument ≤20% NAV, whole book ≤100% NAV, leverage ≤2x, drawdown ≤25%, day loss ≤5%, at most 6 positions, 20 trades/day, one order ≤20% NAV. Observed leverage 0.30489758568258585, gross/NAV 30.49%, 2 open positions, `risk.tradesToday` 0, `killSwitch` false. No limit implied looser than these values.

- Change since the 22:52 patrol: none from snapshot alone — NAV 933,129.87 IDR, drawdown 6.687%, 28 orders / 28 fills, and 2 positions all match the verified baseline. No explicit before/after field exists; this comparison is against the stated baseline only.

- Boundaries: live trading OFF, real capital OFF, external publishing OFF. Patrol read and reported only; no order placed and no state mutated.

- Next actions: (1) add explicit opening-cash and cash-ledger fields so the 4,068.99 IDR bridge can be confirmed rather than inferred; (2) persist peak NAV and start-of-day loss fields so drawdown and day-loss caps become testable; (3) retain this reconciliation as the settlement regression baseline for the next snapshot.
