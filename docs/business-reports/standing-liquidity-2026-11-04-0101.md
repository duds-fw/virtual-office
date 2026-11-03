# Standing Liquidity — 2026-11-04 01:01

Cash is 69.3% of NAV (cash 693,162.61 IDR, NAV 981,640.95 IDR), leverage 0.59, 4 open positions, kill switch off — standing liquidity ample.

Data freshness is uneven: crypto/FX/perps bars are current to 2026-11-03, while equities/ETFs/indices only reach 2026-11-02 with ~10 missing sessions. FX also shows the longest gap, 2 consecutive sessions.

Two futures instruments are non-tradable today, CL and GC, both reporting "no cached series"; they should be held out of any standing quote/order until the series refreshes.

Net effect: deployable cash is intact, but tradable universe is narrowed by the missing CL/GC series and stale FX two-session hole. No spread or borrow anomaly stands out beyond those gaps.