# Standing Portfolio Patrol — 2026-11-25 07:02

Source: `business-snapshot.json` / `business-market.json`, 2026-11-25 (ts 1795590129860 / 1795590129841). Simulated IDR book.

## Book

- Start capital 1,000,000 IDR; NAV 933,396.19; cash 933,411.28; gross 281,307.46; net -15.10.
- Realised P&L -63,738.22; fees 6,919.48; drawdown 6.66%; leverage 0.30x; 2 positions; 0 trades today.
- Family exposure: equities 140,646.18 (15.07% NAV); ETFs 140,661.28 (15.07% NAV); other families nil.

## Open positions (weight = valueIdr / account.nav, recomputed)

| Symbol | Side | Units | Value IDR | % NAV | Unrealised IDR |
|---|---|---|---|---|---|
| AAPL | buy | 0.02179094 | 140,646.18 | 15.07% | -201.20 |
| GLD | sell | 0.02370978 | 140,661.28 | 15.07% | +4,255.09 |

## Risk (one)

Tightest limit is `maxPositionPct` 20.00%: AAPL and GLD each sit at 15.07%, leaving 4.93 pp. Gross 30.14% vs 100% cap, leverage 0.30 vs 2.00, drawdown 6.66% vs 25.00% — all loose.

## Opportunity (research only; not a trade)

`CL-mean_reversion-entry1-5-period10` measures Sharpe 2.36, OOS 2.55 on 5 trades, maxDD 1.85%; it fails 22 trades vs 30 and 5 OOS vs 10. CL is non-tradable: 51 of 115 sessions missing (30.7%), so no order is warranted.

## Action inside mandate

Hold both promoted positions at target (AAPL long; GLD short at -1.00 per `GLD-momentum-lookback30-threshold0`); add no size; keep CL refused on data integrity; refer the bookkeeping defects to QA.

## Failures / integrity

- Four records show `validation.result: "pass"` with nested `validation.refused` plus `demotedAt`: `XLE-trend-fast10-slow20` (OOS -0.97), `XOM-trend-fast15-slow20` (OOS -0.24), `XOM-trend-fast10-slow40` (OOS 0.40; 24 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55).
- The 0.55 refusal is `JPM-mean_reversion-entry1-5-period10`, not AAPL-trend-fast10-slow20; the -0.24 refusal is `XOM-trend-fast15-slow20`, not XLE.
- Top-level `demotions: []` and `refusalCount: 0` contradict those nested refusals and `demotedAt` timestamps.
- `CL-mean_reversion-entry1-period10` is promoted despite CL `tradable: false`; desk decision refused it.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
