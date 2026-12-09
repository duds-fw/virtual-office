# Standing positions patrol — 2026-12-09 21:52

**Source:** `state/business-snapshot.json` (date 2026-12-09, generatedAt 1796824338314), read-only. Simulated paper book; live trading, real capital and publishing are off. Observation only: no order placed, recommended or prepared.

## Book state
- NAV 910,745.92 IDR | cash 912,303.23 | gross 274,863.08 (30.18% of NAV) | net -1,557.31 | leverage 0.3029x | realised -80,532.42 | fees 9,712.17
- Drawdown 8.93% | open positions 2 (max 6) | trades today 1 (max 20) | kill switch off | refusals 0
- Limits in force (risk.limits): position 20% of NAV, gross 100%, leverage 2x, drawdown 25%, daily loss 5%

## Open positions (2)
| Symbol | Side | Units | Entry avg IDR | Mark IDR | Value IDR | % NAV | Unrealised IDR | Headroom to 20% cap |
|---|---|---:|---:|---:|---:|---:|---:|---|
| AAPL | buy | 0.020978942247826416 | 6,513,811.90 | 6,513,811.90 | 136,652.88 | 15.00% | 0.00 | 5.00 pp / 45,496.30 IDR |
| GLD | sell | 0.021799251923147474 | 6,385,572.37 | 6,340,134.78 | 138,210.20 | 15.18% | +990.51 | 4.82 pp / 43,938.98 IDR |

## Hold / close calls
- **AAPL — hold.** Desk decision for promoted `AAPL-trend-fast10-slow20` is `skipped / already at target`; mark equals entry so unrealised is 0.00 IDR; 5.00 pp under the 20% cap; gross 30.18% < 100%, leverage 0.3029x < 2x, drawdown 8.93% < 25%, kill switch off. Nothing read here supports a close.
- **GLD — hold.** Desk decision for promoted `GLD-momentum-lookback30-threshold0` is `skipped / already at target`; the short is 990.51 IDR in profit (+0.72% of position value) on a mark below entry; 4.82 pp under the 20% cap. Nothing read here supports a close.

## What changed since the previous patrol
- `standing-positions-2026-11-26-1112.md` held the same two symbols but different units and marks (AAPL 0.0217909 @ 6,454,342.03; GLD 0.0237098 @ 5,932,628.05). The book has since been rebuilt: AAPL is now 0.0209789 @ 6,513,811.90 (new buy fill `fil_mxfxk0h9002` @ 6,513,811.90, 2026-12-09) and GLD is 0.0217993 @ 6,340,134.78 (new sell fill `fil_mx9uqtf0008` @ 6,385,572.37 plus a round-trip through `fil_mx9uqtdr006`). XMRUSD and IWM are flat — both exited earlier via orphan-exit sells; no open position remains for either.
- Account: NAV 933,396.19 → 910,745.92, drawdown 6.66% → 8.93%, realised -63,738.22 → -80,532.42, fees 6,919.48 → 9,712.17; trades today 0 → 1.

## Absent from the file
- No daily-change field in the account or risk block, so the 5% daily-loss ceiling and today's P&L are not measurable; the only `dailyChangePct` values sit inside old order approvals.
- No bid/ask, spread, quote, depth or volume record anywhere; all orders are type `market`.

**Patrol verdict:** no action in the book — hold AAPL and GLD as they are; both sit at ~15% of NAV under the 20% cap, both desk decisions are "already at target", and no position is in breach of gross, leverage, drawdown or the kill switch. Nothing to close. Read-only patrol: no state changed, no order placed.