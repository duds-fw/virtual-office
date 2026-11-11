# Standing portfolio patrol — 2026-11-11 12:07 (product owner)

**Capital:** NAV 934847.7151215642 IDR against capital 1000000 IDR; cash 662156.0487484315; drawdownPct 0.06515228487843577 against maxDrawdownPct 0.25; realizedPnl -23689.53655960046; feesPaid 3558.5232284045846; killSwitch false.

**Exposure:** gross 564787.1528564785 = 60.41% of NAV (leverage 0.604148829505387) against maxGrossExposurePct 1; openPositions 4 of maxOpenPositions 6; largest position GLD 146047.74324167287 = 15.62% of NAV against maxPositionPct 0.2 — inside the limit with 40921.80 IDR of headroom.

**One risk:** The book is one correlated factor. XOM 136311.28750952802, NVDA 137984.94762692903 and AAPL 144443.17447834855 are all long equities and total 418739.4096148056 = 44.79% of NAV and 74.14% of gross, leaving GLD 146047.74324167287 as the only offsetting leg. Those three already carry the loss that produced drawdownPct 0.06515228487843577 and realizedPnl -23689.53655960046, so the next equity leg down hits three positions at once; only 0.1848477151215642 of the maxDrawdownPct 0.25 budget remains to absorb it.

**One opportunity:** 662156.0487484315 IDR of cash is 70.83% of NAV and idle — gross sits at 60.41% of the maxGrossExposurePct 1 cap (370060.56 IDR of headroom) and 2 of 6 position slots are free — while 8 strategies sit un-promoted in research, the strongest being XOM-trend-fast15-slow20 (status research, endCapital 1495007.5962662685, totalReturn 0.49500759626626856, cagr 0.4182705724369007, sharpe 1.7080586217696259, maxDrawdown 0.13445759584767022).

**One action:** Run a sizing review of the promoted sleeve before promoting anything new — IWM-mean_reversion-entry1-5-period10 and JPM-mean_reversion-entry1-5-period10 were both skipped today "below the notional floor", so 2 of the 3 promoted strategies hold nothing while that cash idles. For each, decide whether its target sizing can clear minNotionalIdr 5000 or it should be demoted to research, then reallocate the freed slots.

Sources: state/business-snapshot.json (account, positions, risk.limits, strategies, decisions) and state/business-market.json (gaps [], CL and GC the only tradable:false instruments — no strategy in the snapshot references either).
