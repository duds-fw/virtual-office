# Standing Liquidity Patrol — 2026-11-27 02:10

## Verdict
**UNCHANGED** — Market/snapshot structure and key counts match prior baseline; no new tradability, gap, or execution anomalies observable from available data.

## Market (`/home/stocks/state/business-market.json`)
- `generatedAt`: 1795713729956 (baseline 1795713129945) — refreshed, no material change.
- Instruments: **29 total**, **26 tradable**, **3 excluded**. Gaps: `[]`.
- Exclusions: `NVDA` (equities, false) — "move of 31.5% on 2026-11-23 is beyond what a stocks can do"; `CL` (futures, false) — "30.5% of expected sessions missing"; `GC` (futures, false) — "no cached series".
- **DATA LIMITATION — not a passed spread check**: no `bid`, `ask`, `spread`, or `depth` fields exist in instrument records. Liquidity/spread quality cannot be verified from this file.

## Snapshot (`/home/stocks/state/business-snapshot.json`)
- `generatedAt`: 1795713729967 (baseline 1795713129964).
- Account: NAV **933,129.87 IDR**, cash **933,411.28 IDR**, gross **284,509.04 IDR**, net **-281.41 IDR**, leverage **0.3049**, drawdown **6.687%**, realized PnL **-63,738.22 IDR**, fees **6,919.48 IDR**.
- Activity/risk: **28 orders**, **28 fills**, `risk.tradesToday` **0**, `risk.killSwitch` false. **Refusals field not present** in snapshot (DATA LIMITATION; baseline reported 0 refusals).
- Open positions (**2**): `AAPL` buy 0.02179094 @ 6,521,692.78 IDR, value 142,113.82 IDR, unrealized +1,266.44 IDR; `GLD` sell 0.02370978 @ 6,005,760.45 IDR, value 142,395.23 IDR, unrealized +2,521.14 IDR.

## Liquidity/Spread Concerns
- No quote depth/spread data available; cannot assess executable liquidity. Observable proxy only: excluded/illiquid candidates remain `CL` (missing sessions) and `GC` (no cached series); `NVDA` excluded for abnormal move, not liquidity. No order refusals observed in available fields; `tradesToday=0`.

## Material Change vs Baseline
None material. Counts/exclusions/gaps/quote-field absence unchanged; snapshot activity counts unchanged (28 orders, 0 tradesToday); positions remain AAPL long / GLD short.