# Standing Liquidity Patrol — 2026-11-27 03:40

## Verdict
**UNCHANGED** — Market and snapshot refresh timestamps advanced, but instrument coverage, exclusions, trading activity, and liquidity-observable fields are materially unchanged vs baseline.

## Market (`/home/stocks/state/business-market.json`)
- `generatedAt`: 1795719129966 (2026-11-27)
- Instruments: **29 total**, **26 tradable**
- Excluded: `NVDA` (equities, nasdaq) — "move of 31.5% on 2026-11-23 is beyond what a stocks can do"; `CL` (futures, alphavantage) — "30.5% of expected sessions missing"; `GC` (futures, alphavantage) — "no cached series"
- `gaps`: empty `[]`
- **DATA LIMITATION — not a passed spread check**: no `bid`, `ask`, `spread`, or `depth` fields exist in market records (grep verified). Liquidity/spread cannot be validated from available data; do not infer.

## Snapshot (`/home/stocks/state/business-snapshot.json`)
- `generatedAt`: 1795719129978 (2026-11-27)
- Account: NAV **933,129.87 IDR**, cash **933,411.28 IDR**, gross **284,509.04 IDR**, net **-281.41 IDR**, leverage **0.3049**, drawdown **6.687%**, open positions **2** (AAPL buy, GLD sell)
- Activity: **28 orders**, **28 fills**, **0 refusals** (`refusals: []`), **tradesToday 0** (`risk.tradesToday`)

## Liquidity/Spread Concerns (observable)
- No executable quote/depth data available; spread/liquidity quality unobservable. **DATA LIMITATION**.
- Exclusions indicate data/move anomalies (NVDA extreme move, CL missing sessions, GC no series), reducing tradable universe by 3 instruments.

## Baseline Comparison
| Metric | Baseline | Current | Change |
|---|---:|---:|---|
| Market generatedAt | 1795718529940 | 1795719129966 | +600026 ms |
| Instruments / tradable | 29 / 26 | 29 / 26 | None |
| Excluded | NVDA, CL, GC | NVDA, CL, GC | None |
| Gaps / quote fields | empty / none | empty / none | None |
| Snapshot generatedAt | 1795718529951 | 1795719129978 | +600027 ms |
| Orders / refusals / tradesToday | 28 / 0 / 0 | 28 / 0 / 0 | None |

**Material change:** none observed in coverage, exclusions, activity, or quote-field availability.