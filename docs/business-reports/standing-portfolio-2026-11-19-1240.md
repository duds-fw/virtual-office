# Standing portfolio patrol — 2026-11-19 12:40

Paper trading only: simulated fills, no live capital, no live broker.
Source: `state/business-snapshot.json` and `state/business-market.json` (both dated 2026-11-19). All amounts in IDR.

## 1. Capital

| Item | Value |
|---|---|
| NAV | 933,314.11 |
| Cash | 653,164.74 (70.0% of NAV) |
| Gross exposure | 280,149.37 (30.02% of NAV) |
| Net exposure | 280,149.37 (no short positions) |
| Leverage | 0.30 (limit 2.0) |
| Drawdown | 6.67% from the 1,000,000 peak (limit 25%) |
| Realised PnL | -60,151.40 |
| Unrealised PnL | -737.14 (AAPL -737.14, IWM 0.00) |
| Fees paid | 5,797.36 |
| Total PnL vs 1,000,000 start | -66,685.89 (-6.67%) |
| Open positions | 2 (limit 6) |
| Trades today | 0 (limit 20) |
| Kill switch | false |

Open positions (max 6 shown; there are only 2):

- AAPL, long, 140,110.24, 15.01% of NAV, entry 6,463,575.25, current 6,429,747.61, unrealised -737.14 (-0.53%).
- IWM, long, 140,039.13, 15.01% of NAV, entry 4,915,812.55, current 4,915,812.55, unrealised 0.00.

Trades today: none. The most recent recorded fill is the IWM buy (fill `fil_mwlnh9en004`, order `ord_mwlnh9en003`), 2026-11-18; `risk.tradesToday` is 0 as of the snapshot. The orders array holds 23 filled orders in total, all older than the current session.

## 2. Exposure and strategy cover

Promoted strategies (from `strategies[].status`): `AAPL-trend-fast10-slow20` and `IWM-mean_reversion-entry1-5-period10`. The snapshot holds 13 strategies in total; the other 11 are in `research` status.

| Position | Direction | Market value | % of NAV | Backing promoted strategy |
|---|---|---|---|---|
| AAPL | long | 140,110.24 | 15.01% | `AAPL-trend-fast10-slow20` |
| IWM | long | 140,039.13 | 15.01% | `IWM-mean_reversion-entry1-5-period10` |

Every open position is backed by a promoted strategy: **no position currently lacks one**. Both promoted strategies were re-validated today by quality_assurance (promotions dated 2026-11-19).

## 3. One risk — promotion churn, not market risk

The loss is realised and structural, while open marks are almost flat: realised -60,151.40 plus fees 5,797.36 against an unrealised -737.14 (-0.08% of NAV). Three positions were force-closed as orphans because their strategy had lost promotion — `XOM-trend-fast30-slow40`, `GLD-momentum-lookback30-threshold0`, `NVDA-mean_reversion-entry1-period20` — and 11 of 13 strategies now sit in `research`. Meanwhile gross is only 30.02% of NAV, drawdown 6.67% against a 25% limit and kill switch false, so no automated guard fires on this pattern: churn repeatedly re-opens and closes exposure and realises the loss. That is the largest risk in the book right now.

## 4. One opportunity — XOM 10/40 trend candidate

`XOM-trend-fast10-slow40` carries a QA pass verdict (`validation.result` = pass, `validatedBy` quality_assurance) re-recorded today on the desk's current measurement, which `strategies.json` now holds: sharpe 1.3797, out-of-sample sharpe 0.7852 over 12 OOS trades / 90 bars, profit factor 9.95, max drawdown 17.23%, hit rate 70.83%, 24 trades. Note the verdict's `evidence` pointer still cites `validation-2026-11-04.md`, which quotes an older run (sharpe 1.776, OOS sharpe 1.9198, 36 trades) — the numbers quoted here are today's re-measurement, not that file's. XOM itself is tradable in the market file (last 167.21, ret1d +0.20%, ret5d +1.67%, ret20d -5.99%, 297 bars to 2026-11-17). Caveats: it was demoted on 2026-11-13 for "24 trades is below 30", the strategy still sits in `research`, and the current OOS sharpe (0.79) is below the 1.92 quoted in its own thesis, so it is a candidate, not a promoted strategy.

## 5. One action

Do not change the book this cycle: keep gross at 30.02% of NAV and let the two promoted strategies complete their next scheduled re-measurement (2026-11-20 bar set) before any promotion or new exposure is considered; treat `XOM-trend-fast10-slow40` as promotable only if a fresh desk re-measurement clears the 30-trade floor.

What invalidates this: if the next re-measurement of `AAPL-trend-fast10-slow20` or `IWM-mean_reversion-entry1-5-period10` drops any of the five criteria below its floor (sharpe 1, OOS sharpe 0.5, 30 trades, 10 OOS trades, 25% drawdown), the holding that strategy backs becomes an orphan under the desk's existing rule and the hold is void. Conversely, if XOM's trade count reaches 30 with OOS sharpe >= 0.5, the opportunity above becomes actionable immediately.
