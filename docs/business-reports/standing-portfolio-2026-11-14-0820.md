# Standing Portfolio Patrol — 2026-11-14 08:20

Sources: `state/business-snapshot.json` (`generatedAt` 1794615498148), `state/business-market.json` (`generatedAt` 1794615498126). Read-only; no state changed.

## Capital
- Starting capital 1,000,000 IDR (`capital.amount`, `capital.currency`).
- NAV 938,159.38 IDR (`account.nav`) — 61,840.62 below starting capital.
- Cash 797,005.85 IDR (`account.cash`) = 85.0% of NAV.
- Gross exposure 141,153.53 IDR (`account.gross`); `account.net` equals `account.gross`.
- Leverage 0.1505 (`account.leverage`) against limit 2 (`risk.limits.maxLeverage`).
- Realised P&L **-57,186.75 IDR** (`account.realizedPnl`); fees paid 4,960.02 (`account.feesPaid`); drawdown 6.18% (`account.drawdownPct`) against ceiling 25% (`risk.limits.maxDrawdownPct`).
- Kill switch off (`risk.killSwitch`), 0 trades today of limit 20 (`risk.tradesToday`, `risk.limits.maxDailyTrades`).

## Exposure
- 1 open position (`account.openPositions`, limit `risk.limits.maxOpenPositions` = 6): AAPL buy 0.0217909 units at 6,477,624.64 (`positions[0].priceIdr`), value 141,153.53 (`positions[0].valueIdr`), unrealised +306.15 (`positions[0].unrealisedPnlIdr`).
- Gross/NAV 15.05% (`account.leverage`) against `risk.limits.maxGrossExposurePct` = 1; the open AAPL position is 15.00% of NAV (`orders[2].riskApproval.measured.postPositionPctOfNav` = 0.15004710648749103) against `risk.limits.maxPositionPct` = 0.2. The single position is 100% of gross.
- Desk decisions (`decisions[]`): all three `skipped` — IWM and JPM "no entry signal", AAPL "already at target". `promotions[]` and `demotions[]` are empty this cycle.
- Failed data check: CL `tradable: false`, reason "30.5% of expected sessions missing" (`business-market.json`, CL entry). CL is not held.

## Risk (one)
Realised loss and drawdown: `account.realizedPnl` = -57,186.75 IDR against `capital.amount` = 1,000,000, with `account.nav` = 938,159.38 and `account.drawdownPct` = 0.06184062426880095 (6.18%) of the 25% ceiling (`risk.limits.maxDrawdownPct`). Every documented limit is currently clear; `risk.killSwitch` is false.

## Opportunity (one)
Idle cash 797,005.85 IDR (`account.cash`, 85.0% of NAV) against two promoted strategies holding no position: `IWM-mean_reversion-entry1-5-period10` (`status: "promoted"`, `metrics.outOfSample.sharpe` = 1.229892880366883) and `JPM-mean_reversion-entry1-5-period10` (`status: "promoted"`, `metrics.outOfSample.sharpe` = 1.6136065165061313). Both were skipped only for lack of a signal (`decisions[]`), and both instruments are tradable (`business-market.json`: IWM `tradable: true`, JPM `tradable: true`).

## Action (one)
Place no order this cycle: all three desk decisions are `skipped` (`decisions[]`), so deploy cash only when a promoted strategy (IWM, JPM or AAPL) emits an entry signal, sized within `risk.limits.maxOrderNotionalPct` = 0.2.
