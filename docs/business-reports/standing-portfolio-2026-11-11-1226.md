# Standing Portfolio Patrol — 2026-11-11 12:26

**Capital:** NAV 934847.7151215642 IDR against capital 1000000 IDR. Cash 662156.0487484315. Drawdown 0.06515228487843577 (6.52%) vs maxDrawdownPct 0.25; realizedPnl -23689.53655960046, feesPaid 3558.5232284045846.

**Exposure:** Gross 564787.1528564785 = 60.4148829505387% of NAV (leverage 0.604148829505387) vs maxGrossExposurePct 1. openPositions 4 of maxOpenPositions 6. Largest position GLD 146047.74324167287 = 15.62% of NAV vs maxPositionPct 0.2 (20%).

**One risk:** Capital is eroding unwatched — NAV is 65152.2848784358 below the 1000000 base and three of four positions are underwater (XOM -19072.23629296671, NVDA -19784.803999964068, GLD -2177.3703798867446), while risk.tradesToday is 0 and killSwitch false: the desk is taking the drawdown with no de-risking action recorded.

**One opportunity:** Both promoted mean-reversion strategies hold live entries that only the sizing floor is blocking — IWM (sharpe 1.6621702941428051) and JPM (sharpe 1.0090987359627153) each skipped "below the notional floor" — against 662156.0487484315 idle cash (70.83% of NAV) and full maxLeverage 2 headroom.

**One action:** Re-size the IWM and JPM mean-reversion entries so their notional clears minNotionalIdr 5000 and the two promoted signals can execute into the idle cash — recommendation only, no order placed by this report.

Source: state/business-snapshot.json and state/business-market.json, both dated 2026-11-11; market integrity gaps [] with GC "no cached series" and CL "31.1% of expected sessions missing" (tradable false, neither currently held).
