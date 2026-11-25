# Standing portfolio patrol — 2026-11-25 11:12 UTC

Sources: `state/business-snapshot.json`, `state/business-market.json`. Simulated book only.

## Book

- Start capital: 1,000,000 IDR. NAV: 933,396.19 IDR; cash: 933,411.28 IDR.
- Gross: 281,307.46 IDR (30.14% of NAV, leverage 0.30). Net: -15.10 IDR.
- Realised P&L: -63,738.22 IDR. Fees paid: 6,919.48 IDR. Drawdown: 6.66% (cap 25%). Kill switch: off.

## Exposure and open positions (fresh: valueIdr / account.nav)

- Equities: AAPL long 0.02179094 units, 140,646.18 IDR = 15.07% of NAV; unrealised -201.20 IDR.
- ETFs: GLD short 0.02370978 units, 140,661.28 IDR = 15.07% of NAV; unrealised +4,255.09 IDR.
- 2 open positions (cap 6); trades today 0 (cap 20). Position cap 20% unchanged; observed 15.07% each.

## Risk (one)

- NVDA data integrity: max one-session move 31.48% on 2026-11-23 versus unchanged 30% stocks cap. Instrument is non-tradable; no NVDA exposure in this book.

## Opportunity (research only, not a trade)

- CL last 99.24, 1-day +1.34%, 20-day +7.67%; promoted record `CL-mean_reversion-entry1-period10` reports OOS Sharpe 4.09 on 11 trades. CL is non-tradable: 51 missing sessions, 30.7% of expected, `gaps: []`. No order.

## Failures (reported honestly)

- `validation.result` is `"pass"` while `validation.refused` exists and `demotedAt` is set on: `XLE-trend-fast10-slow20` (OOS -0.97 vs 0.50 floor), `XOM-trend-fast15-slow20` (OOS -0.24 vs 0.50), `XOM-trend-fast10-slow40` (OOS 0.40 vs 0.50; 24 vs 30 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55 vs 1.00).
- Top-level `demotions: []` and `refusalCount: 0` disagree with those four nested refusals and demotion timestamps.
- ID corrections: the 0.55-Sharpe refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not `AAPL-trend-fast10-slow20`. The -0.24-Sharpe refusal belongs to `XOM-trend-fast15-slow20`, not an XLE strategy. `XLE-trend-fast10-slow20` is the -0.97 case.

## Action inside mandate

- Hold AAPL long and GLD short at target; keep CL entry refused until session coverage is repaired. No order placed this tick.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
