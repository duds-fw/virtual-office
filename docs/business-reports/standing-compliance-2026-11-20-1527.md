# Standing Compliance Patrol — 2026-11-20

**Verdict: CLEAR** — all eight hard limits UNCHANGED and within bounds; no breach.

Source: `state/business-snapshot.json` — `date` 2026-11-20, `generatedAt` 1795159630913 (2026-11-20T07:27:10.913Z / 15:27:10 UTC+8). NAV 931,748.83 IDR.

## Hard limits (source-enforced, UNCHANGED)

| Limit | Enforced value (`risk.limits`) | Observed (source-derived) | Verdict |
|---|---|---|---|
| Max order notional % NAV | 20% (`maxOrderNotionalPct` 0.2) | 16.35% — `ord_mw0eheuq001`, 152,374.02 / 931,748.83 | UNCHANGED |
| Max single position % NAV | 20% (`maxPositionPct` 0.2) | 15.01% max (GLD/IWM) | UNCHANGED |
| Max daily loss % | 5% (`maxDailyLossPct` 0.05) | no account-level daily P&L field; kill switch off; worst measured per-order −4.85% | UNCHANGED |
| Max drawdown % | 25% (`maxDrawdownPct` 0.25) | 6.83% (`account.drawdownPct`) | UNCHANGED |
| Max gross exposure % NAV | 100% (`maxGrossExposurePct` 1) | 44.93% — gross 418,651.63 / 931,748.83 | UNCHANGED |
| Max leverage | 2x (`maxLeverage` 2) | 0.4493x (`account.leverage`) | UNCHANGED |
| Max open positions | 6 (`maxOpenPositions`) | 3 (`account.openPositions`) | UNCHANGED |
| Max daily trades | 20 (`maxDailyTrades`) | 2 (`risk.tradesToday`) | UNCHANGED |

## One-order sizing
max(order.notionalIdr) = 152,374.02 from **`ord_mw0eheuq001`** (GLD buy) ÷ NAV 931,748.83 = **16.35%** < 20% cap. Computed from source (no `orderPctOfNav` field used).

## Max-position symbols (% NAV = position.valueIdr / account.nav)
- GLD **15.01%** (139,846.23)
- IWM **15.01%** (139,846.23)
- AAPL **14.91%** (138,959.16)

Max 15.01%; none at the 20% cap.

## Daily-loss attribution
No account-level daily P&L field exists in source, and the kill switch is off. `dailyChangePct` lives only at `order.riskApproval.measured.dailyChangePct`, not on the account. Worst non-null per-order value: **−4.85%** (`ord_mw4fm4yh011`, IWM), within the 5% cap.

## Risk approvals, kill switch, activity
- 26 orders; **0** riskApproval warnings (all `warnings: []`).
- Kill switch: **OFF** (`risk.killSwitch` false; file `risk-kill-switch`).
- tradesToday **2 / 20**; open positions **3 / 6**.
