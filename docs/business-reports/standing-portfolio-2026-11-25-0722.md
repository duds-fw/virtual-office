# Standing portfolio patrol — 2026-11-25 07:22

Source: state/business-snapshot.json (generatedAt 1795591329899) and business-market.json (1795591329887). Simulated IDR only.

## Book
- Start capital 1,000,000 IDR; NAV 933,396.19; cash 933,411.28 (100.00% NAV).
- Gross 281,307.46 (30.14% NAV); net -15.10; leverage 0.30; 2 open positions.
- Realised P&L -63,738.22; fees 6,919.48; drawdown 6.66%; tradesToday 0.

## Exposure (fresh: valueIdr / account.nav)
- Equities: AAPL buy 0.02179094 @ 6,454,342.03 = 140,646.18 IDR, 15.07% NAV, unrealised -201.20.
- ETFs: GLD sell 0.02370978 @ 5,932,628.05 = 140,661.28 IDR, 15.07% NAV, unrealised +4,255.09.

## Risk (one)
- Integrity threat outranks limits: 4 records hold validation.result "pass" with nested validation.refused and demotedAt, while top-level demotions [], refusals [] and refusalCount 0 disagree; the CL decision "refused" is also absent from refusals. Caps are not binding: 15.07% each vs maxPositionPct 20%, gross 30.14% vs 100%, leverage 0.30 vs 2, drawdown 6.66% vs 25%.

## Opportunity (research only, not a trade)
- CL-mean_reversion-entry1-period10: validation pass, Sharpe 1.19, held-out 4.87 on 10 trades, maxDD 9.2% over 115 bars. CL is non-tradable: 30.7% of expected sessions missing (51 of 115); no order justified.

## Action (inside mandate)
- Hold both positions; log the ledger mismatch for desk reconciliation; XOM/IWM show no entry signal, GLD/AAPL already at target. No order placed.

## Failures (reported honestly)
- JPM-mean_reversion-entry1-5-period10: pass + refused 2026-11-25T07:22:09.564Z "sharpe 0.55 is below 1", demotedAt 1794977870840 — this refusal is not AAPL-trend-fast10-slow20.
- XOM-trend-fast15-slow20: pass + refused "out-of-sample sharpe -0.24 is below 0.5", demotedAt 1794468977279 — symbol XOM, not XLE.
- XOM-trend-fast10-slow40: pass + refused OOS 0.40 and 24 trades below 30, demotedAt 1794261521872.
- XLE-trend-fast10-slow20: pass + refused OOS -0.97, demotedAt 1794261521858.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
