# Standing portfolio patrol — 2026-11-25 14:22

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795616529883), `/home/stocks/state/business-market.json` (generatedAt 1795616529864). Simulated IDR only.

## Book
- Start capital 1,000,000 IDR; NAV 933,396.19 (-66,603.81, -6.66%); cash 933,411.28; gross 281,307.46 (30.14% of NAV); net -15.10 (cash + net = NAV).
- Realised P&L -63,738.22; fees 6,919.48; drawdown 6.66%; leverage 0.30x; 2 open positions; 0 trades today.

## Exposure
- Equities, AAPL buy: 0.02179094 units @ 6,454,342.03 IDR; value 140,646.18; unrealised -201.20; 15.07% of NAV.
- Etfs, GLD sell: 0.02370978 units @ 5,932,628.05 IDR; value 140,661.28; unrealised +4,255.09; 15.07% of NAV.
- Total gross 281,307.46 IDR = 30.14% of NAV; net unrealised +4,053.89.

## One risk
- Tightest: one instrument 20% NAV vs 15.07% observed (GLD 140,661.28; AAPL 140,646.18); 4.93 pp headroom. Kill switch off (`killSwitch: false`).
- Fixed caps unchanged: book 100% vs 30.14%; leverage 2x vs 0.30x; drawdown 25% vs 6.66%; daily loss 5% vs none recorded (0 trades); 6 positions vs 2; 20 trades/day vs 0; one order 20% vs 0.55% (latest order 5,070.14).

## One opportunity — research only, NOT a trade
- `CL-mean_reversion-entry1-5-period10` (research): Sharpe 2.36, OOS 2.55, 22 trades, drawdown 1.85%. Validation `fail`: 22 < 30 trades; OOS trades 6 in notes vs 5 in metrics, both < 10.
- CL `tradable: false`: 51 missing sessions (30.7%); a CL decision is "refused" for data integrity. No order is placed.

## Failures / integrity
- Four records: `validation.result: "pass"` plus nested `validation.refused` at 14:22:09Z and non-null `demotedAt`: `XLE-trend-fast10-slow20` (OOS -0.97), `XOM-trend-fast15-slow20` (-0.24), `XOM-trend-fast10-slow40` (0.40, 24 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55).
- Top-level `refusals: []`, `refusalCount: 0`, `demotions: []` contradict those four, the CL refusal, and 10 non-null `demotedAt` fields.
- `CL-mean_reversion-entry1-period10` stays `promoted`/`pass` (46 trades, OOS 4.87) on non-tradable CL; notes say 11 OOS trades, metrics 10. `XOM-trend-fast10-slow30` notes say 13 OOS, metrics 17; JPM entry1-5 notes cite 1.007/1.623/64 vs measured 0.55/0.54/68.

## One action inside the mandate
- Log these records for QA reconciliation; leave both positions unchanged and place no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
