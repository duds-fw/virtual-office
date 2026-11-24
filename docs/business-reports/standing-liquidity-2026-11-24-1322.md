# Standing liquidity patrol — 2026-11-24 13:22

## Scope

Inter-intake patrol of market making: liquidity and spreads between scheduled intakes. Sources were read at current file values only — `/home/stocks/state/business-market.json` and `/home/stocks/state/business-snapshot.json` (both dated 2026-11-24). No prior patrol report was used as a baseline, and no simulation was run.

## What was checked

- **Instrument universe:** 29 instruments across equities, ETFs, indices, FX, crypto and futures. 27 carry `tradable: true` with empty `reasons`; every one has a cached bar series, a last price and return metrics.
- **Data-integrity verdicts:** the two exclusions are `CL` (114 bars, 51 missing sessions, reason "30.9% of expected sessions missing", `tradable: false`) and `GC` (0 bars, reason "no cached series", `tradable: false`). Those verdicts were confirmed against the current file; no other instrument is excluded, and the market file records no `gaps`.
- **Order and fill records:** the snapshot's orders are uniformly `type: "market"`, with a single `priceIdr` and `notionalIdr` on each fill. Account state (NAV, cash, gross, open positions) and the risk block were read for context. Amounts are simulated IDR; no individual trade is named here.

## Finding — control gap, not a market event

**No spread or liquidity change is measurable from the available data.** Neither source contains a bid, ask, mid, quoted spread, depth, volume or turnover-at-touch field. The market file carries bar counts, last prices and returns; the snapshot carries market orders with one execution price per fill. There is no simulation mechanism for market making, so there is no two-sided quote stream to observe. Returns or the gap between successive fill prices are price-change proxies, not spreads, and have not been substituted here.

Consequently the patrol cannot report a widening or tightening spread, a depth change, or a liquidity deterioration, and it cannot verify that any such change did *not* occur. This is recorded as a control finding: the standing liquidity mandate is not currently evidenceable from the instrument and ledger files.

## Result

Clear on everything observable — the universe, integrity verdicts and order types match the stated current values. The spread/liquidity question remains unanswered by design of the data, not by an observed market condition. To make the patrol measurable, the intake would need to persist quoted bid/ask and depth (or a market-making simulation emitting two-sided quotes) per instrument per timestamp. Until then, each patrol will report the same control gap.
