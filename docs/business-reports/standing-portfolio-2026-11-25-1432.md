# Standing portfolio patrol — 2026-11-25 14:32

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795617129866), `/home/stocks/state/business-market.json` (generatedAt 1795617129847). Simulated IDR only.

## Book
- Start capital 1,000,000 IDR; NAV 933,396.19 (-66,603.81, -6.66%); cash 933,411.28; gross 281,307.46 (30.14% of NAV); net -15.10 (cash + net = NAV).
- Realised P&L -63,738.22; fees 6,919.48; drawdown 6.66%; leverage 0.301x; 2 open positions; 0 trades today.

## Exposure
- Equities, AAPL buy: 0.02179094 units @ 6,454,342.03 IDR; value 140,646.18; unrealised -201.20; 15.07% of NAV.
- Etfs, GLD sell: 0.02370978 units @ 5,932,628.05 IDR; value 140,661.28; unrealised +4,255.09; 15.07% of NAV.
- Total gross 281,307.46 IDR = 30.14% of NAV; net unrealised +4,053.89.

## One risk
- Tightest: one instrument 20% NAV vs 15.07% observed (GLD 140,661.28; AAPL 140,646.18); 4.93 pp headroom. Kill switch off (`killSwitch: false`).
- Fixed caps unchanged: book 100% vs 30.14%; leverage 2x vs 0.301x; drawdown 25% vs 6.66%; daily loss 5% vs none recorded (0 trades); 6 positions vs 2; 20 trades/day vs 0; one order 20% vs 0.55% (latest `ord_mwu2xtwj001`, 5,070.14).

## One opportunity — research only, NOT a trade
- `CL-mean_reversion-entry1-5-period10` (research): Sharpe 2.36, OOS 2.55, 22 trades, 5 OOS trades, max drawdown 1.85%. Validation `fail`: 22 < 30 trades; notes say 6 OOS vs metrics 5, both < 10.
- CL is `tradable: false`: 51 missing sessions (30.7%); the CL decision is "refused" for data integrity. No order is placed.

## Failures / integrity
- Four records carry `validation.result: "pass"` plus nested `validation.refused` (14:32:09Z) and non-null `demotedAt`: `XLE-trend-fast10-slow20` (OOS -0.97), `XOM-trend-fast15-slow20` (-0.24), `XOM-trend-fast10-slow40` (0.40; 24 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55).
- `refusals: []` and `refusalCount: 0` contradict four nested refusals plus the CL "refused" decision; `demotions: []` contradicts 10 non-null `demotedAt` fields.
- `CL-mean_reversion-entry1-period10` stays promoted/pass on non-tradable CL: notes claim 11 OOS trades vs metrics 10, promotion reason cites OOS Sharpe 4.0855 vs measured 4.87.
- `XOM-trend-fast10-slow30` notes and promotion reason claim 13 OOS trades vs metrics and validation 17; `XOM-trend-fast15-slow20` validation notes claim OOS 0.6079 vs measured -0.24.
- `JPM-mean_reversion-entry1-5-period10` notes cite 1.007/1.623/64/14/5.21% vs measured 0.55/0.54/68/16/6.08%, yet pass; `XLE-trend-fast10-slow20` notes cite 1.81/2.26/61/14 vs measured 1.99/-0.97/46/17.
- `GLD-momentum-lookback30-threshold0-02` notes cite 1.458/1.247/91/22 vs metrics 1.413/1.061/92/23; `IWM-mean_reversion-entry1-5-period10` is promoted with non-null `demotedAt` 1795243670044 and notes 1.6272/1.2032/67/20 vs metrics 1.525/0.807/70/22.
- Thesis vs measured: `XOM-trend-fast10-slow40` claims OOS 1.9198/6.51% vs 0.3989/12.17%; `NVDA-mean_reversion-entry1-period20` claims 0.74/27 trades vs -0.63/29.
- `promotions` repeats the same five ids about ten times (e.g. `XOM-trend-fast10-slow30` at 1795617129607 and 1795616529605); `demotions: []` logs none.
- All 28 fills say `currency: "USD"` against IDR `priceIdr` and book (e.g. `fil_mwu2xtwj002`); market `gaps: []` despite 10 missing NVDA sessions and 51 CL sessions.

## One action inside the mandate
- Flag these records for QA reconciliation; leave both positions unchanged and place no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
