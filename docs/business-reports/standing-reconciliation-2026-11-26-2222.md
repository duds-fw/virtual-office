# Standing settlement patrol — 2026-11-26 22:22 (office clock)

VERDICT: CLEAR — no cash/position mismatch; the NAV identity and capital bridge both close to zero residual.

- Scope: `/home/stocks/state/business-snapshot.json` only (generatedAt 1795702929950, 14:22 UTC / 22:22 office clock), read as data. Verified baseline: 22:12 patrol CLEAR, 28 orders / 28 fills, 2 positions, NAV 933,129.87 IDR, drawdown 6.687%.
- Change check: nothing changed in the snapshot's reported figures — NAV 933,129.8688, cash 933,411.2827, gross 284,509.0441, net −281.4139, leverage 0.304898, realizedPnl −63,738.2250, feesPaid 6,919.4806, drawdownPct 0.066870, openPositions 2, 28/28 orders/fills — all match the verified baseline.

## NAV = cash + signed position value

- Cash 933,411.282709 IDR + AAPL long 142,113.815109 IDR − GLD short 142,395.229017 IDR = 933,129.868801 IDR; residual 0.000000 IDR against `account.nav` 933,129.868801. No mismatch.
- Positions priced: AAPL buy 0.02179094 units @ 6,521,692.78 IDR → 142,113.82 IDR, unrealised +1,266.44; GLD sell 0.02370978 units @ 6,005,760.45 → 142,395.23 IDR, unrealised +2,521.14. `openPositions` = 2 and the positions array has 2 entries.

## Cash vs ledger bridge

- Not reconstructable/not asserted: the snapshot has no opening-cash field and no cash-ledger field. Stated openly, not hidden; no ledger balance is claimed.
- Cash − capital = −66,588.7173 IDR. Cash − (capital + realizedPnl − feesPaid) = +4,068.99 IDR; its magnitude equals |signed position value − total unrealised| = |−281.41 − 3,787.57| = 4,068.99 IDR — consistent with net open-position entry cash flow, but unconfirmed by any explicit field.
- Independent zero-residual check: capital + realizedPnl + unrealised − feesPaid = 1,000,000 − 63,738.2250 + 3,787.5744 − 6,919.4806 = 933,129.8688 IDR = NAV (residual < 0.000001 IDR).

## Orders vs fills

- 28 order records, all `"status": "filled"`; 28 fill records; each fill `orderId` maps to one of the 28 order ids, with no duplicate or unmatched pair observed.
- Per-fill cash movement not reconstructable: fills carry units, priceIdr and at, not a cash/ledger delta.

## PnL, fees, drawdown, limits

- Realized PnL −63,738.22 IDR, fees paid 6,919.48 IDR, unrealised +3,787.57 IDR; NAV − capital = −66,870.13 IDR matches their sum to the displayed precision.
- drawdownPct 0.06687013 = 6.687% (< 25% limit). Peak is not a field: the peak IDR value is not reconstructable/not asserted, so this is the reported percentage, not a recomputation.
- No day-loss field: maxDailyLossPct 0.05 is the 5% limit, not an observed loss; today's loss is not asserted. `risk.tradesToday` = 0 (< 20/day).
- Code-enforced limits, unloosened: one instrument ≤ 20% NAV (largest here 142,395.23 / 933,129.87 = 15.26%), whole book ≤ 100% NAV, leverage ≤ 2x (0.304898), drawdown ≤ 25%, day loss ≤ 5%, ≤ 6 positions (2), ≤ 20 trades/day (0), one order ≤ 20% NAV (per-order notional not recomputed from the snapshot — not asserted).
- `risk.killSwitch` false in the snapshot; standing boundaries remain live trading OFF, real capital OFF, external publishing OFF.

## Next actions

- Re-run both zero-residual identities next tick; any non-zero residual or drift from 28/28 orders/fills is a mismatch to report.
- Ask the state owner for explicit opening-cash, cash-ledger, peak and day-loss fields so the open bridges become assertable; do not infer them from this snapshot.
