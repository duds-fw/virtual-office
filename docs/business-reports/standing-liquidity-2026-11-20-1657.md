# Standing Liquidity Patrol — 2026-11-20 16:57

**Verdict: NORMAL** — all 26 tradable instruments healthy, `gaps` empty, order/fill book fully reconciled; 2 instruments excluded on data-integrity grounds (below).

Sources (sole authority): `state/business-market.json` (date `2026-11-20`, `generatedAt` `1795165030855`); `state/business-snapshot.json` (date `2026-11-20`, `generatedAt` `1795165030887`).

## 1. Instrument coverage (market source)
- Total instruments: **28**
- Tradable: **26**
- Untradable: **2** (CL, GC)
- Gaps verdict: `gaps` is `[]` — no instrument gaps flagged.

## 2. Data integrity — untradable instruments
- **CL** (futures / commodity, alphavantage): reason **"30.4% of expected sessions missing"** — `missingSessions` **49**, `bars` **112** (2026-06-12 → 2026-11-19), `longestHole` 3. `tradable: false`.
- **GC** (futures, alphavantage): reason **"no cached series"** — `bars` **0**. `tradable: false`.

## 3. Extremes — PER-INSTRUMENT MARKET RETURNS (NOT book P&L, NOT office losses)
- Worst 1-day return: **AMZN −3.87%** (`ret1d` −0.038731605288713).
- Worst 20-day return: **NVDA −31.21%** (`ret20d` −0.31209650817586365).

These are the market price returns of the instruments themselves, not realised or unrealised P&L of the book and not losses the office took.

## 4. Order / fill reconciliation (snapshot)
- Orders: **26**, all IDs unique, all with `status: filled`.
- Fills: **26**, all IDs unique; every fill `orderId` matches exactly one order (1:1).
- Unsettled: **0** — no order left unfilled and no fill without an order.
