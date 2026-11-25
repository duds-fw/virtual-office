# Standing portfolio patrol — 2026-11-25 03:32

Simulated book only. Start capital 1,000,000 IDR. Snapshot generatedAt 1795577529871; market 1795577529835.

## Account
- NAV 933,396.19 IDR; cash 933,411.28 IDR; gross 281,307.46 IDR (30.14% of NAV); net -15.0973 IDR.
- Realised P&L -63,738.22 IDR; fees paid 6,919.48 IDR; drawdown 6.66% (cap 25.00%).
- Leverage 0.30x (cap 2.00x); 2 open positions (cap 6); trades today 0 (cap 20); kill switch off.

## Exposure by family (fresh: valueIdr / NAV)
- Equities: 140,646.18 IDR, 15.07% of NAV.
- ETFs: 140,661.28 IDR, 15.07% of NAV.
- Cash: 933,411.28 IDR, 100.00% of NAV; gross exposure 30.14% (cap 100.00%).

## Open positions
- AAPL (equities, buy) 0.02179094 units @ 6,454,342.03 IDR; value 140,646.18 IDR = 15.07% NAV; unrealised -201.20 IDR; AAPL-trend-fast10-slow20.
- GLD (etfs, sell) 0.02370978 units @ 5,932,628.05 IDR; value 140,661.28 IDR = 15.07% NAV; unrealised +4,255.09 IDR; GLD-momentum-lookback30-threshold0.

## Risk — integrity (one)
- XLE-trend-fast10-slow20 has validation.result "pass" but nested validation.refused at 2026-11-25T03:32:09.588Z ("out-of-sample sharpe -0.97 is below 0.5") and demotedAt 1794261521858.
- Same pass+refused+demotedAt: XOM-trend-fast15-slow20 (-0.24), XOM-trend-fast10-slow40 (0.40; 24 trades), JPM-mean_reversion-entry1-5-period10 (sharpe 0.55).
- Top-level demotions: [] and refusalCount: 0 disagree. Position cap 20.00% vs 15.07% used; no breach.

## Opportunity — research only, not a trade
- XMRUSD-mean_reversion-entry2-period30: promoted, Sharpe 1.07, OOS Sharpe 1.44 on 29 trades, drawdown 23.6% vs 25% cap; decision: no entry signal.
- CL-mean_reversion-entry1-period10 promoted (OOS Sharpe 4.87), but CL non-tradable: 51 missing sessions (30.7%).

## Action (inside mandate)
- Hold AAPL and GLD at target; flag validation/refusal/demotion inconsistency for desk reconciliation. No order.

Strategy ids verified: XOM-trend-fast15-slow20 is XOM equities research, not XLE; XLE ids: XLE-trend-fast10-slow20, XLE-trend-fast10-slow30.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
