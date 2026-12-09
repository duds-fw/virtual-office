# Standing Execution-Book Patrol — 2026-12-09 19:12

**Source:** `state/business-snapshot.json` (date 2026-12-09, generatedAt 1796814737929), read-only. Simulated paper book; live trading, real capital and publishing are off. Observation only: no order placed, recommended or prepared.

## Book state
- NAV 910,745.92 IDR | cash 912,303.23 | gross 274,863.08 (30.18% of NAV) | net -1,557.31 | leverage 0.3029x | realised -80,532.42 | fees 9,712.17
- Drawdown 8.93% | open positions 2 (max 6) | tradesToday 1 (max 20) | kill switch off | refusals 0
- Limits in force (risk.limits): position 20% of NAV, gross 100%, leverage 2x, drawdown 25%, daily loss 5%

## Open positions (2)
| Symbol | Side | Units | Entry avg IDR | Mark IDR | Value IDR | % NAV | Unrealised IDR | Headroom to 20% cap |
|---|---|---:|---:|---:|---:|---:|---:|---|
| AAPL | buy | 0.020978942247826416 | 6,513,811.90 | 6,513,811.90 | 136,652.88 | 15.00% | 0.00 | 45,496.30 IDR |
| GLD | sell | 0.021799251923147474 | 6,385,572.37 | 6,340,134.78 | 138,210.20 | 15.18% | +990.51 | 43,938.98 IDR |

Entry for AAPL is the single open fill `fil_mxfxk0h9002` @ 6,513,811.90 (mark = entry, unrealised 0). GLD entry is the avgPriceIdr recorded on the position (short opened at 6,385,572.37; mark 6,340,134.78, +0.72% on position value).

## Hold / close calls
- **AAPL - hold.** Backing strategy `AAPL-trend-fast10-slow20` is promoted (promotedAt 1796814737631, QA); position is 5.00 pp under the 20% cap; unrealised 0.00 IDR; gross 30.18% < 100%, leverage 0.3029x < 2x, drawdown 8.93% < 25%, kill switch off. Nothing read here supports a close.
- **GLD - hold.** Backing strategy `GLD-momentum-lookback30-threshold0` is promoted (promotedAt 1796814737700, QA); 4.82 pp under the 20% cap; unrealised +990.51 IDR is +0.72% of position value. Nothing read here supports a close.

## Execution quality
The record holds no bid/ask, spread, quote, depth or volume: all 30 orders are type `market`, every fill is full size at its order price. Effective spread is exactly zero in the simulation, so quote quality and market impact are not measurable from any file.

## What changed since the previous patrol
- Previous standing-positions patrol `standing-positions-2026-11-26-1112.md` held AAPL 0.02179093985297899 units (entry 6,463,575.25, unrealised -201.20) and GLD short 0.023709775007278763 units (entry 6,112,093.76, unrealised +4,255.09). The book has since been rebuilt: AAPL re-entered at 0.020978942247826416 units @ 6,513,811.90 (newest fill `fil_mxfxk0h9002`, 1796808780909); GLD re-entered short at 0.021799251923147474 units @ 6,385,572.37 (fill `fil_mx9uqtf0008`, 1796441262444). XMRUSD was closed by orphan exit `ord_mxbb9tmy001` (strategy not promoted) and is no longer in the book.
- Counts: orders 30 / fills 30 (was 28 / 28); NAV 933,396.19 -> 910,745.92 (-2.43%); gross 281,307.46 -> 274,863.08; drawdown 6.66% -> 8.93%; realised -63,738.22 -> -80,532.42; fees 6,919.48 -> 9,712.17.

## Absent from the file
- No daily-change field in the account or risk block, so the 5% daily-loss ceiling and today's P&L are not measurable; the only `dailyChangePct` values sit inside old order approvals.
- No bid/ask, spread, quote, depth or volume record anywhere.

**Patrol verdict:** no action in the book - hold AAPL and GLD as they are; both sit under the 20% cap with promoted backing strategies, and no risk limit, data-integrity failure or orphan-backing condition supports a close. Nothing changed in terms of required action.