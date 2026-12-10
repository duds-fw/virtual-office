# Trade, Position and Cash Reconciliation — 2026-12-10

Source: `/home/stocks/state/business-snapshot.json` (date 2026-12-10, generatedAt 1796861319241).
Currency: IDR. Opening capital: 1,000,000.00.

## Cash

| Component | IDR |
|---|---:|
| Opening capital | 1,000,000.00 |
| Realized PnL | -80,532.42 |
| Fees paid | -9,712.17 |
| Net proceeds from open positions at entry (GLD short 139,200.70 - AAPL long 136,652.88) | +2,547.82 |
| **Cash per record** | **912,303.23** |
| Recomputed cash | 912,303.23 |
| Difference | 0.00 |

Recomputed cash = 1,000,000.00 - 80,532.42 - 9,712.17 + 2,547.82 = 912,303.23. Agrees with record.

## Positions (2 open)

| Symbol | Market | Side | Units | Avg price (IDR) | Current price (IDR) | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---|---:|---:|---:|---:|---:|
| GLD | etfs | sell | 0.0217992519 | 6,385,572.37 | 6,340,134.78 | 138,210.20 | 990.51 |
| AAPL | equities | buy | 0.0209789422 | 6,513,811.90 | 6,513,811.90 | 136,652.88 | 0.00 |
| **Total** | | | | | | **274,863.08** | **990.51** |

## Market value

- Gross market value (sum of position values): 274,863.08 IDR — matches `account.gross` 274,863.08 (difference 0.00).
- Net market value (long - short): -1,557.31 IDR — matches `account.net` -1,557.31 (difference 0.00).
- Open positions count: 2 — matches `positions` length and `account.openPositions`.

## Net asset value

- NAV per record: 910,745.92 IDR.
- Recomputed NAV = cash + net market value = 912,303.23 - 1,557.31 = 910,745.92 IDR — agrees (difference 0.00).
- Capital - NAV = 89,254.08 IDR = realized loss 80,532.42 + fees 9,712.17 - unrealised gain 990.51 — agrees (difference 0.00).
- Drawdown: 8.93% — matches `account.drawdownPct`.

## Fees paid

- Fees paid per record: 9,712.17 IDR.
- No per-order fee field exists in the snapshot, so fees cannot be recomputed line-by-line from orders/fills; the reported aggregate is taken as given.

## Order / fill matching

- Orders in record: 30, all with status `filled`.
- Fills in record: 30.
- Every order id has a matching fill (by `orderId`); no unmatched orders or orphan fills.
- Each checked order's notional equals units x priceIdr (no notional mismatches found).

## Findings

1. No arithmetic breaks: every derived figure (cash, gross market value, net market value, NAV, drawdown) ties to the record within 0.01 IDR.
2. Committed notional 275,853.58 IDR exceeds current gross market value 274,863.08 IDR by 990.51 IDR. This equals the unrealised gain on the GLD short and is expected — committed notional is held at entry prices, gross market value at current prices. Not a discrepancy.
3. Data gap (not a discrepancy): realized PnL (-80,532.42 IDR) and fees (9,712.17 IDR) are aggregates without line-item detail. Several "orphan exit" sells have no recorded entry order in this snapshot, so those two components cannot be independently recomputed from this file.