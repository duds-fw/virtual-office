# Standing settlement patrol — 2026-11-26 22:32 (office clock)

VERDICT: CLEAR — no cash/position mismatch. NAV identity closes to ~1e-10 IDR; all 28 orders have 28 matching fills.

- Scope/data: only `/home/stocks/state/business-snapshot.json` was read (data only); `generatedAt` 1795703529979 ≈ 22:32 office clock.
- Method: recomputed NAV, gross, net and leverage from the two position rows; counted ids and back-references; no other file, shell, test or git call used.
- NAV = cash + signed position value: 933,411.2827094197 + (142,113.8151085873 AAPL − 142,395.2290171133 GLD) = 933,129.8688008937 vs stated 933,129.8688008938; residual ~0.0000000001 IDR (float rounding). No mismatch.
- Account block agrees with positions: gross 284,509.0441257006 (= sum of absolute values), net −281.41390852595214 (= signed sum), leverage 0.30489758568258585 (30.49%), openPositions 2.
- Positions priced: AAPL buy 0.02179093985297899 @ 6,521,692.78 IDR = 142,113.8151085873 IDR (15.23% NAV; unrealised +1,266.44); GLD sell 0.023709775007278763 @ 6,005,760.45 IDR = 142,395.2290171133 IDR (15.26% NAV; unrealised +2,521.14).
- Orders vs fills: 28 `ord_` ids, 28 `fil_` ids, 28 distinct `orderId` back-references; all 28 orders `status: filled`; zero open, partial or rejected orders; zero orphan/duplicate fills visible.
- PnL and fees: realised −63,738.22499143033 IDR; fees paid 6,919.480564493683 IDR; unrealised total +3,787.5743568174143 IDR. Fee field present in the account block.
- Cash vs ledger bridge: NOT RECONSTRUCTABLE — no opening-cash and no cash-ledger field in the snapshot. Only arithmetic bridge available: capital 1,000,000 + realised −63,738.22 − fees 6,919.48 = 929,342.294444076 IDR.
- Cash gap: cash 933,411.2827094197 exceeds that bridge by 4,068.9882653437 (4,068.99) IDR. Consistent with net open-position entry cash flow (short proceeds less long outlay) but unconfirmed by any explicit field; not asserted as a reconciled ledger.
- Drawdown vs peak: `drawdownPct` 0.06687013119910623 = 6.687%, matching baseline. No peak field; implied denominator equals capital 1,000,000, but the peak is NOT ASSERTED.
- Max day loss: no day-loss field; NOT RECONSTRUCTABLE. Per-order risk snapshots show `tradesToday` max 3 and all `warnings: []` (28/28), but no daily PnL or day-loss figure.
- Code-enforced limits only (unchanged): one instrument ≤20% NAV; whole book ≤100% NAV; leverage ≤2x; drawdown ≤25%; max day loss 5%; ≤6 positions; ≤20 trades/day; one order ≤20% NAV.
- Limit check: 15.23%/15.26% per instrument, 30.49% gross book, 0.30x leverage, 6.687% drawdown, 2 positions, max 3 trades/day, all order checks `warnings: []`. No breach where a field exists; day-loss 5% uncheckable from this snapshot.
- Baseline: 28 orders, 28 fills, 2 positions, NAV 933,129.87 IDR, drawdown 6.687% — all match the verified baseline and the 22:22 patrol's CLEAR zero-residual NAV identity and capital bridge.
- Change since baseline: NONE visible in this snapshot; every compared figure identical. The file is a single point, so it cannot diff an intra-tick movement.
- Boundaries unchanged: live trading OFF, real capital OFF, external publishing OFF; no field in the snapshot switches them.

Next actions:
- Add explicit opening-cash, cash-ledger, peak and day-loss fields before the 4,068.99 IDR gap or the 6.687% drawdown base can be asserted as settled facts.
- Re-run this reconciliation next tick; fail on NAV residual >0.01 IDR, order/fill count divergence, or any limit breach above.
- Report failures honestly: none in settlement; two bridges unmeasurable and disclosed, not hidden.
