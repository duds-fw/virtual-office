# Standing Liquidity Patrol — 2026-11-20 17:37

**Verdict: NORMAL.** No degradation signal: `gaps` is empty and coverage is unchanged. Two instruments (CL, GC) are untradable, but both are pre-existing standing data-integrity exclusions, not new failures — no instrument newly became untradable. Order/fill reconciliation is clean.

Sources (sole authority): `state/business-market.json` (date `2026-11-20`, generatedAt `1795167430832`) and `state/business-snapshot.json` (date `2026-11-20`, generatedAt `1795167430868`).

## Instrument coverage (market source)
- Total instruments: **28**
- Tradable: **26**; untradable: **2** (CL, GC)
- Gaps verdict: **NONE** — `gaps` is `[]` in the market source.

## Data-integrity verdict — untradable instruments
- **CL** — degraded / untradable: `bars` = 112, `missingSessions` = 49, reason "30.4% of expected sessions missing".
- **GC** — degraded / untradable: `bars` = 0, reason "no cached series".

## Worst returns — PER-INSTRUMENT MARKET RETURNS (NOT book P&L)
These are the instruments' own market price returns, not losses the office/book took.
- Worst 1-day: **AMZN −3.87%** (`ret1d` = −0.038731605288713).
- Worst 20-day: **NVDA −31.21%** (`ret20d` = −0.31209650817586365).

## Order / fill reconciliation (snapshot)
- Orders: **26**, all with `status: filled` (26 filled, 0 non-filled).
- Fills: **26**, one per order; 26 unique order IDs, 26 unique fill IDs, and 26 unique fill `orderId` values matched 1:1 to orders.
- Unsettled: **0** — every filled order has exactly one matching fill.
