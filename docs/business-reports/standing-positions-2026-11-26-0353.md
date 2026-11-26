# Standing Execution-Book Patrol — 2026-11-26 03:53 UTC

**Source:** `state/business-snapshot.json` (generatedAt 1795665225655 = 03:53:45Z), read-only. **Simulated paper book — live trading OFF, real capital OFF, external publishing OFF.** Observation only: no order placed, recommended or prepared.

## Book state
NAV 933,129.87 IDR | cash 933,411.28 | gross 284,509.04 (30.49% of NAV) | net -281.41 | leverage 0.3049x | drawdown 6.69% | realised -63,738.22 | fees 6,919.48 | open positions 2 of 6 | trades today 0 of 20 | kill switch off | refusals 0

Limits in force (`risk.limits`): instrument 20% of NAV (186,625.97 IDR), book 100% of NAV, leverage 2x, drawdown 25%, day loss 5%, 6 open positions, 20 trades/day, one order 20% of NAV, min notional 5,000 IDR.

## Open positions (2)
| Symbol | Side | Units | Entry avg IDR | Mark IDR | Value IDR | % NAV | Unrealised IDR | Headroom to 20% cap |
|---|---|---:|---:|---:|---:|---:|---:|---|
| AAPL | buy | 0.02179093985297899 | 6,463,575.25 | 6,521,692.78 | 142,113.82 | 15.23% | +1,266.44 | 4.77 pp / 44,512.16 IDR |
| GLD | sell | 0.023709775007278763 | 6,112,093.76 | 6,005,760.45 | 142,395.23 | 15.26% | +2,521.14 | 4.74 pp / 44,230.74 IDR |

Entry averages are derived, not stored (`priceIdr` is the mark = value / units): AAPL from its one open fill `fil_mwd8hwod006` @ 6,463,575.25; GLD is the units-weighted average of open sell fills `fil_mwokutrj006` (0.022847996072243058 @ 6,120,721.98) and `fil_mwu2xtwj002` (0.0008617789350357057 @ 5,883,337.14). Both tie to mark minus P&L per unit to the cent.

## Hold / close calls
- **AAPL — hold.** `AAPL-trend-fast10-slow20` = `skipped / already at target`; unrealised +1,266.44 IDR = +0.89% of value; 4.77 pp under the 20% cap (44,512.16 IDR free); gross 30.49% < 100%, leverage 0.3049x < 2x, drawdown 6.69% < 25%, kill switch off. Nothing read supports a close.
- **GLD — hold.** `GLD-momentum-lookback30-threshold0` and `-threshold0-02` = `skipped / already at target`; unrealised +2,521.14 IDR = +1.77% of value; 4.74 pp under the cap (44,230.74 IDR free); the mark rose 73,132.40 IDR since 1112, cutting unrealised 1,733.95 but leaving it positive. Nothing read supports a close.

## Execution quality
Not measurable: all 28 orders are type `market`, every fill is full size at its order price, and both sides of the AAPL round trip print one identical price (fills `fil_mwd8hwod006`, `fil_mwd8hwme004`, both at 6,463,575.25). With no bid/ask, spread, quote, depth or volume field anywhere, spread, impact and slippage are undefined here, not merely small.

## What changed since the 1112 patrol
vs `standing-positions-2026-11-26-1112.md` (snapshot 03:12:09Z, 41 minutes earlier): same positions, sides, units, cash, limits, 28 orders / 28 fills.
- NAV 933,396.19 → 933,129.87 (-266.32); gross 281,307.46 → 284,509.04 (+3,201.58); leverage 0.3014x → 0.3049x; drawdown 6.66% → 6.69%.
- AAPL mark 6,454,342.03 → 6,521,692.78 (+67,350.75), unrealised -201.20 → +1,266.44; GLD mark 5,932,628.05 → 6,005,760.45 (+73,132.40), unrealised +4,255.09 → +2,521.14.
- Unchanged: cash 933,411.28, realised -63,738.22, fees 6,919.48, 0 orders, 0 fills, 0 refusals, kill switch off.

## Absent from the record
No per-position entry price; no daily-change or daily-P&L field in account or risk, so the 5% day-loss ceiling is not measurable (only `dailyChangePct` inside old orders' approvals); no bid/ask, spread, quote, depth or volume field; no per-fill fee field.

**Patrol verdict:** hold AAPL and GLD — no action in the book. Both legs are under the 20% cap (15.23% and 15.26% of NAV), both desk strategies say "already at target", no order or fill since the previous patrol, and every book limit keeps wide margin.
