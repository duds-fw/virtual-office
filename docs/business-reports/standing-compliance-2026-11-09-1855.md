# Standing Compliance Report — 2026-11-09 18:55

Source: `/home/stocks/state/business-snapshot.json` (snapshot date 2026-11-09, generatedAt 1794221695220).

- Capital 1,000,000 IDR; NAV 942,086.59; cash 803,751.66; gross 425,638.53; net 138,334.93; leverage 0.45x; realized PnL -23,689.54; fees 3,275.90; drawdown 5.79%; open positions 3.
- Risk posture: kill switch off; all configured limits respected (drawdown 5.79% vs 25% max, leverage 0.45 vs 2, gross 45.18% vs 100%, positions 3 vs 6, tradesToday 0 vs 20 cap). No risk-approval warnings on any recorded order.
- Positions: XOM buy 137,543 IDR unrealised -17,840; NVDA buy 144,443 IDR unrealised -13,326; GLD sell 143,652 IDR unrealised +219. XOM and NVDA remain underwater; NVDA/XOM received small follow-on buys (7,770 and 5,384 IDR) into losing positions.
- Orders: 14 orders, all status `filled`; latest activity is IWM buy 140,302 IDR and IWM sell 141,938 IDR round-trip, plus XLE sell 139,344 IDR reduction.
- Desk refusals/skips (8): below notional floor — XLE (XLE-trend-fast10-slow20), JPM (JPM-mean_reversion-entry1-period30), IWM (IWM-mean_reversion-entry1-5-period10); already at target — XOM trend 10/30, GLD momentum, NVDA mean-reversion, XOM 15/20, XOM 10/40.
- Strategies: 10 tracked (8 promoted, 2 research); no new promotions in snapshot (`promotions: []`).

Conclusion: no compliance breach; execution-only fills with logged skips; no pending promotions.
