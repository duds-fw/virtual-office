# Standing Compliance Report — 2026-11-26 10:35

**Source:** `/home/stocks/state/business-snapshot.json` (generatedAt 1795660520597 = 2026-11-26T02:35:20.597Z)
**Registry:** `/home/stocks/state/strategies.json`
**Role:** broker_dealer_compliance
**Capital:** 1,000,000.00 IDR base — **simulated book only**: live trading, real capital and real brokers are OFF.

## Account

| Metric | Value |
|---|---|
| Capital base | 1,000,000.00 IDR |
| NAV | 933,396.19 IDR |
| Cash | 933,411.28 IDR |
| Gross exposure | 281,307.46 IDR (30.14% of NAV) |
| Net | -15.10 IDR |
| Leverage | 0.3014× |
| Realised PnL | -63,738.22 IDR |
| Fees paid | 6,919.48 IDR |
| Drawdown | 6.66% |
| Open positions | 2 |
| Trades today | 0 (`risk.tradesToday`) |

## Positions

| Symbol | Side | Units | Price IDR | Value IDR | % of NAV | Unrealised PnL IDR |
|---|---|---|---|---|---|---|
| AAPL | buy | 0.0217909399 | 6,454,342.03 | 140,646.18 | 15.07% | -201.20 |
| GLD | sell | 0.0237097750 | 5,932,628.05 | 140,661.28 | 15.07% | 4,255.09 |

Both positions are backed by promoted strategies: AAPL long by `AAPL-trend-fast10-slow20`, GLD short by `GLD-momentum-lookback30-threshold0` (registry status `promoted`).

## Hard Limits — all CLEAR

| Limit | Current | Threshold | Status |
|---|---|---|---|
| Position > 20% NAV | 15.07% (max) | > 20% (`maxPositionPct` 0.2) | CLEAR |
| Gross > 100% NAV | 30.14% | > 100% (`maxGrossExposurePct` 1) | CLEAR |
| Leverage > 2× | 0.3014× | > 2× (`maxLeverage` 2) | CLEAR |
| Drawdown > 25% | 6.66% | > 25% (`maxDrawdownPct` 0.25) | CLEAR |
| Daily loss > 5% | 0.00% (0 trades today; no daily-change figure in the snapshot) | > 5% (`maxDailyLossPct` 0.05) | CLEAR |
| Open positions > 6 | 2 | > 6 (`maxOpenPositions` 6) | CLEAR |
| Trades/day > 20 | 0 | > 20 (`maxDailyTrades` 20) | CLEAR |
| Order > 20% NAV | no orders today; latest recorded order `ord_mwu2xtwj001` = 0.55% of NAV | > 20% (`maxOrderNotionalPct` 0.2) | CLEAR |
| Kill switch | `risk.killSwitch` = false | — | OFF |

Every threshold above was read from the snapshot's `risk.limits` object; each one equals the office hard limit, and **no configured limit is looser than the office limit** (nothing to report as loosened). One extra configured limit exists in the file but not in the office list: `minNotionalIdr` 5,000 IDR (order floor).

## Orders / Refusals

- `refusals`: `[]`, `refusalCount`: 0 — no order was refused by the risk engine in this snapshot.
- `risk.tradesToday`: 0 — no new orders this tick; the most recent order in `orders` is `ord_mwu2xtwj001` (GLD sell, filled, `createdAt` 1795487567779), which carried `orderPctOfNav` 0.00545 and no risk warnings.
- Desk `decisions` (6, all non-trading): XOM-trend-fast10-slow30 "no entry signal"; GLD-momentum-lookback30-threshold0 "already at target"; IWM-mean_reversion-entry1-5-period10 "no entry signal"; AAPL-trend-fast10-slow20 "already at target"; XMRUSD-mean_reversion-entry2-period30 "no entry signal"; GLD-momentum-lookback30-threshold0-02 "already at target".
- Kill-switch file `risk-kill-switch` (named in `risk.limits.killSwitchFile`): **not present** under `/home/stocks/state`; `risk.killSwitch` is `false`, so the switch is off.

## Strategy registry events

Promoted (registry `status: promoted`, 6 total). Re-promoted in this tick by `quality_assurance`:
- `XOM-trend-fast10-slow30` (at 1795660520409) — clears all five office criteria; 13 OOS trades.
- `IWM-mean_reversion-entry1-5-period10` (at 1795660520385) — re-validated on 297 bars: IS sharpe 1.6272, OOS sharpe 1.2032, 67 trades, 20 OOS trades, drawdown 0.0437; caveat ~110% turnover, small OOS sample.
- `GLD-momentum-lookback30-threshold0-02` (at 1795660520377) — sharpe 1.458, maxDD 13.9%, 91 trades, 22 OOS trades, OOS sharpe 1.247.
- `AAPL-trend-fast10-slow20` (at 1795660520355) — sharpe 1.1509, maxDD 0.1237, 40 trades, OOS sharpe 1.6435, 11 OOS trades.

Also promoted (earlier, re-validated at 1795660520442): `GLD-momentum-lookback30-threshold0` (sharpe 1.45 / OOS 1.30) and `XMRUSD-mean_reversion-entry2-period30` (sharpe 1.07 / OOS 1.44).

Demoted (1):
- `CL-mean_reversion-entry1-period10` — at 1795642971681, by `quality_assurance`: "promotion refused: 9 out-of-sample trades is below 10". Registry status now `research`.

Promotion REFUSED (candidates the desk declined to promote — reported, not hidden; reasons as recorded in `validation.refused` / `validation.notes`):
- `CL-mean_reversion-entry1-period10` (2026-11-26T02:35:20.372Z) — "9 out-of-sample trades is below 10".
- `JPM-mean_reversion-entry1-5-period10` (…396Z) — "sharpe 0.55 is below 1".
- `XLE-trend-fast10-slow20` (…403Z) — "out-of-sample sharpe -0.97 is below 0.5".
- `XOM-trend-fast10-slow40` (…418Z) — "out-of-sample sharpe 0.40 is below 0.5"; "24 trades is below 30".
- `XOM-trend-fast15-slow20` (…426Z) — "out-of-sample sharpe -0.24 is below 0.5".
- `AUDUSD-momentum-lookback30-threshold0` — validation `fail`: sharpe 0.8684 < 1 (short by 0.1316); OOS sharpe 2.2437 does not cancel the floor.
- `NVDA-mean_reversion-entry1-period20` — validation `fail`: sharpe 0.57 < 1; OOS sharpe -0.63 < 0.5.
- `JPM-mean_reversion-entry1-period30` — validation `fail`: sharpe 0.89 < 1.
- `XOM-trend-fast30-slow40` — validation `fail`: OOS sharpe 0.21 < 0.5.
- `CL-mean_reversion-entry1-5-period10` — validation `fail`: 22 trades < 30; 6 OOS trades < 10.
- `XLE-trend-fast10-slow30` — `validation: null`, never validated, never promoted.

## Items Worth Noting

1. The promotion ledger re-records the same four strategies on every ~10-minute tick (batches at 1795660520355–409, 1795660516361–414, 1795660329584–670, …); treat promotion as an idempotent state, not a new event each tick.
2. `XMRUSD-mean_reversion-entry2-period30` (promoted) has max drawdown 23.58% — 1.42 pp under the 25% ceiling; monitor, demotion triggers on breach.
3. `GLD-momentum-lookback30-threshold0-02` (promoted) has an out-of-sample profit factor of 0.225 on 23 OOS trades — weak but criteria-compliant.
4. Book economics: realised PnL -63,738.22 IDR and fees 6,919.48 IDR against the 1,000,000 IDR base; NAV 933,396.19 IDR. Within every limit, but the book is down since inception.

## Summary

**VERDICT: CLEAR.** All nine hard limits CLEAR (max position 15.07% vs 20%; gross 30.14% vs 100%; leverage 0.3014× vs 2×; drawdown 6.66% vs 25%; daily loss 0.00% vs 5%; 2 open positions vs 6; 0 trades today vs 20; no order today above 0.55% of NAV vs 20%; kill switch off). No configured limit is looser than the office hard limit. `refusalCount` 0, no limit breach, both open positions backed by promoted strategies. One promotion was demoted and ten candidates were refused promotion with stated reasons — reported in full above. Simulated book only; no live trading, real capital or real brokers.

/home/stocks/virtual-office/docs/business-reports/standing-compliance-2026-11-26-1035.md
