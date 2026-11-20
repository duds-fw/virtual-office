# Standing Settlement Reconciliation — 2026-11-20 (16:27)

Source: `/home/stocks/state/business-snapshot.json` (sole authority). All figures below trace to it.

- `date`: 2026-11-20
- `generatedAt`: 1795163230916 → 2026-11-20T08:27:10.916Z

## 1. Verdict

**CLEAR** — every identity, order/fill and settlement check passes. No discrepancy.

## 2. Identity checks

- **cash + net = NAV**: 792,789.66 + 138,959.16 = 931,748.83 = `account.nav` (source 931748.8267951786). Exact at source precision. ✓
- **gross = Σ position values**: 138,959.16 (AAPL) + 139,846.23 (GLD) + 139,846.23 (IWM) = 418,651.63 = `account.gross` (source 418651.6267074031). ✓
- **net = long − short**: long (buy AAPL 138,959.16 + buy IWM 139,846.23 = 278,805.39) − short (sell GLD 139,846.23) = 138,959.16 = `account.net` (source 138959.1631907396). ✓
- **position count**: `account.openPositions` = 3 = the 3 entries in `positions`. ✓

## 3. Order / fill reconciliation

- **Counts**: 26 orders, 26 fills.
- **Uniqueness**: 26/26 distinct order IDs; 26/26 distinct fill IDs; each `fill.orderId` maps 1:1 to a distinct order (no duplicates, no orphans).
- **All filled**: all 26 orders carry `status: filled`. **0 open / 0 unsettled orders.**
- **Largest single order**: `ord_mw0eheuq001`, `notionalIdr` 152,374.02 ÷ `account.nav` 931,748.83 = **16.35%** (computed from source; orders carry no top-level `orderPctOfNav` field).

## 4. Hard limits — UNCHANGED

Restated verbatim from `risk.limits`; no limit is looser:

- `maxPositionPct` 0.2 · `maxGrossExposurePct` 1 · `maxLeverage` 2
- `maxDrawdownPct` 0.25 · `maxDailyLossPct` 0.05
- `maxOpenPositions` 6 · `maxDailyTrades` 20
- `minNotionalIdr` 5000 · `maxOrderNotionalPct` 0.2
- `risk.killSwitch`: false · `risk.tradesToday`: 2

**All hard limits UNCHANGED.**
