# Standing portfolio patrol — 2026-11-25 04:32

Sources: `state/business-snapshot.json`, `state/business-market.json` (2026-11-25). Simulated IDR book.

## Book
- Start 1,000,000 IDR; NAV 933396.1854083331; cash 933411.2827094197.
- Gross 281307.4552336553; net -15.097301086614607; 2 open positions.
- Realised P&L -63738.22499143033; fees 6919.480564493683; drawdown 6.660381459166692% (cap 25%).
- Leverage 0.30138054947223897 (cap 2); trades today 0 (cap 20).

## Exposure (fresh, valueIdr / nav)
| Family | Value IDR | % NAV |
| --- | ---: | ---: |
| Equities: AAPL | 140646.17896628432 | 15.07 |
| ETFs: GLD | 140661.27626737094 | 15.07 |

- AAPL buy 0.02179093985297899: 15.07% NAV, unrealised -201.20054166931698 IDR.
- GLD sell 0.023709775007278763: 15.07% NAV, unrealised +4255.091505926049 IDR.
- Gross/NAV 30.14% vs 100% cap; each position 15.07% vs 20% cap (4.93 pp headroom).

## Risk
- Integrity: `XLE-trend-fast10-slow20` has validation.result "pass", OOS Sharpe -0.9654707196133075 vs 0.5 floor, nested refused at 2026-11-25T04:32:09.591Z, and demotedAt 1794261521858; top-level `demotions: []` / `refusalCount: 0` disagree. Same pass+refused+demotedAt pattern in `XOM-trend-fast15-slow20` (OOS -0.23576491161163227), `XOM-trend-fast10-slow40` (0.39893378993088324), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.5479202692391634 vs 1). Treat none as approved.

## Opportunity (research only, not a trade)
- AAPL ret1d +1.4294717543256619%, ret20d +2.0080668395275003%, 302 bars, tradable. CL ret20d +7.670608657914713% but non-tradable: 51 missing sessions / 30.7% of expected; its promoted CL-mean_reversion-entry1-period10 was refused in `decisions`.

## Action
- Publish these recomputed weights and hold: AAPL/GLD decisions are "already at target"; killSwitch false, no order.

## ID check
- XLE: `XLE-trend-fast10-slow20`, `XLE-trend-fast10-slow30`. XOM: `XOM-trend-fast10-slow30`, `XOM-trend-fast15-slow20` (XOM 15/20, not XLE), `XOM-trend-fast10-slow40`, `XOM-trend-fast30-slow40`.
- GLD: `GLD-momentum-lookback30-threshold0`, `GLD-momentum-lookback30-threshold0-02`; AAPL: `AAPL-trend-fast10-slow20`; IWM: `IWM-mean_reversion-entry1-5-period10`.
- NVDA: `NVDA-mean_reversion-entry1-period20`; JPM: `JPM-mean_reversion-entry1-period30`, `JPM-mean_reversion-entry1-5-period10`.
- CL: `CL-mean_reversion-entry1-period10`, `CL-mean_reversion-entry1-5-period10`; XMRUSD: `XMRUSD-mean_reversion-entry2-period30`.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
