# Standing portfolio patrol — 2026-11-25 08:52

Sources: `business-snapshot.json` / `business-market.json` @ 2026-11-25 (simulated IDR).

## Book
- Start capital: 1,000,000 IDR.
- NAV 933,396.19 (-66,603.81 / -6.66% vs start); cash 933,411.28.
- Gross 281,307.46 (30.14% NAV); net exposure -15.10; leverage 0.30.
- Realised P&L -63,738.22; fees 6,919.48; drawdown 6.66%.
- 2 open positions, 0 trades today, kill switch off.

## Exposure by family (fresh: valueIdr / account.nav)
- Equities: 140,646.18 IDR = 15.07% NAV (AAPL).
- ETFs: 140,661.28 IDR = 15.07% NAV (GLD).

## Open positions (fresh % of NAV)
- AAPL long 0.02179094 @ 6,454,342.03 = 140,646.18 IDR (15.07%); unrealised -201.20.
- GLD short 0.02370978 @ 5,932,628.05 = 140,661.28 IDR (15.07%); unrealised +4,255.09.

## Risk — tightest live cap
- maxPositionPct 0.20 vs 15.07% per position: 4.93 pp headroom, 75.3% of cap used. Other caps clear: gross 30.14%/100%, leverage 0.30/2, drawdown 6.66%/25%, positions 2/6, daily trades 0/20, min notional 5,000 IDR.

## Failure — validation integrity
Four records hold `validation.result: "pass"` while carrying nested `validation.refused` and `demotedAt` (refused 2026-11-25T08:52:09Z):
- `XLE-trend-fast10-slow20`: OOS Sharpe -0.97 < 0.5; demoted 1794261521858.
- `XOM-trend-fast15-slow20`: OOS Sharpe -0.24 < 0.5; demoted 1794468977279 (symbol XOM, not XLE).
- `XOM-trend-fast10-slow40`: OOS 0.40 < 0.5, 24 < 30 trades; demoted 1794261521872.
- `JPM-mean_reversion-entry1-5-period10`: Sharpe 0.55 < 1; demoted 1794977870840. That is the 0.55 refusal, not `AAPL-trend-fast10-slow20` (promoted, demotedAt null).
- Top-level `refusals: []`, `refusalCount: 0`, `demotions: []` disagree with those nested records.

## Opportunity — research only, not a trade
- GLD last 325.45, ret1d -2.27% / 5d -7.67% / 20d -12.58%; `GLD-momentum-lookback30-threshold0` Sharpe 1.45, OOS 1.30, 96/25 trades; existing short unrealised +4,255.09. Research only.
- CL last 99.24, ret20d +7.67%: non-tradable, 51/115 sessions missing (30.7%); decision refused for data integrity.

## Action inside mandate
- Hold both positions, place no order; escalate the four pass+refused records to QA for correction.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
