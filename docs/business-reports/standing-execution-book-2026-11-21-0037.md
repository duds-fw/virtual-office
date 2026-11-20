# Standing execution-book patrol — 2026-11-21 00:37

Snapshot generatedAt: 1795192630756 (00:37 UTC+8; reading wall clock 00:37:10). This is a patrol/refresh tick: the snapshot was read fresh, and while generatedAt advanced from the prior report in this family (1795191430773, 00:17 UTC+8, ~20 min earlier), every account, order and fill figure is byte-identical. The snapshot's own `date` field remains 2026-11-20 (the desk's business date has not rolled), even though this report is dated 00:37 UTC+8 on 2026-11-21. All figures below are read from the sole source (`state/business-snapshot.json`); no number is carried over unverified.

Book summary: NAV 931,748.83 IDR, cash 792,789.66 IDR, gross exposure 418,651.63 IDR, net exposure 138,959.16 IDR, leverage 44.93% (0.4493), 3 open positions, 2 trades today. Realised PnL -59,725.28 IDR, fees paid 6,637.67 IDR, drawdown 6.83%. Cash dominates the account; gross exposure is three roughly equal instrument lots — one long equity (AAPL) and two ETF legs (GLD short, IWM long).

Open positions (top-level `positions[]`; British spelling `unrealisedPnlIdr`, value is `valueIdr`):
- AAPL buy — position value 138,959.16 IDR, unrealised PnL -1,888.22 IDR (-1.36% of position value; 14.91% of NAV).
- GLD sell — position value 139,846.23 IDR, unrealised PnL 0.00 IDR (0.00% of position value; 15.01% of NAV).
- IWM buy — position value 139,846.23 IDR, unrealised PnL 0.00 IDR (0.00% of position value; 15.01% of NAV).

Order/fill reconciliation: 26 orders and 26 fills, reconciled 1:1 on `orderId` — every order has exactly one matching fill and every fill points to an order in the book. All 26 orders carry `status: filled`; none is open, partial or cancelled. No order was placed, amended or cancelled by this patrol. The most recent fills remain stamped at 1795154863xxx (unchanged); nothing new was submitted this tick — all four decisions below are `skipped`.

Account identity checks:
- NAV = cash + net: 792,789.663604439 + 138,959.1631907396 = 931,748.8267951786 — exact match to `account.nav`.
- Gross = sum of position `valueIdr`: 138,959.1631907396 + 139,846.23175833176 + 139,846.23175833176 = 418,651.6267074031 — exact match to `account.gross`.
- Leverage = gross / NAV = 418,651.6267074031 / 931,748.8267951786 = 0.4493181152 — exact match to `account.leverage`.
- `account.openPositions` = 3 matches the three entries in `positions[]`. No discrepancy.

Sizing checks:
- Largest single order notional: 152,374.02 IDR (`ord_mw0eheuq001`) = 16.3536% of NAV — under the 20% one-order cap.
- Smallest single order notional: 5,383.52 IDR (`ord_mw1i3kdg001`, XOM) — above the 5,000 IDR minimum-notional floor.
- Worst per-order daily change: -4.85% (`ord_mw4fm4yh011`, `riskApproval.measured.dailyChangePct` = -0.04851372589834912) — inside the 5% daily-loss limit.
- Largest instrument weight: 15.01% of NAV (GLD and IWM tied) — under the 20% one-instrument cap.
- Note: `orderPctOfNav` and `dailyChangePct` exist only nested under `riskApproval.measured` on individual orders; there is no top-level `orderPctOfNav` and no account-level `dailyChangePct` in the source. No warning flag is set anywhere (`warnings: []` on every order; 0 warnings).

Hard-limit register — all 10 fields UNCHANGED from baseline, none loosened, all in bound:
| Hard-limit field | Limit | Fresh reading | Status |
| --- | --- | --- | --- |
| `maxPositionPct` | 20% one instrument | 15.01% (GLD/IWM) | in bound, unchanged |
| `maxGrossExposurePct` | 100% whole book | 44.93% of NAV | in bound, unchanged |
| `maxLeverage` | 2x | 0.4493 | in bound, unchanged |
| `maxDrawdownPct` | 25% | 6.83% | in bound, unchanged |
| `maxDailyLossPct` | 5% | worst per-order -4.85% | in bound, unchanged |
| `maxOpenPositions` | 6 | 3 | in bound, unchanged |
| `maxDailyTrades` | 20 | 2 | in bound, unchanged |
| `maxOrderNotionalPct` | 20% one order | 16.3536% | in bound, unchanged |
| `minNotionalIdr` | 5,000 | 5,383.52 (min) | in bound, unchanged |
| `killSwitchFile` | `risk-kill-switch` | `killSwitch: false` (off) | in bound, unchanged |

Promoted strategies (4 with `status: promoted`), with `promotedAt` read fresh from this tick:
- AAPL-trend-fast10-slow20 — promotedAt 1795192630526 (freshly stamped this tick).
- IWM-mean_reversion-entry1-5-period10 — promotedAt 1795192630530 (freshly stamped this tick).
- XOM-trend-fast10-slow30 — promotedAt 1795192630536 (freshly stamped this tick).
- GLD-momentum-lookback30-threshold0 — promotedAt 1795154863611 (older stamp retained, not refreshed this tick).
Decision ledger: 4 decisions (XOM no entry signal; GLD, IWM, AAPL already at target), all `skipped`; `promotions: []`, `demotions: []`. The refreshed `promotedAt` stamps are re-validations of existing promoted strategies — this patrol promoted nothing and demoted nothing. Every open position is backed by one of these promoted strategies (AAPL, GLD, IWM), so no risk was opened without a promotion; XOM's promoted strategy produced no entry signal this tick.

Supporting sources: this snapshot carries the account, positions, orders, fills, risk limits, strategies and decision ledger used above. It contains no market-data or candidate-selection block, so no such figures are restated here; every claim above traces to a field in `state/business-snapshot.json`.

Action items: No position requires closing or immediate attention. Account identities reconcile exactly, orders and fills reconcile 1:1, and every hard limit is in bound with none loosened. Kill switch is off; no order was placed and nothing was promoted this patrol — this is a patrol/refresh tick only. All four desk decisions are `skipped`, so no order was generated and the open-position set is unchanged from the prior tick. Boundaries: live trading OFF, real capital OFF, external publishing OFF. This office is not a licensed broker, investment adviser or fund manager, and this report is not trading advice.

Clear report: CLEAR — consistent. NAV 931,748.83, cash 792,789.66, gross 418,651.63, net 138,959.16, leverage 0.4493, 3 open positions, 2 trades today; 26 orders / 26 fills 1:1 and all filled; all 10 hard-limit fields unchanged and in bound, 0 warnings, no orders placed, no promotions or demotions. The fresh figures support the verdict. These checks will be run by the orchestrator.
