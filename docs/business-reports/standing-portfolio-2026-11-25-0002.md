# Standing portfolio patrol — 2026-11-25 00:02

Source: `state/business-snapshot.json`, `state/business-market.json`; simulated IDR book.

## Book
- Start 1,000,000 IDR simulated; NAV 928,144.25; cash 933,411.28.
- Gross 282,488.57; signed net -5,267.03; realised -63,738.22; fees 6,919.48.
- Drawdown 7.19%; leverage 0.3044; 2 positions; 0 trades today.

## Exposure (valueIdr / account.nav)
- Equities AAPL buy 138,610.77 = 14.93% NAV (`AAPL-trend-fast10-slow20`).
- ETFs GLD sell 143,877.80 = 15.50% NAV (`GLD-momentum-lookback30-threshold0`).
- Gross 30.44%; net -0.57%; cash 100.57% NAV.

## One risk: tightest limit
- GLD 15.50% vs maxPositionPct 20.00%: 4.50pp headroom, 77.5% of cap.
- Caps: gross 30.44%/100.00%, drawdown 7.19%/25.00%, leverage 0.3044/2, positions 2/6, trades 0/20; kill switch off.

## One opportunity (research only, not a trade)
- `AAPL-trend-fast10-slow20` promoted, pass: Sharpe 1.10, OOS 1.46 (floor 0.5), 40 trades, DD 12.37% (cap 25%); AAPL +1.90% 1d, +1.50% 20d, tradable.

## Failures
- Four `validation.result: "pass"` records carry nested `validation.refused` and `demotedAt`:
  - `XLE-trend-fast10-slow20`: OOS Sharpe -0.75 < 0.5; demotedAt 1794261521858 (XLE, not XOM).
  - `XOM-trend-fast15-slow20`: OOS Sharpe -0.10 < 0.5; demotedAt 1794468977279 (XOM, not XLE).
  - `XOM-trend-fast10-slow40`: OOS Sharpe 0.32 < 0.5, 24 < 30 trades; demotedAt 1794261521872.
  - `JPM-mean_reversion-entry1-5-period10`: Sharpe 0.55 < 1; demotedAt 1794977870840.
- Top-level `demotions: []` / `refusalCount: 0` disagree with those refusals and demotions.
- `decisions` refused `CL-mean_reversion-entry1-period10` (51/114 sessions missing, 30.9%) yet `refusals: []`.

## One action inside mandate
- Escalate the validation contradictions to the desk; hold the read-only patrol, write no state.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
