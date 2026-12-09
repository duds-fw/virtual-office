# Standing settlement / reconciliation patrol (2026-12-09 00:00)

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1796834538813, date 2026-12-09).

## Cash / position integrity (from snapshot)
- Account: NAV 910,745.92 IDR; cash 912,303.23 IDR; gross 274,863.08 IDR; net -1,557.31 IDR; committedNotional 275,853.58 IDR; realizedPnl -80,532.42 IDR; feesPaid 9,712.17 IDR; openPositions 2.
- Open positions (2): GLD (sell, value ~138,210.20 IDR) + AAPL (buy, value ~136,652.88 IDR) = ~274,863.08 IDR, which matches `account.gross` (274,863.08). Position count matches `account.openPositions` (2).
- Recent filled orders (AAPL buy ord_mxfxk0h9001, GLD history) show notional/risk approvals recorded; no settlement flags or mismatched statuses indicated in snapshot (orders listed as filled with prices/notionals present).

## Mismatches found
- None observed. Cash/gross/position values are internally consistent in the snapshot; no negative-cash anomaly beyond normal cash+positions structure implied by NAV/gross fields shown (no ledger reconciliation error surfaced).

## Conclusion
- **One-line clear report:** No cash or position mismatch detected in `business-snapshot.json`; open positions (GLD, AAPL) reconcile to gross and openPositions count.
