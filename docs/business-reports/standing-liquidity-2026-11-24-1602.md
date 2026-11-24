# Standing liquidity patrol — 2026-11-24 16:02

**Verdict: no spread or liquidity change was measurable.** This is a clear patrol with one control finding, not a market event.

## What was checked

- **Instrument universe and data-integrity verdicts** — 29 instruments in `business-market.json`, of which 27 are tradable. Two are excluded: CL has 114 bars with 51 missing sessions (30.9% of expected sessions missing) and is untradable; GC has 0 bars, no cached series, and is untradable. No other instrument carries an exclusion reason.
- **Order book and fills** — `business-snapshot.json` currently holds exactly 28 orders and 28 fills. Every order is `type: market`, with a single `priceIdr` per fill. A prior patrol recorded 25; the current figure is 28 and is the one to use.
- **Order types** — checked across the full ledger: no limit, stop, or quote-bearing orders exist, so there is no resting side against which to observe a bid/ask.

## Control finding

Neither source contains a spread, bid, ask, depth, or volume field. The instrument records carry close prices and returns; the ledger carries market fills and one price each. There is also no simulation mechanism for market making. A spread therefore cannot be measured, and no proxy is substituted here — return dispersion or price movement is not a spread and would be a fabricated answer. Any change in spread or liquidity between scheduled intakes is consequently **not observable with the available data**, rather than unchanged.

To make this patrol meaningful, the intake would need to capture quoted bid and ask (or a spread field) and depth/book size per instrument at each intake, or an explicit market-making simulator that quotes two-sided prices. Until then, every patrol will produce the same control finding regardless of market conditions.

## Context only

Account state at the snapshot: NAV 929,940.53, cash 933,411.28, gross 275,514.44, 2 open positions. Amounts are simulated IDR. No individual order or strategy is named or assessed in this report; the patrol is limited to the integrity and observability checks above.
