# Standing Thesis — Virtual Stockbroker Office

**Refreshed 2026-11-26 16:05 (office local clock, UTC+8).** Source: `state/business-candidates.json` (`date` 2026-11-26, `generatedAt` 1795665181218). 1148 configurations evaluated, 40 carried in the menu, **5 clearing every floor**.

## 1. Strongest candidate

**`IWM-mean_reversion-entry1-5-period10`** (IWM, ETFs, mean_reversion, `period` 10 / `entry` 1.5) leads the field on the measured numbers: in-sample Sharpe **1.5225035739670068**, out-of-sample Sharpe **0.8070268392877232**, **70** in-sample trades, **22** out-of-sample trades, max drawdown **0.04369570821762152** (out-of-sample max drawdown 0.03698036649509895), total return 0.20279988727705267, over **303** bars spanning **2025-09-15 → 2026-11-25**. It leads because it holds the highest in-sample Sharpe and the lowest max drawdown of any candidate that clears all five floors, while the runners-up are worse on the numbers: `GLD-momentum-lookback30-threshold0` posts in-sample Sharpe 1.4277693895006311 and out-of-sample Sharpe 1.6295783863197273 (97 trades, 26 out-of-sample trades) but on a 0.13867715265174424 drawdown — over three times IWM's — and its near-duplicate `GLD-momentum-lookback30-threshold0-02` is weaker on both legs (1.3906987086527671 / 1.4187380630784223, 93 trades, 24 out-of-sample trades, drawdown 0.13867715265174435); `AAPL-trend-fast10-slow20` carries the best out-of-sample Sharpe in the promoted set (1.7293808223507885) but off a lower in-sample Sharpe of 1.1740307986609224, a 0.1236806841735733 drawdown and only 11 out-of-sample trades; `XMRUSD-mean_reversion-entry2-period30` (1.0720880652366418 / 1.4340594424959583, 81 trades, 29 out-of-sample trades) is the only entry on a longer 724-bar window (2024-12-02 → 2026-11-25) and sits at a 0.23584288710294107 drawdown, close to the 0.25 ceiling.

**Caveat, stated plainly:** IWM's out-of-sample Sharpe of 0.8070268392877232 is the *weakest* of the five promoted candidates — this is an in-sample risk-adjusted-return and drawdown call, not an out-of-sample one — and 22 out-of-sample trades over 303 bars (~14 months) is a small sample.

## 2. Promotion floors

`criteria`: minSharpe **1**, maxDrawdown **≤ 0.25**, minTrades **30**, minOutOfSampleTrades **10**, requireOutOfSampleSharpe **0.5**. IWM's margin on each: sharpe **+0.5225035739670068**, drawdown headroom **0.20630429178237848**, trades **+40**, out-of-sample trades **+12**, out-of-sample sharpe **+0.3070268392877232** — the narrowest margin anywhere in the promoted set.

## 3. The fact that would change the call

If the next refresh measures `IWM-mean_reversion-entry1-5-period10` with an **out-of-sample Sharpe ≤ 0.5** — the `requireOutOfSampleSharpe` floor, against 0.8070268392877232 today, a fall of 0.3070268392877232 — IWM fails promotion and the strongest standing candidate flips to `AAPL-trend-fast10-slow20` on out-of-sample Sharpe 1.7293808223507885 (ahead of `GLD-momentum-lookback30-threshold0` at 1.6295783863197273), though that leader would itself rest on 11 out-of-sample trades, one above the floor of 10. The symmetric fact: `GLD-momentum-lookback30-threshold0` overtakes IWM only if its in-sample Sharpe reaches **1.5225035739670068** while it holds out-of-sample Sharpe ≥ 1.6295783863197273.

## 4. Open book

This file records no book, allocation or promotion ledger — the only promotion signal it carries is `passes: true`, and five of the 40 menu candidates carry it: `AAPL-trend-fast10-slow20`, `GLD-momentum-lookback30-threshold0`, `GLD-momentum-lookback30-threshold0-02`, `IWM-mean_reversion-entry1-5-period10`, `XMRUSD-mean_reversion-entry2-period30`. What stands behind the live open book must be confirmed against the trading-state ledger, not from this file.

---

*Simulated research only: no live trading, no real capital, no broker or adviser status. All figures are backtest outputs from the candidate file.*
