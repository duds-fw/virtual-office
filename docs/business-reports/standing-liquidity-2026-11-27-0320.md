# Standing Liquidity / Market-Making Patrol — 2026-11-27 03:20

## Verdict
**UNCHANGED** — Market/snapshot generation advanced, but instrument universe, exclusions, tradability, and trading activity remain materially consistent with prior baseline; no observable liquidity/spread data exists to support a pass/fail spread check.

## Market (`/home/stocks/state/business-market.json`)
- `generatedAt`: 1795717929962 (2026-11-27), `date`: 2026-11-27.
- Instruments: **29 total**, **26 tradable**, **3 excluded**.
- Excluded: `NVDA` (equities/nasdaq, tradable false) — "move of 31.5% on 2026-11-23 is beyond what a stocks can do"; `CL` (futures/alphavantage, tradable false) — "30.5% of expected sessions missing"; `GC` (futures/alphavantage, tradable false) — "no cached series".
- `gaps`: empty (`[]`).

## Quote/Depth Data Limitation
- Instrument records contain OHLC-derived/metadata fields (`last`, returns, bars, age, move/missing-session stats) only. **No `bid`, `ask`, `spread`, or `depth` fields exist.**
- **DATA LIMITATION — not a passed spread check.** No spread/depth concerns can be confirmed or cleared from available data; do not infer liquidity quality.

## Snapshot (`/home/stocks/state/business-snapshot.json`)
- `generatedAt`: 1795717929973 (2026-11-27), capital 1,000,000 IDR.
- Account: NAV 933,129.87 IDR; cash 933,411.28 IDR; gross 284,509.04 IDR; net -281.41 IDR; leverage 0.3049; realized PnL -63,738.22 IDR; fees 6,919.48 IDR; drawdown 6.687%; open positions 2.
- Positions: `AAPL` long 0.02179094 (142,113.82 IDR, uPnL +1,266.44); `GLD` short 0.02370978 (142,395.23 IDR, uPnL +2,521.14).
- Activity/risk: 28 orders, 28 fills recorded; `risk.tradesToday`: 0; `risk.killSwitch`: false; no `refusals` field observed in snapshot. **DATA LIMITATION:** refusals count cannot be independently verified beyond absence of field.

## Comparison vs Prior Baseline
- Baseline: market gen 1795717329976, 29 instruments, 26 tradable, excluded NVDA/CL/GC, gaps empty, no quote fields; snapshot gen 1795717329988, 28 orders, 0 refusals, 0 tradesToday.
- Current: market gen +600ms, same universe/exclusions/gaps/quote-field absence; snapshot gen +59985ms, same order/fill count (28/28), tradesToday 0, 2 open positions, drawdown ~6.69%. **No material change** observed.