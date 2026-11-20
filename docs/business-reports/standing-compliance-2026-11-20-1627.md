# Standing Compliance Patrol — 2026-11-20

**Verdict: CLEAR** — all eight hard limits within bounds; all limits UNCHANGED.

- Source: `state/business-snapshot.json` (sole authority)
- generatedAt: `1795163230916` = 2026-11-20T08:27:10.916Z (16:27 UTC+8)
- date: 2026-11-20 · NAV: 931,748.83 IDR

## Hard limits (all UNCHANGED)

| Limit | Source-enforced | Observed | Verdict |
|---|---|---|---|
| One-order sizing (max order notional / NAV) | 20% (`maxOrderNotionalPct` 0.2) | 16.35% — `ord_mw0eheuq001` 152,374.02 / 931,748.83 | UNCHANGED |
| Max single position / NAV | 20% (`maxPositionPct` 0.2) | 15.01% IWM & GLD; 14.91% AAPL | UNCHANGED |
| Drawdown | 25% (`maxDrawdownPct` 0.25) | 6.83% (0.06825117) | UNCHANGED |
| Gross exposure / NAV | 100% (`maxGrossExposurePct` 1) | 44.93% (418,651.63 / 931,748.83) | UNCHANGED |
| Leverage | 2x (`maxLeverage` 2) | 0.4493x (0.44931812) | UNCHANGED |
| Daily loss | 5% (`maxDailyLossPct` 0.05) | No account-level daily P&L field; kill switch off; worst non-null per-order measured dailyChangePct -4.85% (`ord_mw4fm4yh011`) | UNCHANGED |
| Open positions | 6 (`maxOpenPositions`) | 3 / 6 | UNCHANGED |
| Trades today | 20 (`maxDailyTrades`) | 2 / 20 | UNCHANGED |

## Sizing detail (computed from source)

- **One order:** no `orderPctOfNav` account field exists; computed as `max(order.notionalIdr) / account.nav` = 152,374.02308076035 / 931,748.8267951786 = **16.35%**, order `ord_mw0eheuq001` (limit 20%).
- **Max single position / NAV** (`position.valueIdr / account.nav`): IWM **15.01%**, GLD **15.01%**, AAPL **14.91%**. IWM and GLD tie; AAPL is lower. None at the 20% cap.

## Daily-loss attribution, warnings, kill switch

- `dailyChangePct` is not an account field — it lives only at `order.riskApproval.measured.dailyChangePct` and is **not** the book's daily P&L. There is no account-level daily P&L field; kill switch is off (`risk.killSwitch: false`).
- Worst non-null per-order measured `dailyChangePct`: **-4.85%** (`ord_mw4fm4yh011`, -0.04851372589834912), within the 5% cap.
- `riskApproval` warnings: **0** across all **26** orders.
- Kill switch: **off** (`risk.killSwitch: false`; `killSwitchFile` `risk-kill-switch`).
- `tradesToday`: **2 / 20**. Open positions: **3 / 6** (AAPL, GLD, IWM).
