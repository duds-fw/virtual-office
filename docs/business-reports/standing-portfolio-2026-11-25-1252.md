# Standing portfolio patrol — 2026-11-25 12:52

- Source: state/business-snapshot.json, state/business-market.json; simulated IDR book only.
- Start capital: 1,000,000.00 simulated IDR.
- Current: NAV 933,396.19; cash 933,411.28; gross 281,307.46 (30.14% NAV); net -15.10.
- Realised P&L -63,738.22; fees 6,919.48; drawdown 6.66%.
- Percentages below are fresh: valueIdr / account.nav, rounded to two decimals.

## Exposure by family

- Equities: 140,646.18 IDR, 15.07% NAV, 1 open position.
- ETFs: 140,661.28 IDR, 15.07% NAV, 1 open position.
- Indices/FX/crypto/futures/xmr: 0.00 IDR, 0.00% NAV.
- Open positions: 2; gross 281,307.46 IDR, 30.14% NAV; leverage 0.30.

## Open positions

- AAPL buy: 0.021790939853 units at 6,454,342.03; value 140,646.18 = 15.07% NAV; unrealised -201.20.
- GLD sell: 0.023709775007 units at 5,932,628.05; value 140,661.28 = 15.07% NAV; unrealised +4,255.09.

## Risk (one)

- Integrity threat: four strategy records show validation.result "pass", nested validation.refused, and demotedAt, while top-level demotions: [] and refusalCount: 0 disagree.
- XLE-trend-fast10-slow20: refused "out-of-sample sharpe -0.97 is below 0.5"; demotedAt 1794261521858.
- XOM-trend-fast15-slow20: refused "out-of-sample sharpe -0.24 is below 0.5"; demotedAt 1794468977279.
- XOM-trend-fast10-slow40: refused "out-of-sample sharpe 0.40 is below 0.5" and "24 trades is below 30"; demotedAt 1794261521872.
- JPM-mean_reversion-entry1-5-period10: refused "sharpe 0.55 is below 1"; demotedAt 1794977870840.
- Promotion gates are unchanged: Sharpe 1, OOS Sharpe 0.5, trades 30, OOS trades 10, drawdown 25%; observed 0.55, -0.97, 0.40 and 24 fail those gates.
- Correct ids: 0.55 refusal belongs to JPM-mean_reversion-entry1-5-period10, not AAPL-trend-fast10-slow20; XOM-trend-fast15-slow20 is XOM, not XLE.

## Opportunity (research only, not a trade)

- CL-mean_reversion-entry1-period10 measured Sharpe 1.19, OOS Sharpe 4.87, 46 trades, drawdown 9.2%; CL is non-tradable (30.7% expected sessions missing, 51/115 bars), so no order.

## Action

- Keep the two positions and cash buffer unchanged; escalate the validation-state mismatch in this report only.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
