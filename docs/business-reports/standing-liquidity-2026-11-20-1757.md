# Standing Liquidity Patrol — 2026-11-20

**Verdict: NORMAL.** No degradation signal. `gaps` is empty (`[]`); the two untradable instruments are long-standing standing exclusions, not new failures.

**Source / provenance**
- Market: `business-market.json` — `date` 2026-11-20, `generatedAt` 1795168630831.
- Snapshot: `business-snapshot.json` — `date` 2026-11-20, `generatedAt` 1795168630860.

## Instrument coverage (market source)
- Total instruments: **28** (`instruments[]` length).
- Tradable: **26**; untradable: **2** (CL, GC).
- Gaps verdict: **none** — `gaps: []`. No new or unresolved coverage gaps.

## Data integrity — untradable instruments
Both are **PRE-EXISTING standing exclusions, not new failures**:
- **CL** — untradable; reason "30.4% of expected sessions missing" (`missingSessions: 49`, `bars: 112`). Standing exclusion, not a new failure.
- **GC** — untradable; reason "no cached series" (`bars: 0`). Standing exclusion, not a new failure.

## Worst returns — PER-INSTRUMENT MARKET RETURNS (not book P&L)
Instrument price returns from the market source — **not** book P&L and **not** losses the book took.
- Worst 1-day: **AMZN −3.87%** (`ret1d: -0.038731605288713`).
- Worst 20-day: **NVDA −31.21%** (`ret20d: -0.31209650817586365`).

## Order / fill reconciliation (snapshot)
- Orders: **26**, all `status: filled` (0 non-filled).
- Fills: **26**, one per order; all `orderId` values unique and each matches a filled order.
- Unsettled orders: **0**.
