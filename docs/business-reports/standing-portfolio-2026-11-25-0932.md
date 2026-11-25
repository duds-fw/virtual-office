# Standing portfolio patrol — 2026-11-25 09:32

Sources: `state/business-snapshot.json`, `state/business-market.json`.

## Book
- Start 1,000,000 simulated IDR; NAV 933,396.19 (−66,603.81, −6.66%).
- Cash 933,411.28; gross 281,307.46 (30.14% NAV); net −15.10; leverage 0.30; 2 positions.
- Realised P&L −63,738.22; fees 6,919.48; drawdown 6.66%; trades today 0.

## Exposure (fresh: valueIdr / account.nav)
| Family | Symbol | Side | Value IDR | % NAV | Unrealised IDR |
|---|---|---|---:|---:|---:|
| equities | AAPL | buy | 140,646.18 | 15.07% | −201.20 |
| ETFs | GLD | sell | 140,661.28 | 15.07% | +4,255.09 |
- Family totals: equities 15.07%, ETFs 15.07%, gross 30.14%.

## Risk
- Tightest: `maxPositionPct` 20% vs AAPL 15.07% / GLD 15.07% (140,646.18 / 140,661.28 of NAV 933,396.19), 4.93 pp headroom. Gross cap 100% vs 30.14%; leverage 2 vs 0.30; drawdown 25% vs 6.66%.

## Opportunity (research only, not a trade)
- `IWM-mean_reversion-entry1-5-period10` promoted: Sharpe 1.53, OOS 0.81, 70/22 trades, DD 4.4%; IWM 267.14, ret20d −4.65%, tradable. Research only; no trade.
- CL non-tradable: 30.7% sessions missing (51/115); `CL-mean_reversion-entry1-period10` pass is not actionable.

## Failures / integrity
- `pass` + nested `validation.refused` + `demotedAt`: `XLE-trend-fast10-slow20` (OOS −0.97); `XOM-trend-fast15-slow20` (OOS −0.24); `XOM-trend-fast10-slow40` (OOS 0.40, 24 trades); `JPM-mean_reversion-entry1-5-period10` (sharpe 0.55).
- Top-level `demotions: []` (line 2944), `refusalCount: 0` (line 2641) disagree with those four.
- IDs: 0.55-Sharpe refusal is JPM, not `AAPL-trend-fast10-slow20`; `XOM-trend-fast15-slow20` is XOM, not XLE.

## Action
- Flag the four inconsistent records for QA reconciliation; hold AAPL/GLD, place no orders.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
