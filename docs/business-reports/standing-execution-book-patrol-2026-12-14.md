# Standing Execution-Book Patrol — 2026-12-14

Scope: routine execution/book patrol between scheduled intakes. Sources: `state/business-snapshot.json`, `node portfolio.js account`. Simulated capital only; live trading OFF.

## Book state
- NAV 908,844.51 IDR | cash 1,047,469.32 IDR | gross 684,050.38 IDR | leverage 0.7579x | drawdown 9.12%.
- Open positions: 5/6. Trades today: 0/20. Kill switch: off.

## Open positions (all sized ~15% NAV, within 20% limit)
- GLD (etfs, sell) 0.0219982078 @ 6,468,857.44, mark 6,267,468.89, value 137,873.08 IDR, uPnL +4,430.19 IDR (15.17% NAV).
- IWM (etfs, buy) 0.0281621701 @ 4,855,237.66, mark 4,841,430.75, value 136,345.20 IDR, uPnL -388.83 IDR (15.00%).
- MXNUSD (fx, sell) 148.0506487 @ 923.2727, mark 923.7248, value 136,758.05 IDR, uPnL -66.93 IDR (15.05%).
- CAT (equities, sell) 0.0140251602 @ 9,746,136.40, mark 9,747,230.00, value 136,706.46 IDR, uPnL -15.34 IDR (15.04%).
- EEM (etfs, buy) 0.1294050395 @ 1,053,804.30, mark 1,053,804.30, value 136,367.59 IDR, uPnL 0.00 IDR (15.00%).

## Execution / order health
- No orders placed today (tradesToday 0). No pending/refused orders visible in snapshot. Last 30 orders recorded in snapshot history (no new fills today).
- Each open position is backed by a promoted strategy (GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, MXNUSD-momentum-lookback30-threshold0, CAT-momentum-lookback40-threshold0, EEM-mean_reversion-entry1-period10). Confirmed.

## Issues
- None blocking. Gross exposure 75.27% leaves ~24.7% NAV headroom (one slot remaining). No kill switch, no limit breach.

## Action
- No execution action required. Next action: at next intake, re-evaluate GLD short (only position with material positive uPnL +4,430 IDR) against its promoted rule; do not add exposure without a fresh risk-engine check.
