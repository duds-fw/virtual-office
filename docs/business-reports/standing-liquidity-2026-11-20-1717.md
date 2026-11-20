# Standing Liquidity Patrol — 2026-11-20 17:17

**Verdict: NORMAL.** Feed has no gaps and the order/fill book is fully reconciled. Two instruments (CL, GC) are untradable with recorded data-integrity reasons and are excluded from tradable coverage — this is the steady state, not a degradation.

Sources: market `date` 2026-11-20, `generatedAt` 1795166230848 (2026-11-20T09:17:10.848Z); snapshot `date` 2026-11-20, `generatedAt` 1795166230881 (2026-11-20T09:17:10.881Z).

## Instrument coverage (business-market.json)
- Total instruments: **28**; tradable: **26**; untradable: **2** (CL, GC).
- Gaps verdict: **none** — `gaps` is `[]` (empty).

## Data integrity — every untradable instrument
- **CL** — `tradable: false`; reason "30.4% of expected sessions missing"; `missingSessions` 49 of `bars` 112.
- **GC** — `tradable: false`; reason "no cached series"; `bars` 0 (no cached series).

## Worst returns — PER-INSTRUMENT MARKET RETURNS, NOT book P&L
These are price returns of the instruments themselves, not losses the office took.
- Worst 1-day: **AMZN −3.87%** (`ret1d` −0.038731605288713).
- Worst 20-day: **NVDA −31.21%** (`ret20d` −0.31209650817586365).

## Order / fill reconciliation (business-snapshot.json)
- Orders: **26**, all `status: filled`; 26 distinct order IDs (unique).
- Fills: **26**, 26 distinct fill IDs (unique), 26 distinct `orderId` references matching the orders one-to-one.
- Unsettled: **0** — no order lacks a matching fill; no unfilled or partial status.
