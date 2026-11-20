# Standing Reconciliation — 2026-11-20

Source: `/home/stocks/state/business-snapshot.json` (sole authority). Snapshot `date`: `2026-11-20`; `generatedAt`: `1795157230863` (2026-11-20T06:47:10.863Z).

## Verdict
CLEAR — no cash or position mismatch found; all checks reconcile and no order is unsettled.

## Checks
- **cash + net = NAV**: cash `792789.663604439` + net `138959.1631907396` = `931748.8267951786` = NAV `931748.8267951786`. Δ = 0.
- **gross = Σ position values**: AAPL `138959.1631907396` + GLD `139846.23175833176` + IWM `139846.23175833176` = `418651.6267074031` = account.gross `418651.6267074031`. Δ = 0.
- **net = long − short**: long (AAPL+IWM) `278805.39494907136` − short (GLD) `139846.23175833176` = `138959.1631907396` = account.net `138959.1631907396`. Δ = 0.
- **orders vs fills**: 26 orders / 26 fills. All 26 `status: filled`, each with exactly one fill (`fill.orderId` resolves 1:1); all 26 order IDs unique and all 26 fill IDs unique. Unmatched or duplicate: 0.
- **unsettled orders**: 0 — no `pending`/`open`/`partial` status present.

## Hard limits — UNCHANGED
maxPositionPct 0.2; maxGrossExposurePct 1; maxLeverage 2; maxDrawdownPct 0.25; maxDailyLossPct 0.05; maxOpenPositions 6; maxDailyTrades 20; minNotionalIdr 5000; maxOrderNotionalPct 0.2; killSwitch false. No limit loosened.
