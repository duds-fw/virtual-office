# Standing portfolio patrol — 2026-11-25 11:42

Sources: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json`.

## Book
- Start capital: 1,000,000 simulated IDR.
- NAV 933,396.19; cash 933,411.28; gross 281,307.46; net -15.10; realised P&L -63,738.22; fees 6,919.48; drawdown 6.66%.
- Exposure by family (valueIdr / NAV, fresh): equities AAPL long 140,646.18 = 15.07%; ETFs GLD short 140,661.28 = 15.07%; gross 30.14%; cash 100.00%.
- AAPL buy 0.02179094 @ 6,454,342.03: 140,646.18 = 15.07% of NAV; unrealised -201.20 IDR.
- GLD sell 0.02370978 @ 5,932,628.05: 140,661.28 = 15.07% of NAV; unrealised +4,255.09 IDR.
- Open positions 2; leverage 0.30; tradesToday 0; killSwitch false.

## Risk — validation-ledger integrity
- Four records have `validation.result: "pass"` with nested `validation.refused` and `demotedAt`, while top-level `demotions: []` (line 2944) and `refusalCount: 0` (line 2641) disagree.
- `XLE-trend-fast10-slow20`: refused 11:42:09.588Z, OOS Sharpe -0.97 vs floor 0.5; demotedAt 1794261521858.
- `XOM-trend-fast15-slow20`: refused 11:42:09.632Z, OOS -0.24 vs 0.5; demotedAt 1794468977279. This is XOM, not XLE.
- `XOM-trend-fast10-slow40`: refused 11:42:09.614Z, OOS 0.40 vs 0.5 and 24 trades vs floor 30; demotedAt 1794261521872.
- `JPM-mean_reversion-entry1-5-period10`: refused 11:42:09.575Z, Sharpe 0.55 vs floor 1; demotedAt 1794977870840. This is the 0.55 refusal, not `AAPL-trend-fast10-slow20`.
- Tightest live limit: maxPositionPct 20%; observed AAPL 15.07%, GLD 15.07%. Gross 30.14% vs 100% cap; leverage 0.30 vs 2; drawdown 6.66% vs 25%.

## Opportunity — research only, not a trade
- `XOM-trend-fast10-slow30` promoted: Sharpe 1.16 vs floor 1, held-out 0.67 vs 0.5; XOM +0.85% 1d, -12.05% 20d, tradable.
- `CL-mean_reversion-entry1-period10` held-out Sharpe 4.87, but CL is non-tradable (51 of 115 sessions missing, 30.7%); no CL trade.

## Action inside mandate
- Continue read-only patrol and flag the validation-ledger mismatch for desk remediation before any strategy is trusted; no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
