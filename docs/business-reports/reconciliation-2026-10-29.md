# Trade, Position and Cash Reconciliation — 2026-10-29

## Account
- NAV: IDR 1,082,557.43
- Cash: IDR 554,198.53
- Gross market value: IDR 528,358.89 (48.8% of NAV)
- Net market value: IDR 528,358.89
- Leverage: 0.49x
- Realised PnL: IDR 56,295.69
- Fees paid: IDR 1,194.40
- Drawdown: 6.01%
- Open positions: 3

## Positions
| Symbol | Market | Side | Units | Price IDR | Value IDR | Unrealised PnL IDR |
|---|---|---|---|---|---|---|
| JPM | equities | buy | 0.0375 | 5,428,800 | 203,580.00 | +143,580.00 |
| XLE | etfs | buy | 0.1483 | 1,095,200 | 162,389.45 | -97,285.62 |
| XOM | equities | buy | 0.0558 | 2,912,320 | 162,389.45 | -18,838.24 |
Position values sum to IDR 528,358.89 = gross; cash + gross = NAV within rounding.

## Orders vs fills
Seven ledger orders, all "filled"; seven matching fill records (one each). No orphan orders or fills. Order/fill id mapping matches prior reconciliation.

## Findings
1. `risk.tradesToday` reads 0 against 7 filled orders today — daily trade counter is stale.
2. JPM position has no promoted strategy behind it (harness buy); flagged, not repaired here.
3. No arithmetic breaks in cash/position/NAV accounting this run.
