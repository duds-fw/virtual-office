# Standing Execution-Book Patrol — 2026-11-26 11:12

**Source:** `state/business-snapshot.json` (date 2026-11-26, generatedAt 1795662729948), read-only. Simulated paper book; live trading, real capital and publishing are off. Observation only: no order placed, recommended or prepared.

## Book state
- NAV 933,396.19 IDR | cash 933,411.28 | gross 281,307.46 (30.14% of NAV) | net -15.10 | leverage 0.3014x | realised -63,738.22 | fees 6,919.48
- Drawdown 6.66% | open positions 2 (max 6) | tradesToday 0 (max 20) | kill switch off | refusals 0
- Limits in force (risk.limits): position 20% of NAV, gross 100%, leverage 2x, drawdown 25%, daily loss 5%

## Open positions (2)
| Symbol | Side | Units | Entry avg IDR | Mark IDR | Value IDR | % NAV | Unrealised IDR | Headroom to 20% cap |
|---|---|---:|---:|---:|---:|---:|---:|---|
| AAPL | buy | 0.02179093985297899 | 6,463,575.25 | 6,454,342.03 | 140,646.18 | 15.07% | -201.20 | 4.93 pp / 46,033.06 IDR |
| GLD | sell | 0.023709775007278763 | 6,112,093.76 | 5,932,628.05 | 140,661.28 | 15.07% | +4,255.09 | 4.93 pp / 46,017.96 IDR |

No entry-price field exists in the file: `priceIdr` is the mark (value / units). Entry is derived from the open fills and cross-checked against unrealised P&L — AAPL from the single open fill `fil_mwd8hwod006` @ 6,463,575.25; GLD as the units-weighted average of the two open sell fills `fil_mwokutrj006` (0.022848 @ 6,120,721.98) and `fil_mwu2xtwj002` (0.000862 @ 5,883,337.14). Both derivations agree with mark minus P&L/units to the cent.

## Hold / close calls
- **AAPL - hold.** Desk decision for promoted `AAPL-trend-fast10-slow20` is `skipped / already at target`; the position is 4.93 pp under the 20% cap; unrealised -201.20 IDR is -0.14% of position value, a mark move not a breach; gross 30.14% < 100%, leverage 0.3014x < 2x, drawdown 6.66% < 25%, kill switch off. Nothing read here supports a close.
- **GLD - hold.** Desk decision for promoted `GLD-momentum-lookback30-threshold0` is `skipped / already at target` (`GLD-momentum-lookback30-threshold0-02` likewise skipped, already at target); 4.93 pp under the 20% cap; unrealised +4,255.09 IDR is +3.03% of position value. Nothing read here supports a close.

## Execution quality
The record holds no bid/ask, spread, quote, depth or volume: all 28 orders are type `market`, every fill is full size at its order price, and opposite sides of one instrument fill at one identical price (`ord_mwd8hwod005` and `ord_mwd8hwme003` both at 6,463,575.25). Effective spread is exactly zero in the simulation, so quote quality and market impact are not measurable from any file.

## What changed since the previous patrol
- `standing-positions-2026-11-20-1347.md` (named in the task) is a different date and a different book: 1 position (AAPL long only), NAV 933,543.73, gross 140,194.68, leverage 0.1502, 24 orders / 24 fills. The GLD short was opened after it (`fil_mwokutrj006`, `fil_mwu2xtwj002`), so gross and leverage are now about double; AAPL holds the same 0.02179093985297899 units, unrealised -201.20 vs -652.70.
- `standing-positions-2026-11-25-2152.md`, the nearest prior patrol, held the same two positions and units. Against it: no new order and no new fill (still 28 / 28, newest still `fil_mwu2xtwj002` at 1795487567779); only marks and derived account figures moved - AAPL mark 6,360,935.76 to 6,454,342.03, GLD mark 6,068,290.44 to 5,932,628.05, NAV 928,144.25 to 933,396.19, gross 282,488.57 to 281,307.46, drawdown 7.19% to 6.66%, cash unchanged at 933,411.28.

## Absent from the file
- No daily-change field in the account or risk block, so the 5% daily-loss ceiling and today's P&L are not measurable; the only `dailyChangePct` values sit inside old order approvals.
- No bid/ask, spread, quote, depth or volume record anywhere.

**Patrol verdict:** no action in the book - hold AAPL and GLD as they are; both sit at 15.07% of NAV under the 20% cap, both desk decisions are "already at target", and no order or fill has been added since the last patrol.
