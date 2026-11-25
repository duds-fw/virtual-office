# Standing portfolio patrol — 2026-11-25 12:02

Sources: `state/business-snapshot.json` (generatedAt 1795608129890), `state/business-market.json` (1795608129873). Simulated IDR only.

## Book
- Start capital 1,000,000 IDR. NAV 933,396.19; cash 933,411.28; gross 281,307.46 (30.14% of NAV); net -15.10.
- Realised P&L -63,738.22 IDR; fees paid 6,919.48 IDR; drawdown 6.66%; leverage 0.3014; 2 open positions; 0 trades today.
- Cash exceeds NAV by 15.10 IDR because net is negative; kill switch off.

## Exposure (fresh valueIdr / account.nav)
- Equities: AAPL 140,646.18 IDR = 15.07% of NAV.
- ETFs: GLD 140,661.28 IDR = 15.07% of NAV. Gross 30.14%.

## Open positions
- AAPL buy 0.02179094 @ 6,454,342.03 IDR; 140,646.18 IDR (15.07% of NAV); unrealised -201.20 IDR.
- GLD sell 0.02370978 @ 5,932,628.05 IDR; 140,661.28 IDR (15.07% of NAV); unrealised +4,255.09 IDR.

## Limits — observed versus unchanged cap
- Position 15.07% vs 20%; gross 30.14% vs 100%; leverage 0.3014 vs 2; drawdown 6.66% vs 25%; positions 2 vs 6; trades today 0 vs 20. All within caps.

## Risk — integrity
- Four records carry `validation.result: "pass"` plus nested `validation.refused` and non-null `demotedAt`: `JPM-mean_reversion-entry1-5-period10` ("sharpe 0.55 is below 1", refused 2026-11-25T12:02:09.559Z), `XLE-trend-fast10-slow20` ("out-of-sample sharpe -0.97"), `XOM-trend-fast15-slow20` ("-0.24"), `XOM-trend-fast10-slow40` ("0.40", "24 trades is below 30"). Top-level `demotions: []`, `refusals: []`, `refusalCount: 0` disagree; 7 records carry `demotedAt`. Counters are unreliable.

## Opportunity — research only, not a trade
- CL 20-day return +7.67% versus GLD -12.58%; `CL-mean_reversion-entry1-period10` records Sharpe 1.19 and OOS 4.87 on 115 bars. CL is non-tradable (51 sessions missing, 30.7%); research only.

## Action
- Hold the two-position book; flag the four pass-plus-refused records for desk reconciliation. No order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
