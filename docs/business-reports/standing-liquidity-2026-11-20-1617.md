# Standing Liquidity Patrol — 2026-11-20 16:17

**Verdict: NORMAL — 26/28 instruments tradable, full order/fill reconciliation (26/26 filled, 0 unsettled), hard limits UNCHANGED. No action required.**

Source timestamps (`date` 2026-11-20): market `generatedAt` 1795162630862; snapshot `generatedAt` 1795162630877.

## Instrument universe
- Total instruments: **28**
- Tradable: **26**
- `gaps`: **[]** (empty array — none)

## Untradable instruments (exact source reasons, bar counts)
- **CL** — tradable `false`, **112 bars**, reason: `"30.4% of expected sessions missing"` (missingSessions 49).
- **GC** — tradable `false`, **0 bars**, reason: `"no cached series"`.

## Worst returns (per-instrument market returns — NOT book P&L)
- Worst 1d: **AMZN −3.8731605288713%** (`ret1d` −0.038731605288713).
- Worst 20d: **NVDA −31.209650817586365%** (`ret20d` −0.31209650817586365).

These are per-instrument market price returns, not the book's profit and loss or account daily change. The `account` object carries no `dailyChangePct` field; the only `dailyChangePct` is the per-order `order.riskApproval.measured.dailyChangePct`. Do not read either figure above as an account daily change.

## Order / fill liquidity reconciliation
- Orders: **26**, all `status: filled` (0 open, 0 unsettled).
- Fills: **26**, each matching one filled order by `orderId`.
- Net: 26 orders / 26 fills, all filled, **0 unsettled** — fully reconciled.

## Hard limits — UNCHANGED
Restated from `risk.limits` (killSwitch `false`); no limit loosened:
- `maxPositionPct` 0.2 · `maxGrossExposurePct` 1 · `maxLeverage` 2
- `maxDrawdownPct` 0.25 · `maxDailyLossPct` 0.05
- `maxOpenPositions` 6 · `maxDailyTrades` 20
- `minNotionalIdr` 5000 · `maxOrderNotionalPct` 0.2 · `killSwitchFile` "risk-kill-switch"
