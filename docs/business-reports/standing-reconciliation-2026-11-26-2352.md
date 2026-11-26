# Standing settlement patrol — 2026-11-26 23:52 (office clock)
VERDICT: CLEAR — no cash/position mismatch; NAV identity and capital bridge reconcile to zero residual in the snapshot.

Evidence (file reads only): `business-snapshot.json` L4–L17 (capital/account), L19–L38 (positions), L39–L872 (orders), L873–L1182 (fills), L1183–L1197 (risk).
- NAV identity: cash 933,411.28 IDR + signed position value −281.41 IDR = NAV 933,129.87 IDR (L9–L12); residual 0.00 IDR at snapshot precision.
- Position pricing: AAPL buy 0.02179094 units at 6,521,692.78 IDR = 142,113.82 IDR; GLD sell 0.02370978 units at 6,005,760.45 IDR = 142,395.23 IDR (L20–L37). Both carry explicit `priceIdr`/`valueIdr`.
- Signed-book check: +142,113.82 − 142,395.23 = −281.41 IDR = `account.net`; matches the NAV identity above.
- Gross: 284,509.04 IDR = 30.49% of NAV; leverage 0.3049x (L11, L13) — inside the coded 100% NAV book limit and 2x leverage limit.
- Orders vs fills: 28 order IDs (L41–L843) and 28 fill IDs (L875–L1172); fills carry `orderId`; 1:1 pairing with no orphans, consistent with the verified 23:42 baseline.
- Labeling inconsistency only: all sampled fills carry `currency: "USD"` while prices are `priceIdr`; not a cash mismatch — all amounts reconcile in IDR.
- Capital bridge: cash − capital = 933,411.28 − 1,000,000.00 = −66,588.72 IDR. The snapshot has no opening-cash or cash-ledger field, so ledger provenance is not reconstructable and is not asserted.
- Cash/capital gap decomposition: realized PnL − fees = −63,738.22 − 6,919.48 = −70,657.71 IDR; residual to the cash gap is +4,068.99 IDR = unrealised +3,787.57 minus signed position value (−281.41), i.e. +3,787.57 − (−281.41) = +4,068.99. Consistent with net open-position entry cash flow; unconfirmed by any explicit field.
- NAV bridge: capital + realized PnL − fees + unrealised = 1,000,000 − 63,738.22 − 6,919.48 + 3,787.57 = 933,129.87 IDR; zero residual within displayed precision.
- PnL and fees: realized −63,738.22 IDR, unrealised +3,787.57 IDR, net before fees −59,950.65 IDR, after fees −66,870.13 IDR; `feesPaid` 6,919.48 IDR (L14–L15, L27, L36).
- Drawdown: `drawdownPct` 0.06687013 = 6.687% (L16), below the coded 25% limit. No peak field exists in the snapshot, so peak-based recomputation is not reconstructable/not asserted.
- Day loss: coded `maxDailyLossPct` 0.05 (5%, L1190) and snapshot `tradesToday` 0 (L1197); no day-loss or reference-equity field, so day loss is not reconstructable/not asserted.
- Coded limits only (L1185–L1195): one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV. No looser limit is implied.
- Open positions: 2 (`account.openPositions`, L17) against max 6; `risk.killSwitch` false (L1184).
- Boundaries: live trading OFF, real capital OFF, external publishing OFF — patrol scope, not fields attested by this snapshot.
- Change check: from the snapshot alone nothing changed versus the verified baseline — NAV 933,129.87, 2 positions, 28/28 fills, 6.687% drawdown and 30.49% gross all match; `generatedAt` 1795708329967 (L3) is a single point-in-time read.
- Next actions: add explicit opening-cash, cash-ledger and peak/day-loss fields if ledger provenance must be provable; correct fill `currency` labels to IDR; re-run this patrol on the next snapshot.
