# Standing Reconciliation — 2026-11-20 17:27

**VERDICT: CLEAR.** Every reconciliation check passes. No mismatches, no unsettled orders, no limit breaches.

**Sources (sole authority):** `state/business-snapshot.json` (date `2026-11-20`, `generatedAt` `1795166830970`) and `state/business-market.json` (date `2026-11-20`, `generatedAt` `1795166830940`). Settled book as of snapshot.

## Order / fill reconciliation

- Counts: 26 orders, 26 fills; all 26 order IDs unique; all 26 fill IDs unique.
- All 26 orders have `status: "filled"`; **0 unsettled/open orders**.
- 1:1 linkage: every fill's `orderId` matches an order `id` (26/26). No orphan or duplicate fills. — PASS

## Account identity checks

| Identity | Computed | Recorded | Result |
|---|---|---|---|
| NAV = cash + net | 792,789.663604439 + 138,959.1631907396 = 931,748.8267951786 | 931,748.8267951786 | PASS |
| Gross = sum(position valueIdr) | 138,959.1631907396 (AAPL) + 139,846.23175833176 (GLD) + 139,846.23175833176 (IWM) = 418,651.6267074031 | 418,651.6267074031 | PASS |
| Net = long − short | (AAPL 138,959.1631907396 + IWM 139,846.23175833176) − GLD 139,846.23175833176 = 138,959.1631907396 | 138,959.1631907396 | PASS |
| Leverage = gross / NAV | 418,651.6267074031 / 931,748.8267951786 = 0.4493181152128599 | 0.4493181152128599 | PASS |

- `openPositions` 3 (AAPL, GLD, IWM). Position P&L field is `unrealisedPnlIdr`: AAPL −1,888.2163172140265, GLD 0, IWM 0. Drawdown 0.06825117320482142 (6.83%).

## Risk-state confirmation

- Kill switch **OFF** (`risk.killSwitch = false`). `tradesToday` 2.
- Live state inside limits: leverage 0.4493 < 2x; drawdown 6.83% < 25%; gross 44.93% < 100%; open positions 3 ≤ 6; trades today 2 ≤ 20.
- Largest single order `ord_mw0eheuq001`: 152,374.02308076035 / NAV ≈ 16.35% < 20% (`maxOrderNotionalPct` 0.2). Worst nested per-order `riskApproval.measured.dailyChangePct` −0.0485 (≈ −4.85%, `ord_mw4fm4yh011`) < 5% (`maxDailyLossPct` 0.05). Snapshot has no top-level `orderPctOfNav` or account-level `dailyChangePct`; these are per-order nested fields only.
- Hard limits **UNCHANGED** — none loosened: `maxPositionPct` 0.2, `maxGrossExposurePct` 1, `maxLeverage` 2, `maxDrawdownPct` 0.25, `maxDailyLossPct` 0.05, `maxOpenPositions` 6, `maxDailyTrades` 20, `minNotionalIdr` 5000, `maxOrderNotionalPct` 0.2, `killSwitchFile` `risk-kill-switch`.

## Market data-integrity summary

- 28 instruments; 26 tradable; `gaps` = `[]` (empty).
- 2 non-tradable: **CL** — "30.4% of expected sessions missing"; **GC** — "no cached series". Both standing exclusions, not new. No instrument newly became untradable or suspicious.
