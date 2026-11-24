# Standing portfolio patrol — 2026-11-25 23:42

Simulated book; start capital 1,000,000 IDR (`capital.amount`).

## Account
- Date 2026-11-25; generatedAt 1795563729823.
- NAV 928,144.25 IDR; cash 933,411.28 IDR.
- Gross 282,488.57 IDR (30.44% NAV); net -5,267.03 IDR (-0.57% NAV).
- Leverage 0.3043584761 (cap 2.0); open positions 2 (cap 6).
- Realised P&L -63,738.22 IDR; fees 6,919.48 IDR; drawdown 7.19% (cap 25%).
- Kill switch false; trades today 0 (cap 20).

## Exposure
- Equities: AAPL long 138,610.77 IDR = 14.93% NAV.
- ETFs: GLD short 143,877.80 IDR = 15.50% NAV.
- Family net: equities +138,610.77; ETFs -143,877.80; gross 282,488.57 IDR.
- Corrections: `XOM-trend-fast15-slow20` is XOM, not XLE; AAPL is 14.93%, not 14.94%.

## Risk — integrity
- Four records have `validation.result: "pass"` plus nested `validation.refused` and non-null `demotedAt`: `XLE-trend-fast10-slow20` (OOS -0.75 vs 0.5 floor, 1794261521858), `XOM-trend-fast15-slow20` (-0.10, 1794468977279), `XOM-trend-fast10-slow40` (0.32 vs 0.5; 24 trades vs 30, 1794261521872), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55 vs 1, 1794977870840).
- Top-level `demotions: []` and `refusalCount: 0` disagree with those records.
- Promotion caps: Sharpe >=1, OOS Sharpe >=0.5, trades >=30, OOS trades >=10, maxDD <=25%.

## Opportunity — research only, not a trade
- `GLD-momentum-lookback30-threshold0-02`: 92 trades, OOS Sharpe 0.74 vs 0.5 floor, 23 OOS trades vs 10, maxDD 13.87% vs 25% cap.
- Market context: GLD last 333.02; ret1d +3.14%, ret5d -5.64%, ret20d -9.46% (to 2026-11-23).

## Action — inside mandate
- Flag the four contradictory strategy records for reconciliation; hold the 2-position book. No order placed.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
