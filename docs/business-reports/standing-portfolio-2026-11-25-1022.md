# Standing portfolio patrol — 2026-11-25 10:22

Snapshot `generatedAt` 1795602129885; market 1795602129868. Simulated book only.

## Book

- Start capital: 1,000,000 simulated IDR.
- NAV 933,396.19 IDR; cash 933,411.28 IDR; gross 281,307.46 IDR; net -15.10 IDR (long AAPL minus short GLD).
- Realised P&L -63,738.22 IDR; fees 6,919.48 IDR; drawdown 6.66%; leverage 0.30x; 2 open positions; trades today 0.
- Exposure by family, fresh valueIdr / nav: equities 15.07% (140,646.18 IDR); etfs 15.07% (140,661.28 IDR). Gross 30.14%; net -0.0016% of NAV.
- AAPL buy 0.02179094 units @ 6,454,342.03: 140,646.18 IDR = 15.07% NAV; unrealised -201.20 IDR.
- GLD sell 0.02370978 units @ 5,932,628.05: 140,661.28 IDR = 15.07% NAV; unrealised +4,255.09 IDR.

## Risk (one)

- Integrity threat: four records keep `validation.result: "pass"` while carrying nested `validation.refused` and `demotedAt`; top-level `demotions: []` and `refusalCount: 0` disagree.
- `XLE-trend-fast10-slow20`: refused 2026-11-25T10:22:09.616Z, "out-of-sample sharpe -0.97 is below 0.5" (floor 0.5); demotedAt 1794261521858.
- `XOM-trend-fast15-slow20` (XOM, not XLE): "out-of-sample sharpe -0.24 is below 0.5"; demotedAt 1794468977279.
- `XOM-trend-fast10-slow40`: "out-of-sample sharpe 0.40 is below 0.5", "24 trades is below 30"; demotedAt 1794261521872.
- `JPM-mean_reversion-entry1-5-period10`: "sharpe 0.55 is below 1" (floor 1); demotedAt 1794977870840. The 0.55 refusal belongs here, not to `AAPL-trend-fast10-slow20` (clean pass, demotedAt null).
- Caps unchanged: position 15.07% vs 20%; gross 30.14% vs 100%; leverage 0.30 vs 2; drawdown 6.66% vs 25%; daily loss 0% vs 5%; positions 2 vs 6; trades 0 vs 20. Kill switch false.

## Opportunity (research only, not a trade)

- `CL-mean_reversion-entry1-5-period10`: Sharpe 2.36 vs floor 1, OOS 2.55 vs floor 0.5, drawdown 1.85% vs 25% ceiling; fails 22 trades vs 30 and 5 OOS vs 10. CL non-tradable: 51 expected sessions missing (30.7%), 115 bars. No order.

## Action

- Keep both positions at target ("already at target" for `AAPL-trend-fast10-slow20` and `GLD-momentum-lookback30-threshold0`); flag the four pass+refused records for QA reconciliation; place no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
