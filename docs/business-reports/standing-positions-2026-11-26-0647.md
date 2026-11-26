# Standing Execution-Book Patrol — 2026-11-26 06:47

**Source:** `state/business-snapshot.json` (date 2026-11-26, generatedAt 1795662729948), read-only. Simulated paper book; live trading, real capital and publishing are off. Observation only: no order placed, recommended or prepared.

## Book state
- NAV 933,129.87 IDR | cash 933,411.28 | gross 284,509.04 (30.49% of NAV) | net -281.41 | leverage 0.3049x | realised -63,738.22 | fees 6,919.48
- Drawdown 6.69% | open positions 2 (max 6) | tradesToday 0 (max 20) | kill switch off | refusals 0
- Limits in force (risk.limits): position 20% of NAV, gross 100%, leverage 2x, drawdown 25%, daily loss 5%

## Open positions (2)
| Symbol | Side | Units | Entry avg IDR | Mark IDR | Value IDR | % NAV | Unrealised IDR | Headroom to 20% cap |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| AAPL | buy | 0.02179093985297899 | 6,463,575.25 | 6,521,692.78 | 142,113.82 | 15.23% | +1,266.44 | 4.77 pp / ~44,500 IDR |
| GLD | sell | 0.023709775007278763 | 6,112,093.76 | 6,005,760.45 | 142,395.23 | 15.26% | +2,521.14 | 4.74 pp / ~44,200 IDR |

No entry-price field exists in the file: `priceIdr` is the mark (value / units). Entry is derived from the open fills and cross-checked against unrealised P&L — AAPL from the single open fill `fil_mwd8hwod006` @ 6,463,575.25; GLD as the units-weighted average of the two open sell fills. Both derivations agree with mark minus P&L/units to the cent.

## Hold / close calls
- **AAPL - hold.** Desk decision for promoted `AAPL-trend-fast10-slow20` is `skipped / already at target`; the position is ~4.77 pp under the 20% cap; unrealised +1,266.44 IDR is +0.89% of position value, a mark move not a breach; gross 30.49% < 100%, leverage 0.3049x < 2x, drawdown 6.69% < 25%, kill switch off. Nothing read here supports a close.
- **GLD - hold.** Desk decision for promoted `GLD-momentum-lookback30-threshold0` is `skipped / already at target` (`GLD-momentum-lookback30-threshold0-02` likewise skipped, already at target); ~4.74 pp under the 20% cap; unrealised +2,521.14 IDR is +1.77% of position value. Nothing read here supports a close.

## Execution quality
The record holds no bid/ask, spread, quote, depth or volume: all orders are type `market`, every fill is full size at its order price, and opposite sides of one instrument fill at one identical price. Effective spread is exactly zero in the simulation, so quote quality and market impact are not measurable from any file.

## What changed since the previous patrol
- `standing-positions-2026-11-26-0502.md` held the same two positions and units; against it: no new order and no new fill, and the book figures are unchanged (NAV 933,129.87, gross 284,509.04, drawdown 6.69%). The only movement since that patrol is in the strategy layer — new promotions (`GLD-momentum-lookback30-threshold0-02`, `XMRUSD-mean_reversion-entry2-period30`, re-promotions of `IWM-...` and `AAPL-...`, `GLD-momentum-lookback30-threshold0`) and validation refusals (`JPM`, `CL`, `AUDUSD` failed promotion criteria at 2026-11-26T06:42Z) — with no order or fill attached to any of it.

## Absent from the file
- No daily-change field in the account or risk block, so the 5% daily-loss ceiling and today's P&L are not measurable; the only `dailyChangePct` values sit inside old order approvals.
- No bid/ask, spread, quote, depth or volume record anywhere.

**Patrol verdict:** no action in the book - hold AAPL and GLD as they are; both sit at ~15.2% of NAV under the 20% cap, both desk decisions are "already at target", and no order or fill has been added since the last patrol.
