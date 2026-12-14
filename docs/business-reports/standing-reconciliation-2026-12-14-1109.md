# Standing Reconciliation — 2026-12-14 11:09

Source: `state/business-snapshot.json` (date 2026-12-14, generatedAt 1797217349689). Capital 1,000,000 IDR.

## Orders vs fills
- 30 orders, 30 fills; all orders `filled`; every order has a matching fill with identical units and price. No orphan fills.

## Positions vs fills
- 5 open positions match `account.openPositions` (5) and sum of position values (684,050.38 IDR) equals `account.gross`. Value, cost basis (`units × avgPrice`) and unrealised P&L are internally consistent for all five.
- AAPL, NVDA, XOM, XMRUSD have net-zero fill quantities and no open position — consistent.
- **Mismatch — GLD.** Recorded position: short 0.02199821 units, cost basis 142,303.27 IDR, value 137,873.08 IDR. Fill-derived net position: short 0.00069314 units. Difference is 0.02130507 units, exactly the orphan-exit buy fill `ord_mwe95qfj003` / `fil_mwe95qfj004` (0.02130507 units @ 6,636,964.75 IDR, 141,400.98 IDR), which is present in fills but not reflected in the GLD position. The GLD short is overstated by ~0.0213 units (~137,988 IDR of notional).

## Cash / NAV
- Reported cash 1,047,469.32 IDR; `cash + net` (1,047,469.32 − 138,624.81) = 908,844.51 IDR = `account.nav`. Consistent as recorded.
- Because the stale GLD short carries 142,303.27 IDR of committed notional, `account.committedNotional` (688,787.13 IDR) and the derived cash/NAV are overstated relative to the fill-derived residual short (~0.000693 units). Correcting GLD would reduce committed notional by ~137,988 IDR and move cash/NAV accordingly.

## Verdict
Position mismatch on GLD (stale by one unapplied orphan-exit buy fill); cash/NAV consistent with the recorded (stale) GLD position but not with fills. Other positions, orders, fills and gross/net/cash identity reconcile. Desk should re-apply `fil_mwe95qfj004` to the GLD position before the next tick.