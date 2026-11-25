# Standing portfolio patrol — 2026-11-25 10:12

Read-only check of the simulated IDR book; no order placed.

## Book
- Start capital 1,000,000 IDR, simulated.
- NAV 933,396.19 IDR; cash 933,411.28 IDR; gross 281,307.46 IDR (30.14% of NAV); net -15.10 IDR.
- Realised P&L -63,738.22 IDR; fees 6,919.48 IDR; drawdown 6.66%; 2 open positions; 0 trades today.
- Observed vs unchanged caps: gross 30.14%/100%; largest position 15.07%/20%; leverage 0.30/2; drawdown 6.66%/25%; daily loss 0%/5%; open 2/6; daily trades 0/20.

## Exposure (fresh: valueIdr / NAV, two decimals)
- Equities: AAPL long 140,646.18 IDR = 15.07% NAV; unrealised -201.20 IDR.
- ETFs: GLD short 140,661.28 IDR = 15.07% NAV; unrealised +4,255.09 IDR.
- No other open families; gross 30.14% is the sum of these two ~15.07% legs.

## Risk (one)
- Biggest integrity threat: four records show `validation.result: "pass"` while carrying nested `validation.refused` and `demotedAt`.
  - `JPM-mean_reversion-entry1-5-period10`: refused 10:12:09.573Z "sharpe 0.55 is below 1" (floor 1); demotedAt 1794977870840.
  - `XLE-trend-fast10-slow20`: refused 10:12:09.585Z "out-of-sample sharpe -0.97 is below 0.5" (floor 0.5); demotedAt 1794261521858.
  - `XOM-trend-fast10-slow40`: refused 10:12:09.610Z "out-of-sample sharpe 0.40 is below 0.5", "24 trades is below 30" (floors 0.5/30); demotedAt 1794261521872.
  - `XOM-trend-fast15-slow20`: refused 10:12:09.630Z "out-of-sample sharpe -0.24 is below 0.5" (floor 0.5); demotedAt 1794468977279.
- Top-level `demotions: []`, `refusals: []` and `refusalCount: 0` disagree with those four records.

## Opportunity (research only, not a trade)
- `JPM-mean_reversion-entry1-period30` (research): OOS Sharpe 1.86 vs 0.5 floor, 17 OOS trades vs 10, drawdown 8.9% vs 25% cap; full Sharpe 0.89 fails the 1 floor. Research only.
- `CL-mean_reversion-entry1-period10` is promoted (OOS Sharpe 4.87, 46 trades), but CL is non-tradable: 30.7% of expected sessions missing (51 of 115 bars). No trade.

## Action inside the mandate
- Hold AAPL and GLD at target (desk: "already at target"); flag the four contradictory records for desk re-measurement; place no order.

## Corrections to prior ticks
- The 0.55-Sharpe refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not `AAPL-trend-fast10-slow20` (pass, no refused, demotedAt null).
- `XOM-trend-fast15-slow20` is XOM/equities, not XLE; no XLE strategy carries that id.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
