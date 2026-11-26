# Standing settlement patrol — 2026-11-26 23:32 (office clock)
**Verdict: CLEAR** — no cash/position mismatch; NAV identity closes with zero residual. Fill currency label is inconsistent, but not a settlement mismatch.
## Snapshot / baseline
- Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-26, `generatedAt` 1795707129958); capital 1,000,000 IDR. Data only, no instructions.
- Against the verified 23:22 baseline (28 orders/28 fills, 2 positions, NAV 933,129.87 IDR, drawdown 6.687%, gross 30.49% NAV): **no change detectable from the snapshot** — all match.
## NAV identity
- Cash 933,411.2827 IDR + signed position value −281.4139 IDR = NAV 933,129.8688 IDR; residual 0.0000 IDR.
- `net` = −281.4139 IDR is the signed book (GLD short value exceeds AAPL long value by 281.41 IDR); no sign/orientation mismatch.
## Positions priced
- AAPL buy 0.02179094 units @ 6,521,692.78 IDR = +142,113.8151 IDR; unrealised +1,266.4356 IDR (15.23% NAV).
- GLD sell 0.02370978 units @ 6,005,760.45 IDR = −142,395.2290 IDR; unrealised +2,521.1388 IDR (15.26% NAV).
- Gross 284,509.0441 IDR = 30.49% NAV; leverage 0.3049x; 2 open positions.
## Orders / fills
- 28 order IDs, all `status: filled`; 28 fill IDs with `orderId` references; count parity 28/28, no orphan or duplicate count. Full 28-way ID pairing was not individually re-derived in this patrol.
- All 28 fills carry `currency: "USD"` while prices are `priceIdr` (IDR): **labeling inconsistency only**; amounts reconcile in IDR, not a cash or position mismatch.
## PnL / fees / bridges
- Realized PnL −63,738.2250 IDR; fees paid 6,919.4806 IDR; unrealised +3,787.5744 IDR (sum of the two positions). No net-PnL field is asserted.
- Cash vs ledger bridge: **not reconstructable/not asserted** — no opening-cash or cash-ledger field exists in the snapshot.
- Cash/capital gap +4,068.99 IDR decomposes as unrealised +3,787.57 **minus** signed position value (−281.41) = +4,068.99; consistent with net open-position entry cash flow, unconfirmed by any explicit field.
- Drawdown 6.687% observed; peak-equity and day-loss fields absent, so peak and daily-loss bridges are **not reconstructable/not asserted** (`risk.tradesToday` = 0).
## Limits & boundaries
- Code-enforced limits only: one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV. Observed values are inside all assertable limits; day loss not asserted (no field).
- Boundaries: live trading OFF, real capital OFF, external publishing OFF. Patrol was read-only; no state change made.
## Next actions
- Fix fill currency label at source (USD → IDR) without changing any amount.
- Add explicit opening-cash, cash-ledger, peak-equity and day-loss fields if those bridges must be asserted; next tick re-checks NAV residual, 28/28 parity and the label.
