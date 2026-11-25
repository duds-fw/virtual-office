# Standing portfolio patrol — 2026-11-25 07:52

Start capital: 1,000,000 simulated IDR. Snapshot 1795593129858; market 1795593129835.
Account: NAV 933,396.19; cash 933,411.28; gross 281,307.46 (30.14% NAV); net -15.10; realised P&L -63,738.22; fees 6,919.48; drawdown 6.66%.
Leverage 0.30; 2 open positions; kill-switch off; trades today 0.

## Exposure (fresh: valueIdr / account.nav)

- Equities: 140,646.18 IDR = 15.07% NAV (AAPL).
- ETFs: 140,661.28 IDR = 15.07% NAV (GLD).
- AAPL long 0.02179094 @ 6,454,342.03 = 140,646.18 IDR; 15.07%; unrealised -201.20.
- GLD short 0.02370978 @ 5,932,628.05 = 140,661.28 IDR; 15.07%; unrealised +4,255.09.

## Risk

Integrity mismatch: four `validation.result: "pass"` records carry nested `validation.refused` plus `demotedAt`, while top-level `refusals: []`, `refusalCount: 0`, `demotions: []` disagree.
- `JPM-mean_reversion-entry1-5-period10`: Sharpe 0.55 below floor 1; refused 07:52:09.556Z; demotedAt 1794977870840. This is the 0.55 refusal, not AAPL.
- `XLE-trend-fast10-slow20`: OOS Sharpe -0.97 below floor 0.5; refused 07:52:09.571Z; demotedAt 1794261521858.
- `XOM-trend-fast15-slow20`: OOS Sharpe -0.24 below floor 0.5; refused 07:52:09.609Z; demotedAt 1794468977279.
- `XOM-trend-fast10-slow40`: OOS 0.40 below 0.5 and 24 trades below 30; refused 07:52:09.596Z; demotedAt 1794261521872.

## Opportunity — research only

AAPL +1.43% 1d and +2.01% 20d; promoted `AAPL-trend-fast10-slow20` shows OOS Sharpe 1.67 on 11 trades. No trade proposed. CL is non-tradable (30.7% sessions missing), so its 4.87 OOS Sharpe stays research-only.

## Action

Flag the four stale-pass records for desk reconciliation; hold the current two-position book. No order placed.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
