# Standing Liquidity Patrol — 2026-11-20 16:37 (UTC+8)

**Verdict: NORMAL.** All 26 orders reconcile 1:1 to 26 fills with 0 unsettled; risk hard limits are unchanged and within bounds; `gaps` is empty. The only non-tradable instruments are the two known recurring data cases (CL, GC).

Source timestamps: `business-market.json` generatedAt `1795163830857` (2026-11-20T08:37:10.857Z); `business-snapshot.json` generatedAt `1795163830894` (2026-11-20T08:37:10.894Z); source `date` 2026-11-20.

## Instrument coverage
From `state/business-market.json`: total **28**, tradable **26**, `gaps` **empty (0)**.

Untradable (2):
- **CL** — `tradable: false`; bars 112, missingSessions 49; reason: "30.4% of expected sessions missing".
- **GC** — `tradable: false`; bars 0; reason: "no cached series".

## Worst per-instrument market returns — NOT book P&L
These are per-instrument **market price returns** from `business-market.json`; they are **not** the book's realised or unrealised P&L.
- Worst 1d: **AMZN −3.87%** (`ret1d` −0.038731605288713).
- Worst 20d: **NVDA −31.21%** (`ret20d` −0.31209650817586365).

The account has no `dailyChangePct` field; book unrealised P&L is per-position (`unrealisedPnlIdr`). Per-order `riskApproval.measured.dailyChangePct` values are risk-check measures, not book P&L.

## Order / fill reconciliation
From `state/business-snapshot.json`:
- Orders **26**: 26 `filled`, 0 open/pending. Unique order IDs **26/26**.
- Fills **26**: unique fill IDs **26/26**; 26 distinct `orderId` references map 1:1 to the 26 orders.
- **0 unsettled** — every filled order has a matching fill; no duplicate IDs.

## Hard limits — UNCHANGED
`risk.limits` (snapshot): killSwitch `false`; maxPositionPct 0.20; maxGrossExposurePct 1.0; maxLeverage 2; maxDrawdownPct 0.25; maxDailyLossPct 0.05; maxOpenPositions 6; maxDailyTrades 20; minNotionalIdr 5000; maxOrderNotionalPct 0.20; killSwitchFile "risk-kill-switch". No limit loosened.

Observed within bounds: drawdown 6.83% / 25%; leverage 0.449 / 2; open positions 3 / 6; tradesToday 2 / 20.
