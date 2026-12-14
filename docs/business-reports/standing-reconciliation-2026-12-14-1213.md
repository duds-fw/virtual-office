# Standing settlement patrol — 2026-12-14 12:13

Scope: cash/position integrity between scheduled intakes. Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1797249148345).

## Book
- Capital: 1,000,000 IDR (simulated)
- NAV: 908,844.51 IDR | Cash: 1,047,469.32 IDR | Gross exposure: 684,050.38 IDR | Net: -138,624.81 IDR
- Leverage: 0.758x | Committed notional: 688,787.13 IDR
- Realised PnL: -83,470.68 IDR | Fees paid: 11,643.90 IDR
- Drawdown: 9.12% (limit 25%) | Open positions: 5 (limit 6) | Trades today: 0/20

## Positions (5)
| Symbol | Market | Side | Units | Avg (IDR) | Px (IDR) | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---:|---:|---:|---:|---:|---:|
| GLD | etfs | sell | 0.02199821 | 6,468,857.44 | 6,267,468.89 | 137,873.08 | +4,430.19 |
| IWM | etfs | buy  | 0.02816217 | 4,855,237.66 | 4,841,430.75 | 136,345.20 | -388.83 |
| MXNUSD | fx | sell | 148.050649 | 923.27 | 923.72 | 136,758.05 | -66.93 |
| CAT | equities | sell | 0.01402516 | 9,746,136.40 | 9,747,230.00 | 136,706.46 | -15.34 |
| EEM | etfs | buy | 0.12940504 | 1,053,804.30 | 1,053,804.30 | 136,367.59 | 0.00 |

## Reconciliation
- Position count matches account.openPositions (5).
- Gross exposure (684,050.38) = sum of position values (683,? check: 137,873.08+136,345.20+136,758.05+136,706.46+136,367.59 = 684,050.38) — matches.
- Cash + net/gross consistency: NAV 908,844.51 vs capital 1,000,000 + realised -83,470.68 - fees 11,643.90 + unrealised +3,959.09 = 908,844.51 — matches (rounding < 0.01 IDR).
- Orders: 30 recorded, fills: 30 recorded, refusals: 0.

**Verdict: CLEAR — no cash or position mismatch detected.**
