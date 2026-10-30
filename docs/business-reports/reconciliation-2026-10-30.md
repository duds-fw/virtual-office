# Trade, Position and Cash Reconciliation — 2026-10-30

Source: /home/stocks/state/business-snapshot.json

## Account
- NAV: IDR 1,600,784.43
- Cash: IDR 427,604.64
- Gross market value: IDR 1,173,179.79
- Net market value: IDR 1,173,179.79
- Leverage: 0.73x
- Realised PnL: IDR -36,762.22
- Fees paid: IDR 4,466.75
- Drawdown: 0.00%
- Open positions: 5

## Positions
| Symbol | Market | Side | Units | Price IDR | Value IDR | Unrealised PnL IDR |
|---|---|---|---|---|---|---|
| JPM | equities | buy | 0.0375000 | 6,155,919.90 | 230,847.00 | 170,847.00 |
| XOM | equities | buy | 0.0713372 | 3,302,388.86 | 235,583.20 | 0.00 |
| XLE | etfs | buy | 0.1896976 | 1,241,888.35 | 235,583.20 | 0.00 |
| NVDA | equities | buy | 0.0602879 | 3,907,639.34 | 235,583.20 | 0.00 |
| GLD | etfs | sell | 0.0347643 | 6,776,591.93 | 235,583.20 | 0.00 |
Positions sum to IDR 1,173,179.79 = gross; cash + gross = NAV (0 variance).

## Orders vs fills
23 ledger orders, all status "filled"; 23 fill records. Every order id has a matching fill (same symbol, side, units, price); no orphan orders or fills.

## Findings
1. risk.tradesToday = 16 vs 23 filled orders in snapshot (difference of 7).
2. No other arithmetic breaks in cash/position/NAV accounting.
