# Standing Compliance Patrol — 2026-11-20 17:27

**Verdict: CLEAR** — no breach. All eight hard limits are UNCHANGED and within bounds; zero risk warnings; kill switch off.

**Source of truth:** `state/business-snapshot.json` — `date: 2026-11-20`, `generatedAt: 1795166830970` (2026-11-20T09:27:10.970Z ≈ 17:27 UTC+8). Every figure below traces to a field in that file. No limit has been loosened.

## Boundary regime (confirmed)
The snapshot's compliance policy is `paper_only` — evidenced by strategy `GLD-momentum-lookback30-threshold0`, `notes`: "cleared the compliance policy: paper_only, tradable_instrument, validated". Under that paper-only policy:
- **Live trading: OFF** — orders are simulated, not routed to any exchange.
- **Real capital: OFF** — `capital.amount` 1,000,000 IDR and `account.nav` 931,748.83 IDR are a simulated book.
- **External publishing: OFF** — no signals or results are distributed outside the organization.
- The entity is an **AI research and simulated-trading organization**, not a licensed broker, investment adviser, or fund manager.

These are qualitative facts derived from the `paper_only` policy. The snapshot holds no boolean "live trading off" / "real capital off" / "publishing off" field, and none was invented; the boundary rests on the policy, not on numeric fields.

## Hard-limit compliance (all eight UNCHANGED)
| Limit | Source key | Bound | Measured (source) | Within |
|---|---|---|---|---|
| One instrument | `risk.limits.maxPositionPct` | 20% NAV | **15.01%** — GLD 139,846.23 and IWM 139,846.23 (tied); AAPL 14.91% — `positions[].valueIdr / account.nav` | Yes |
| Whole book | `risk.limits.maxGrossExposurePct` | 100% NAV | **44.93%** — `account.gross` 418,651.63 / `account.nav` 931,748.83 | Yes |
| Leverage | `risk.limits.maxLeverage` | 2x | **0.4493x** — `account.leverage` | Yes |
| Drawdown | `risk.limits.maxDrawdownPct` | 25% | **6.83%** — `account.drawdownPct` | Yes |
| Daily loss | `risk.limits.maxDailyLossPct` | 5% | **−4.85%** — worst per-order `riskApproval.measured.dailyChangePct`, `ord_mw4fm4yh011` (no account-level field) | Yes |
| Open positions | `risk.limits.maxOpenPositions` | 6 | **3** — `account.openPositions` | Yes |
| Trades/day | `risk.limits.maxDailyTrades` | 20 | **2** — `risk.tradesToday` | Yes |
| One order | `risk.limits.maxOrderNotionalPct` | 20% NAV | **16.35%** — max `order.notionalIdr` 152,374.02 / NAV 931,748.83, `ord_mw0eheuq001` (no top-level `orderPctOfNav` field) | Yes |

## Order control
- **No risk-opening order without a promoted strategy.** Every entry carries a backed/promoted strategy (e.g. `ord_mwn41qbt001` → `IWM-mean_reversion-entry1-5-period10`, `backingStrategy.promotedBy: quality_assurance`, `promotedAt: 1795066165915`).
- **Risk-reducing orders are never blocked.** Orders whose strategy is not promoted appear only as `"orphan exit: strategy … is not promoted"` with `reduceOnly: true` and `status: "filled"` (e.g. `ord_mwk6t684001` XOM, `ord_mwe95qfj003` GLD, `ord_mwe95qen001` NVDA).

## Operational status
- **riskApproval warnings: 0** — all 26 orders carry `warnings: []`.
- **Orders: 26, all `status: "filled"`** — 26 matching fills.
- **Kill switch: OFF** — `risk.killSwitch: false`.
- **Promoted strategies: 4** (current `promotedAt`): `XOM-trend-fast10-slow30` 1795166830580 (latest, 2026-11-20T09:27:10.580Z), `IWM-mean_reversion-entry1-5-period10` 1795166830560, `AAPL-trend-fast10-slow20` 1795166830546, `GLD-momentum-lookback30-threshold0` 1795154863611.
