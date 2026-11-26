# Standing settlement patrol — 2026-11-26 22:42 (office clock)

VERDICT: CLEAR — no cash/position mismatch; NAV identity closes at ~0 IDR residual and the 28-order / 28-fill set is intact.

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-26, `generatedAt` 1795704129961 ≈ 22:42:09 office clock). Read as data only.

## Settlement and cash

- NAV identity: cash 933,411.28 + AAPL 142,113.82 − GLD 142,395.23 = 933,129.87 IDR vs reported NAV 933,129.8688008938 IDR; residual ~0.0000 IDR.
- Cash/position mismatch: NONE. Signed position value is −281.41 IDR; gross 284,509.04 IDR = 142,113.82 + 142,395.23; leverage 0.3049x.
- Cash vs ledger bridge: capital 1,000,000 + realizedPnl −63,738.22 − feesPaid 6,919.48 = 929,342.29 IDR; cash 933,411.28 IDR; gap +4,068.99 IDR.
- That gap equals net entry cash flow implied by the open positions (GLD short entry 144,916.37 − AAPL long entry 140,847.38 = 4,068.99). There is no opening-cash or cash-ledger field: the bridge is NOT reconstructable from an explicit field and is NOT asserted as settled fact.

## Positions, orders and PnL

- Positions priced: 2. AAPL buy 0.02179094 × 6,521,692.78 = 142,113.82 IDR (unrealised +1,266.44); GLD sell 0.02370978 × 6,005,760.45 = 142,395.23 IDR (unrealised +2,521.14).
- Orders vs fills: 28 orders, all `filled`; 28 fills, 28 distinct `orderId` values matching the 28 order IDs one-to-one. No orphan, duplicate or unfilled order; `risk.tradesToday` 0.
- PnL and fees: realized −63,738.22, fees paid 6,919.48, unrealised +3,787.57 → combined −59,950.65 IDR. Realized loss + fees − unrealised = 66,870.13 = capital − NAV.
- Drawdown vs peak: reported 6.687% (0.06687013), consistent with the 66,870.13 IDR capital-to-NAV shortfall; capital 1,000,000 IDR is the only peak-like anchor. No peak/high-water field and no day-loss field: peak attribution and the daily-loss bridge are NOT reconstructable/not asserted.

## Baseline, limits, boundaries

- Change vs verified 22:32 baseline: NONE from this snapshot — 28 orders, 28 fills, 2 positions, NAV 933,129.87 IDR and drawdown 6.687% are unchanged; the snapshot is generated at this patrol's own clock.
- Code-enforced limits only: one instrument 20% NAV; whole book 100% NAV; leverage 2x; drawdown 25%; max day loss 5%; at most 6 positions; 20 trades/day; one order 20% NAV. Measured: largest position 15.26% NAV, gross 30.49% NAV, leverage 0.3049x — inside the caps. No looser limit is implied.
- Boundaries (standing, not snapshot-derived): live trading OFF, real capital OFF, external publishing OFF.
- Failures: none in the settlement identity or order/fill set. The opening-cash, cash-ledger and peak/day-loss bridges are unavailable, not hidden.
- Next actions: persist explicit opening-cash, cash-ledger and peak fields so the 4,068.99 IDR gap can be confirmed rather than inferred; re-run this identity check on the next snapshot; do not change limits or the tick budget.
