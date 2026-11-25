# Standing portfolio patrol — 2026-11-25 08:12
NAV 933,396.1854083331 IDR per snapshot; market bars to 2026-11-24.

## Book
- Start 1,000,000 simulated IDR; NAV 933,396.19; cash 933,411.28 (100.00% NAV).
- Gross 281,307.46 (30.14% NAV); net -15.10; leverage 0.30x.
- Realised P&L -63,738.22; fees 6,919.48; drawdown 6.66% (cap 25%).
- Families: equities +140,646.18 (15.07% NAV); ETFs -140,661.28 (15.07% NAV).
- AAPL buy 0.02179094 @ 6,454,342.03: 140,646.18 IDR (15.07% NAV), unrealised -201.20.
- GLD sell 0.02370978 @ 5,932,628.05: 140,661.28 IDR (15.07% NAV), unrealised +4,255.09.
- All % recomputed as valueIdr / account.nav; tradesToday 0/20; kill switch off.

## Risk
- Integrity threat: CL-mean_reversion-entry1-period10 is promoted with validation "pass" (OOS Sharpe 4.87 on 10 trades), but CL is non-tradable: 51 missing sessions (30.7%), longest hole 3; desk decision "refused: data integrity: 30.7% of expected sessions missing".
- Tightest live cap by headroom: position 20% vs 15.07% used (4.93pp); gross 30.14% vs 100%; leverage 0.30x vs 2x.

## Opportunity — research only, not a trade
- AAPL 354.07, +1.43% 1d, +2.01% 20d, maxMove 7.35% < 30% cap, tradable; AAPL-trend-fast10-slow20 pass: Sharpe 1.16, OOS 1.67 on 11 trades, "already at target".
- CL is non-tradable (30.7% sessions missing); its OOS 4.87 is not actionable.

## Reported failures
- JPM-mean_reversion-entry1-5-period10: "pass" with nested validation.refused "sharpe 0.55 is below 1" and demotedAt 1794977870840; that refusal is JPM, not AAPL-trend-fast10-slow20.
- XOM-trend-fast15-slow20: "pass" + refused "out-of-sample sharpe -0.24 is below 0.5" + demotedAt 1794468977279 (XOM, not XLE).
- XLE-trend-fast10-slow20: "pass" + refused "out-of-sample sharpe -0.97 is below 0.5" + demotedAt 1794261521858.
- XOM-trend-fast10-slow40: "pass" + refused "out-of-sample sharpe 0.40 is below 0.5; 24 trades is below 30" + demotedAt 1794261521872.
- Top-level demotions: [] and refusalCount: 0 disagree with four nested refusals and demotedAt values.

## Action inside mandate
- Carry the four IDs and the CL data-integrity decision to desk QA next tick; no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
