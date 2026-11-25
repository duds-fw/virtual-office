# Standing portfolio patrol — 2026-11-25 00:22

Start capital: 1,000,000 simulated IDR. NAV 928,144.25; cash 933,411.28 (100.57% NAV); gross 282,488.57 (30.44%); net -5,267.03 (-0.57%); realised P&L -63,738.22; fees 6,919.48; drawdown 7.19% (cap 25%).

Exposure by family (valueIdr / account.nav, two decimals):
- equities: AAPL long, 0.02179094 units @ 6,360,935.76 → 138,610.77 = 14.93% NAV.
- etfs: GLD short, 0.02370978 units @ 6,068,290.44 → 143,877.80 = 15.50% NAV.
- Open positions 2/6 cap; leverage 0.3044 / 2.00 cap; tradesToday 0 / 20 cap. Kill switch off.

Risk (integrity): 4 records have `validation.result="pass"` with nested `validation.refused` and `demotedAt`, while top-level `demotions: []` and `refusalCount: 0` disagree:
- `XLE-trend-fast10-slow20` — OOS Sharpe -0.75 < 0.5 floor; demoted 1794261521858.
- `XOM-trend-fast15-slow20` — equities/XOM (not XLE); OOS -0.10 < 0.5; demoted 1794468977279.
- `XOM-trend-fast10-slow40` — OOS 0.32 < 0.5 and 24 < 30 trades; demoted 1794261521872.
- `JPM-mean_reversion-entry1-5-period10` — Sharpe 0.55 < 1; demoted 1794977870840.
All four sit below the 25% drawdown ceiling (max 17.23%), so the breach is state integrity, not a limit breach. Decisions also show `CL-mean_reversion-entry1-period10` refused (30.9% missing sessions) with `refusals: []`.

Opportunity (research only, not a trade): `GLD-momentum-lookback30-threshold0-02` measured Sharpe 1.35, OOS 0.74, 92 trades, DD 13.87% < 25% cap; desk skipped (already at target) — no order.

Action inside mandate: hold the two-position book and cash; flag the four conflicting validation records to desk in the next tick; place no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
