# Standing intelligence refresh — 2026-11-20 17:47

**VERDICT: NORMAL.** `gaps` is empty and the only non-tradable instruments are long-standing exclusions. Nothing this run indicates a new failure.

## Instrument coverage
- Total instruments: **28**; tradable: **26**; non-tradable: **2**.
- Gaps verdict: `gaps` is `[]` (empty) — no coverage gaps this run.
- The 2 non-tradable names are **PRE-EXISTING standing data-integrity exclusions, not new failures**:
  - CL (futures/commodity): `tradable: false`, **112 bars / 49 missing sessions**, reason "30.4% of expected sessions missing".
  - GC (futures): `tradable: false`, **0 bars**, reason "no cached series".

## Worst returns — PER-INSTRUMENT MARKET RETURNS, NOT book P&L
These are market price returns of the instruments, **not office book P&L and not strategy/office losses**.
- Worst 1-day return: **AMZN −3.87%** (`ret1d` = −0.038731605288713).
- Worst 20-day return: **NVDA −31.21%** (`ret20d` = −0.31209650817586365).

## Candidate shortlist
- Menu size: **41**; evaluated: **1107**; entries: **40**; passing all five checks: **4** (`passes: true`).
- Five criteria (current source values; none loosened): `minSharpe` 1; `maxDrawdown` 0.25; `minTrades` 30; `minOutOfSampleTrades` 10; `requireOutOfSampleSharpe` 0.5.

## Promoted strategies (current promotedAt)
Four promoted, with promotedAt as recorded in source:
- XOM trend 10/30 — `1795168030607` (2026-11-20T09:47:10.607Z)
- GLD 30-Day Momentum (threshold 0) — `1795154863611` (2026-11-20T06:07:43.611Z)
- IWM Mean Reversion Entry1-5 period10 — `1795168030589` (2026-11-20T09:47:10.589Z)
- AAPL 10/20 trend — `1795168030570` (2026-11-20T09:47:10.570Z)

No new promotion occurs until independent validation.

## Sources
- `business-market.json` — date 2026-11-20, `generatedAt` 1795168030805 (2026-11-20T09:47:10.805Z). Coverage/CL/GC/gaps; returns.
- `business-candidates.json` — date 2026-11-20, `generatedAt` 1795154863576 (2026-11-20T06:07:43.576Z). Menu/evaluated/entries/criteria/passes.
- `business-snapshot.json` — date 2026-11-20, `generatedAt` 1795168030826 (2026-11-20T09:47:10.826Z). Promoted status/promotedAt.
