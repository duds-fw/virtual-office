# Standing portfolio patrol — 2026-11-25 04:42

Source: `state/business-snapshot.json` (1795581729885) and `state/business-market.json` (1795581729865). Simulated IDR only.

## Book
Start 1,000,000 IDR; NAV 933,396.19; cash 933,411.28 (100.00% of NAV); gross 281,307.46 (30.14%); net -15.10 (~0.00%); realised P&L -63,738.22; fees 6,919.48; drawdown 6.66%. Leverage 0.30; 2 open positions; tradesToday 0.

## Exposure (fresh valueIdr / account.nav)
- Equities: AAPL long 0.02179094 @ 6,454,342.03 = 140,646.18 IDR → **15.07%** of NAV; unrealised -201.20 IDR.
- ETFs: GLD short 0.02370978 @ 5,932,628.05 = 140,661.28 IDR → **15.07%** of NAV; unrealised +4,255.09 IDR.
- Family net: equities +15.07%, ETFs -15.07%; gross by family 15.07% + 15.07%.

## Risk — tightest limit
`maxPositionPct` cap 20.00% vs AAPL 15.07% and GLD 15.07%: 75.3% of cap used, 4.93 pp headroom each. Other caps: gross 100.00% vs 30.14%; leverage 2.00 vs 0.30; drawdown 25.00% vs 6.66%; 6 positions vs 2; 20 daily trades vs 0. Kill switch off.

## Opportunity — research only, not a trade
`CL-mean_reversion-entry1-period10` shows held-out Sharpe 4.87 on 10 OOS trades and 9.2% drawdown; CL is +7.67% over 20d. CL is **non-tradable** (`tradable=false`: 51 missing sessions, 30.7% of expected data absent; desk decision refused). No order.

## Failures
Four records carry `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20` (OOS Sharpe -0.97), `XOM-trend-fast15-slow20` (XOM-equities, not XLE; OOS -0.24), `XOM-trend-fast10-slow40` (OOS 0.40, 24 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55). Top-level `demotions: []` and `refusalCount: 0` (`refusals: []`) disagree with those nested refusals and demotions. `CL-mean_reversion-entry1-period10` remains `promoted` despite non-tradable data.

## Action
No entry signals; both positions already at target. Hold the book, place no order, and escalate the stale pass/refused records for desk re-measurement before any promotion-based sizing.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
