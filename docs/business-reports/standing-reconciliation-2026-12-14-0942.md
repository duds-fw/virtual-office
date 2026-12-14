# Standing Settlement Reconciliation — 2026-12-14 09:42

Source: `/home/stocks/state/business-snapshot.json` (generated 2026-12-14). All figures pulled from the snapshot; no external marks or invented values.

## Checks performed

- **Positions vs gross exposure.** Five open positions (GLD, IWM, MXNUSD, CAT, EEM). Sum of `valueIdr` = 137,873.08 + 136,345.20 + 136,758.05 + 136,706.46 + 136,367.59 = 684,050.38 IDR, matching `account.gross` 684,050.38 exactly.
- **Net exposure.** Longs (IWM 136,345.20 + EEM 136,367.59 = 272,712.78) less shorts (GLD 137,873.08 + MXNUSD 136,758.05 + CAT 136,706.46 = 411,337.59) = -138,624.81 IDR, matching `account.net`.
- **NAV identity.** `cash` + signed `net` = 1,047,469.32 + (-138,624.81) = 908,844.51 IDR = `account.nav`. Cross-check via P&L: capital 1,000,000 + realizedPnl -83,470.68 - feesPaid 11,643.90 + unrealised P&L 3,959.09 = 908,844.51 IDR. Match.
- **Unrealised P&L per position.** Each position's `unrealisedPnlIdr` re-derives from `units × (priceIdr − avgPriceIdr)` with the correct sign for long/short sides (GLD +4,430.19, IWM -388.83, MXNUSD -66.93, CAT -15.34, EEM 0.00); all five tie.
- **Committed notional / leverage.** Sum of `units × avgPriceIdr` across the five positions = 688,787.13 IDR = `committedNotional`; leverage = 688,787.13 / 908,844.51 = 0.7579 = `account.leverage`.
- **Drawdown.** 1 − 908,844.51 / 1,000,000 = 9.12% = `drawdownPct`. `openPositions` 5 = positions array length. `tradesToday` 0, kill switch false, refusal count 0.

## Result

No cash, position, NAV or fee mismatch found; snapshot is internally consistent on all reconciled quantities. Fees paid 11,643.90 IDR and realized P&L -83,470.68 IDR stand as recorded, with no independent fee ledger in this snapshot to cross-check against. No action required.
