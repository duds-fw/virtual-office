# Standing portfolio patrol — 2026-11-11 13:07

Source: `state/business-snapshot.json`, `state/business-market.json` (both generatedAt 1794373537336 / 1794373537319).

**Capital:** starting capital 1000000 IDR, NAV 934847.72 (−6.52% from start, realizedPnl −23689.54, fees 3558.52). Cash 662156.05 = 70.8% of NAV. Drawdown 6.52% against maxDrawdownPct 0.25; killSwitch false; tradesToday 0 of 20.

**Exposure:** gross 564787.15 = 60.4% of NAV, leverage 0.604 against maxLeverage 2; net 272691.67. Four open positions of a 6-slot cap: GLD short 146047.74 (15.6% NAV), AAPL long 144443.17 (15.5%), NVDA long 137984.95 (14.8%), XOM long 136311.29 (14.6%) — all under maxPositionPct 0.2. Unrealised total −37904.23 (NVDA −19784.80, XOM −19072.24, GLD −2177.37, AAPL +3130.19). All four symbols tradable; CL (31.1% sessions missing) and GC (no series) remain untradable.

**One risk:** three of the four positions — XOM, NVDA, GLD — were opened by strategies the desk demoted on 2026-11-10 (`demotedBy: desk-remeasurement`, OOS Sharpe below the 0.5 floor). No promoted sleeve now manages them, while NVDA has fallen 21.1% over 20 days (ret20d −0.2105) and XLE/XOM energy exposure is down 6–8% over the same window.

**One opportunity:** three sleeves are freshly validated and promoted — IWM mean-reversion (OOS Sharpe 1.24), JPM mean-reversion 1.5σ (OOS 1.62), AAPL 10/20 trend (OOS 1.66) — and both IWM and JPM sit in instruments with positive 20-day returns (+1.7%, +2.3%), yet 70.8% of NAV is idle cash because both were `skipped: below the notional floor` (minNotionalIdr 5000) at the last intake.

**One action:** at the next intake, reconcile the demoted-sleeve positions — close XOM, NVDA and GLD or re-attach each to a promoted sleeve with an explicit thesis — so no open position is left without a validating strategy. Recommendation only; no order issued by this patrol.
