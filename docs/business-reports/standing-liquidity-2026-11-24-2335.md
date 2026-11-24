# Standing liquidity patrol — 2026-11-24 23:35

Read-only patrol between scheduled intakes. All amounts are simulated IDR. No live trading, no orders, no state changes.

**Verdict:** the book's two open positions (AAPL, GLD) are both on `tradable: true` instruments, so no data-integrity block touches live exposure. One notice: CL is blocked on missing sessions and that block lands on a *promoted* strategy, `CL-mean_reversion-entry1-period10`, whose decision this tick was refused. No quoted spread or depth data exists in either file, so there is no numeric spread movement to report; liquidity here is the availability/data-integrity verdict only.

## Basis and limits of the evidence

- Market intake `/home/stocks/state/business-market.json:3` (`generatedAt` 1795534329801) and snapshot `/home/stocks/state/business-snapshot.json:3` (`generatedAt` 1795534329825) are 24 ms apart — one intake, not two observations.
- Neither file contains bid, ask, spread, depth or volume fields; the market file carries per-instrument bars, `missingSessions`, `longestHole`, `longestFlatRun`, `ageDays`, `maxMovePct`/`maxMoveLimitPct`, `tradable` and `reasons` (e.g. `/home/stocks/state/business-market.json:6-27`). `gaps` is empty (`business-market.json:665`). Any claim about a spread *change* would be unsupported; a prior-tick baseline is not present in these two files.
- Every instrument's series ends 2026-11-23 with `ageDays: 1`; no staleness breach is recorded.

## Blocked instruments (3 of 24; all others tradable)

| Symbol | Verdict | Evidence |
| --- | --- | --- |
| NVDA | `tradable: false` — move of 31.5% on 2026-11-23 exceeds the 30% stocks limit (`ret1d` 0.3148, `maxMovePct` 0.3148) | `business-market.json:52-75` |
| CL | `tradable: false` — 51 of ~114 expected sessions missing (30.9%), `longestHole` 3, series from 2026-06-12 | `business-market.json:629-652` |
| GC | `tradable: false` — no cached series, `bars: 0` | `business-market.json:654-663` |

Cross-check against the carried book (`business-snapshot.json:19-38`): open positions are AAPL buy 0.0217909 units, value 138,610.77, unrealised −2,236.61, and GLD sell 0.0237098 units, value 143,877.80, unrealised +1,038.57. AAPL and GLD are both `tradable: true` (`business-market.json:6-27`, `:307-328`). No blocked symbol has an open position, and no CL or GC order or fill appears in the snapshot's order/fill history (`:39-1182`). NVDA appears only in older, closed fills and its strategy is `research`/failed validation (`:1545-1629`). GC has no strategy entry in the snapshot.

## Does a block hit a promoted strategy?

Yes — CL only. `CL-mean_reversion-entry1-period10` is `promoted` (`business-snapshot.json:2264`, promoted at `:2329`, record `:2662-2665`), and this tick's decision for it is `refused` with the reason "data integrity: 30.9% of expected sessions missing" (`:2622-2625`), matching the market file's verdict. It has no open position and generated no order this tick, so the block is contained. The other six decisions are skips on tradable symbols: XOM/IWM/XMRUSD "no entry signal", GLD and GLD-+2% "already at target" (`:2596-2639`). The `refusals` array is empty and `refusalCount` is 0 (`:2640-2641`); the CL refusal is a strategy-level decision, not an order rejection.

## Account liquidity and activity

NAV 928,144.25, cash 933,411.28, gross 282,488.57, net −5,267.03, leverage 0.304, drawdown 7.19%, 2 open positions, kill switch off, `tradesToday: 1` (`business-snapshot.json:8-18`, `:1183-1198`). Cash comfortably covers gross; no liquidity-driven action is indicated. The latest recorded fill is a small GLD sell of 5,070.14 IDR (`:40-76`, `:874-884`) about 13 hours before this intake by timestamp — just above the 5,000 IDR `minNotionalIdr` floor (`:1193`), worth noting only as a near-floor execution, not a spread event.

## Open question

No prior spread/liquidity observation is available in these two files, so a tick-over-tick *change* cannot be established; this report states the current verdicts only. Re-check after the next scheduled intake if a delta is required.
