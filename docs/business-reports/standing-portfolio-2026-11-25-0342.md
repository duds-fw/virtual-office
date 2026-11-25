# Standing portfolio patrol — 2026-11-25 03:42

Simulated IDR book; snapshot 1795578129838, market 1795578129820.

## Book
- Start 1,000,000 IDR; NAV 933,396.19; cash 933,411.28.
- Gross 281,307.46 (30.14% NAV); net -15.10; leverage 0.30x.
- Realised -63,738.22; fees 6,919.48; drawdown 6.66%; 2 positions; 0 trades today.

## Exposure (valueIdr / nav, fresh)
- Equities AAPL buy: 140,646.18 IDR = 15.07%; unrealised -201.20.
- ETFs GLD sell: 140,661.28 IDR = 15.07%; unrealised +4,255.09.
- Family gross: equities 15.07%, ETFs 15.07%; total 30.14%.

## Risk — record integrity, no limit breach
- Tightest limit: position 15.07% vs 20% cap (75.4% used); gross 30.14% vs 100%; leverage 0.30 vs 2; drawdown 6.66% vs 25%; 2/6 positions; 0/20 trades; min notional 5,000 IDR; max order 20% NAV (~186,679 IDR).
- Four `pass` validations carry nested `refused` + `demotedAt`: `XLE-trend-fast10-slow20` (OOS -0.97<0.5, demoted 1794261521858), `XOM-trend-fast15-slow20` (-0.24<0.5, 1794468977279), `XOM-trend-fast10-slow40` (0.40<0.5; 24<30 trades, 1794261521872), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55<1, 1794977870840).
- `XOM-trend-fast15-slow20` is XOM equities 15/20, not XLE.
- Roll-up disagrees: `demotions: []`, `refusals: []`, `refusalCount: 0` despite those refusals (03:42:09Z) and CL decision "refused".

## Opportunity — research only, not a trade
- `XMRUSD-mean_reversion-entry2-period30` promoted: Sharpe 1.07, OOS 1.44/29 trades, DD 23.6%<25%; XMRUSD +4.77% 1d, -20.56% 20d, tradable.
- `CL-mean_reversion-entry1-period10` OOS 4.87 but CL non-tradable (51/115 sessions missing, 30.7%); decision refused.

## Action
- Hold both positions at target; place no order. Flag four pass/refused/demoted records for desk QA re-measurement.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
