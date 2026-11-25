# Standing portfolio patrol — 2026-11-25 04:22

Source: `state/business-snapshot.json`, `state/business-market.json`. Simulated IDR book only.

## Book
- Start capital 1,000,000 IDR; NAV 933,396.19 (−6.66%).
- Cash 933,411.28; gross 281,307.46 (30.14% NAV); net −15.10 (−0.00% NAV); leverage 0.30x.
- Realised P&L −63,738.22; fees paid 6,919.48; drawdown 6.66% (cap 25%).
- 2 open positions; 0 trades today; kill switch off.

## Exposure (fresh `valueIdr / account.nav`, two decimals)

| Family | Position | Value IDR | % NAV | Unrealised IDR |
|---|---|---:|---:|---:|
| equities | AAPL buy | 140,646.18 | 15.07% | −201.20 |
| etfs | GLD sell | 140,661.28 | 15.07% | +4,255.09 |

- Family gross: equities 15.07%, etfs 15.07%; family net +15.07% equities, −15.07% etfs.
- Live headroom: 15.07% vs 20% `maxPositionPct`; gross 30.14% vs 100%; leverage 0.30x vs 2x.

## Risk — integrity

- Four records show `validation.result: "pass"` while carrying nested `validation.refused` AND `demotedAt`, verified by id:
  - `XLE-trend-fast10-slow20` (XLE rule, not XOM): refused OOS Sharpe −0.97 < 0.5 floor; demotedAt 1794261521858.
  - `XOM-trend-fast15-slow20` (XOM rule, not XLE): refused OOS Sharpe −0.24 < 0.5; demotedAt 1794468977279.
  - `XOM-trend-fast10-slow40`: refused OOS Sharpe 0.40 < 0.5 and 24 trades < 30; demotedAt 1794261521872.
  - `JPM-mean_reversion-entry1-5-period10`: refused Sharpe 0.55 < 1; demotedAt 1794977870840.
- Top-level `demotions: []` and `refusalCount: 0` disagree with those four refusals and demotions. Caps: Sharpe floor 1, OOS floor 0.5, 30 trades, drawdown ceiling 25%.

## Opportunity — research only, not a trade

- `XMRUSD-mean_reversion-entry2-period30`: measured Sharpe 1.07, held-out Sharpe 1.44 over 29 held-out trades, max drawdown 23.6% vs 25% ceiling; XMRUSD +4.77% 1d, −20.56% 20d. Research observation only.
- CL +7.67% 20d at 99.24 is non-tradable: 30.7% of expected sessions missing; `CL-mean_reversion-entry1-period10` decision was "refused".

## Action (inside mandate)

- Place no order; keep the current AAPL/GLD book under observation against the 20% position cap.
- Flag the four pass-with-refusal records and the `demotions`/`refusalCount` mismatch for desk QA correction.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
