# Standing Settlement Reconciliation — 2026-12-14 12:22

Source: `/home/stocks/state/business-snapshot.json` (date 2026-12-14, generatedAt 1797221549474).

**Result: CLEAR — no cash or position mismatch.**

Reconciliation (all tie to the cent):

- Positions: 5 open (`GLD, IWM, MXNUSD, CAT, EEM`) = `account.openPositions` (5).
- `account.gross` 684,050.38 IDR = sum of 5 `valueIdr` (137,873.08 + 136,345.20 + 136,758.05 + 136,706.46 + 136,367.59).
- `account.net` -138,624.81 IDR = signed sum of the same values.
- `account.nav` 908,844.51 = `cash` 1,047,469.32 + `net` -138,624.81.
- Capital tie-out: 1,000,000 + realizedPnL -83,470.68 + unrealisedPnL 3,959.09 - fees 11,643.90 = 908,844.51 (NAV).
- `drawdownPct` 9.12% within 25% limit; `leverage` 0.758 within 2.0; `committedNotional` 688,787.13 = last order's `postCommittedNotionalIdr`.
- Per-position `unrealisedPnlIdr` recomputes from (price − avgPrice) × units with side sign; all five agree.

No action required.
