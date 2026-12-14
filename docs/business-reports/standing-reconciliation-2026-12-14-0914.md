# Standing Settlement Patrol — 2026-12-14 09:14 UTC

Source: `/home/stocks/state/business-snapshot.json` (2026-12-14, generated 2026-12-14T01:08:56Z).

## Book (ledger)
- NAV: 908,844.51 IDR | Cash: 1,047,469.32 IDR | Currency: IDR (simulated)
- Gross exposure: 684,050.38 IDR | Net exposure: -138,624.81 IDR | Leverage: 0.758x
- Realised PnL: -83,470.68 IDR | Fees paid: 11,643.90 IDR | Drawdown: 9.12%
- Open positions: 5 (limit 6) | Kill switch: off | Trades today: 0

## Position reconciliation (account vs positions)
| Symbol | Side | Units | Avg (IDR) | Mark (IDR) | Notional (IDR) | U-PnL (IDR) |
|---|---:|---:|---:|---:|---:|---:|
| GLD | sell | 0.02199821 | 6,468,857.44 | 6,267,468.89 | 137,873.08 | +4,430.19 |
| IWM | buy  | 0.02816217 | 4,855,237.66 | 4,841,430.75 | 136,345.20 | -388.83 |
| MXNUSD | sell | 148.050649 | 923.27 | 923.72 | 136,758.05 | -66.93 |
| CAT | sell | 0.01402516 | 9,746,136.40 | 9,747,230.00 | 136,706.46 | -15.34 |
| EEM | buy  | 0.12940504 | 1,053,804.30 | 1,053,804.30 | 136,367.59 | 0.00 |

- Sum notionals (gross): 684,050.38 IDR — matches account gross (684,050.38). OK.
- Signed net (longs 272,712.78 − shorts 411,337.60): -138,624.82 IDR — matches account net (-138,624.81). OK.
- Unrealised PnL sum: +3,959.09 IDR (consistent with position marks).

## Verdict
**CLEAR.** No cash or position mismatch detected between the account ledger and the 5 open positions. Gross/net reconcile exactly to position notionals; kill switch off; drawdown 9.12% (within 25% limit).
