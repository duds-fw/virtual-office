# Standing portfolio patrol — 2026-11-25 03:52

Source: `state/business-snapshot.json` (`generatedAt` 1795578729841), `state/business-market.json` (`generatedAt` 1795578729830). Simulated IDR book only.

- Start capital: 1,000,000 IDR.
- NAV: 933,396.19 IDR; cash: 933,411.28 IDR; gross: 281,307.46 IDR; net: -15.10 IDR.
- Realised P&L: -63,738.22 IDR; fees paid: 6,919.48 IDR; drawdown: 6.66%.
- Exposure by family (fresh `valueIdr / account.nav`): equities 140,646.18 IDR = 15.07% NAV; ETFs 140,661.28 IDR = 15.07% NAV; gross 30.14% NAV; leverage 0.3014; 2 open positions.

## Open positions

| Symbol | Market | Side | Units | Price IDR | Value IDR | % NAV (fresh) | Unrealised IDR |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| AAPL | equities | buy | 0.02179094 | 6,454,342.03 | 140,646.18 | 15.07% | -201.20 |
| GLD | etfs | sell | 0.02370978 | 5,932,628.05 | 140,661.28 | 15.07% | +4,255.09 |

## Risk (one: validation integrity)

- Four records show `validation.result: "pass"` while carrying nested `validation.refused` and a non-null `demotedAt`: `XLE-trend-fast10-slow20` (OOS Sharpe -0.97 < 0.5 floor; demotedAt 1794261521858), `XOM-trend-fast15-slow20` (-0.24 < 0.5; 1794468977279), `XOM-trend-fast10-slow40` (0.40 < 0.5 and 24 trades < 30 floor; 1794261521872), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55 < 1 floor; 1794977870840). IDs verified: `XOM-trend-fast15-slow20` is XOM equities; `XLE-trend-fast10-slow20` is the separate XLE ETF rule.
- Top-level `demotions: []` and `refusalCount: 0` disagree with those records and with the `CL` decision `refused` (30.7% sessions missing). Hard limits intact: drawdown 6.66% < 25%; position 15.07% < 20%; gross 30.14% < 100%; leverage 0.3014 < 2; open 2 < 6; trades today 0 < 20.

## Opportunity (research only, not a trade)

- `XMRUSD-mean_reversion-entry2-period30`: promoted, Sharpe 1.07, OOS Sharpe 1.44, 81 trades / 29 OOS, max DD 23.6% vs 25% cap; XMRUSD +4.77% 1d. Research only. `CL` is non-tradable (30.7% sessions missing, 51 sessions) despite OOS Sharpe 4.87 — no CL trade.

## Action (inside mandate)

- Keep AAPL and GLD unchanged; record the pass/refused/demoted discrepancy for QA reconciliation at the next patrol. No order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
