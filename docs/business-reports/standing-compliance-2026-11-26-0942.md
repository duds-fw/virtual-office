# Standing Compliance Report — 2026-11-26 09:42 UTC

Sources: `state/business-snapshot.json` (generatedAt 1795657329932). No secrets included.

## Execution compliance

- Orders: 28, all `status: filled`; `riskApproval.warnings` empty on every order.
- Top-level `refusals: []`, `refusalCount: 0` — no order refused at execution.
- `risk.killSwitch = false`; `tradesToday = 0` (limit 20).

## Account snapshot (exact figures)

- NAV 933,396.19 IDR; cash 933,411.28; gross 281,307.46 (30.14% of NAV); net -15.10; leverage 0.3014x.
- Realised PnL -63,738.22; fees paid 6,919.48; drawdown 6.6604% (limit 25%); open positions 2 (limit 6).
- Capital base 1,000,000.00 IDR.

## Positions

- AAPL (equities) long 0.02179093985297899 units, value 140,646.18 IDR, unrealised -201.20 IDR.
- GLD (etfs) short 0.023709775007278763 units, value 140,661.28 IDR, unrealised +4,255.09 IDR.

## Strategy / promotion control — refusals worth noting

Promoted now (6): XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02.

Demotions (1): CL-mean_reversion-entry1-period10 — "9 out-of-sample trades is below 10".

Promotion refused (validation.refused): XLE-trend-fast10-slow20 (OOS sharpe -0.97 < 0.5); XOM-trend-fast15-slow20 (OOS sharpe -0.24 < 0.5); XOM-trend-fast10-slow40 (OOS sharpe 0.40 < 0.5; 24 trades < 30); CL-mean_reversion-entry1-period10 (9 OOS trades < 10); JPM-mean_reversion-entry1-5-period10 (sharpe 0.55 < 1).

Failed validations (research, not promoted): NVDA-mean_reversion (sharpe 0.57 < 1, OOS -0.63 < 0.5); JPM-mean_reversion-entry1-period30 (sharpe 0.89 < 1); XOM-trend-fast30-slow40 (OOS 0.21 < 0.5); AUDUSD-momentum (sharpe 0.868 < 1); CL-mean_reversion-entry1-5-period10 (22 trades < 30, 6 OOS < 10).

Cycle decisions: 6 skipped — 3 no entry signal (XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30), 3 already at target (GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0-02).

## Verdict

No execution-level refusals or risk-limit breaches. Promotion-control exceptions above (1 demotion, 5 refused validations, 5 failed validations) are the only items worth noting; 6 strategies remain promoted.

/home/stocks/virtual-office/docs/business-reports/standing-compliance-2026-11-26-0942.md
