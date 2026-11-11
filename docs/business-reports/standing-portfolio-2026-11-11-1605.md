# Standing portfolio patrol — 2026-11-11 16:05

Source: `state/business-snapshot.json` (date 2026-11-11, generatedAt 1794384337354) and `state/business-market.json`.

**Capital:** starting capital 1,000,000 IDR, NAV 929,823.02 (−7.02% from start, realisedPnl −42,976.92, fees 3,830.72). Cash 797,980.00 = 85.8% of NAV. Drawdown 7.02% against maxDrawdownPct 0.25; killSwitch false; tradesToday 1 of 20.

**Exposure:** gross 416,111.43 = 44.75% of NAV, leverage 0.448 against maxLeverage 2; net 131,843.02. Three open positions of a 6-slot cap: NVDA long 130,431.96 (14.03% NAV), GLD short 142,134.20 (15.29%), AAPL long 143,545.27 (15.44%) — all under maxPositionPct 0.20. Unrealised total −23,369.34 (NVDA −27,337.79, GLD +1,736.17, AAPL +2,232.28). All three symbols tradable; CL and GC remain untradable.

**One risk:** roughly 65% of gross sits in NVDA and GLD, which were opened by strategies the desk demoted on 2026-11-10 (`demotedBy: desk-remeasurement`, OOS Sharpe below the 0.5 floor). No promoted sleeve now manages them, and NVDA carries the largest unrealised loss (−27,337.79). MaxDailyLossPct is at 92.4% utilisation, leaving only 3,514 IDR of headroom.

**One opportunity:** four sleeves are promoted and validated — XOM-trend 15/20, IWM mean-reversion 1.5σ/10, JPM mean-reversion 1.5σ/10, AAPL 10/20 trend — yet 85.8% of NAV is idle cash because three of them (XOM, IWM, JPM) were `skipped: below the notional floor` (minNotionalIdr 5,000) at the last intake.

**One action:** at the next intake, reconcile the demoted-sleeve positions — close NVDA and GLD or re-attach each to a promoted sleeve with an explicit thesis — and revisit minNotionalIdr so promoted IWM/JPM can deploy into the idle cash. Recommendation only; no order issued by this patrol.