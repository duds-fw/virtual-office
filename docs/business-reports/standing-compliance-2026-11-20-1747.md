# Standing Compliance Patrol — 2026-11-20 17:47 (local)

**VERDICT: CLEAR — no hard limit breached; all eight limits UNCHANGED and within bound.**

Sole authority: `/home/stocks/state/business-snapshot.json` (`date` 2026-11-20, `generatedAt` 1795168030826 = 2026-11-20T09:47:10.826Z). Every figure below is measured from that file.

## 1. Eight hard limits — UNCHANGED

| Hard limit (UNCHANGED) | Bound | Measured from source | Result |
|---|---|---|---|
| One instrument | 20% NAV | max position 15.01% NAV — GLD/IWM 139,846.23 each ÷ NAV 931,748.83 (AAPL 14.91%) | CLEAR |
| Whole book (gross) | 100% NAV | 44.93% NAV — 418,651.63 ÷ 931,748.83 | CLEAR |
| Leverage | 2x | 0.4493x — 418,651.63 ÷ 931,748.83 | CLEAR |
| Drawdown | 25% | 6.83% — `account.drawdownPct` 0.06825117320482142 | CLEAR |
| Daily loss | 5% | worst per-order −4.85% — `ord_mw4fm4yh011` −0.04851372589834912 | CLEAR |
| Open positions | 6 | 3 — `account.openPositions` | CLEAR |
| Trades/day | 20 | 2 — `risk.tradesToday` | CLEAR |
| One order | 20% NAV | 16.35% — `ord_mw0eheuq001` 152,374.02 ÷ current NAV 931,748.83 | CLEAR |

Bounds are `risk.limits.{maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2, maxDrawdownPct 0.25, maxDailyLossPct 0.05, maxOpenPositions 6, maxDailyTrades 20, maxOrderNotionalPct 0.2}`. There is no account-level `dailyChangePct` field: daily loss is measured at `orders[].riskApproval.measured.dailyChangePct`. There is no top-level `orderPctOfNav`: the one-order figure is max `orders[].notionalIdr` ÷ current `account.nav` (that order's own measured NAV at check time was 982,240.37).

## 2. Boundaries — UNCHANGED

- **paper_only**: confirmed — validation note "cleared the compliance policy: paper_only, tradable_instrument, validated".
- **Live trading OFF; real capital OFF; external publishing OFF; not a licensed broker, adviser or fund manager**: standing boundaries, UNCHANGED. The snapshot contains no field enabling live routing, real-capital deployment or external publishing; `capital` is a simulated 1,000,000 IDR book.

## 3. Strategy promotion control

Four strategies carry `status: "promoted"`, with current `promotedAt`:

- `XOM-trend-fast10-slow30` — 1795168030607 (2026-11-20T09:47:10.607Z)
- `GLD-momentum-lookback30-threshold0` — 1795154863611 (2026-11-20T06:07:43.611Z)
- `IWM-mean_reversion-entry1-5-period10` — 1795168030589 (2026-11-20T09:47:10.589Z)
- `AAPL-trend-fast10-slow20` — 1795168030570 (2026-11-20T09:47:10.570Z)

These are exactly the four `strategyId`s in `decisions[]`. No risk-opening order without a promoted strategy: the order carrying an explicit `backingStrategy` also records `strategyPromotedAt` 1795066165915. Risk-reducing orders (`reduceOnly: true`) are never blocked: all are `status: filled` with `warnings: []` (e.g. `ord_mw0eheuq001`).

## 4. Control telemetry

- 26 orders, all `status: "filled"`; `riskApproval.warnings` empty on every order — **0 warnings**.
- No account-level `dailyChangePct` field (per-order only).
- `risk.killSwitch: false` — **kill switch OFF** (`killSwitchFile` "risk-kill-switch").
