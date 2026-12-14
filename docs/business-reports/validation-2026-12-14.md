# Independent validation — MXNUSD-momentum-lookback30-threshold0 — 2026-12-14

Candidate: **MXNUSD-momentum-lookback30-threshold0** (MXNUSD, fx, frankfurter, USD). Rule: momentum, lookback 30, threshold 0 (long/short by 30-bar return sign). Measured on 295 bars, 2025-10-17 to 2026-12-11. Simulated capital only; I read measured output, did not re-measure or recompute.

## 1. Candidate validated

Id `MXNUSD-momentum-lookback30-threshold0`; params lookback 30, threshold 0; bars 295; window 2025-10-17 → 2026-12-11. Thesis `/home/stocks/virtual-office/docs/business-reports/thesis-2026-12-14.md` begins with this id. Snapshot registry status: promoted (promotedBy out-of-sample-validation, promotedAt 1797026282846). Candidate row and snapshot agree on headline metrics (sharpe 1.1879166668571566, maxDrawdown 0.09724189440790876, trades 98, OOS sharpe 4.22679386641511 on 20 trades, bars 295); no drift between measured sources.

## 2. Evidence checked

- `/home/stocks/state/business-candidates.json` — criteria block (minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10, requireOutOfSampleSharpe 0.5) and candidate record for this id; file date 2026-12-14, menuSize 48, evaluated 2400.
- `/home/stocks/state/business-snapshot.json` — account/risk state and strategy record for this id (status promoted; validation pass at 1797208948486 by out-of-sample-validation).
- `/home/stocks/virtual-office/docs/business-reports/thesis-2026-12-14.md` — measured evidence and risk section; thesis claims all five checks pass, which the measured record supports.
- Cross-check: candidate file vs snapshot agree on sharpe, maxDrawdown, trades, OOS sharpe, OOS trades, bars and window.

Account/risk context: NAV 908,844.51, leverage 0.7579, drawdownPct 0.0912, openPositions 5, killSwitch false.

## 3. Measured evidence

metrics.sharpe 1.1879166668571566; maxDrawdown 0.09724189440790876; trades 98; outOfSample.sharpe 4.22679386641511; outOfSample.trades 20. Supporting: sortino 1.7155815863587467, totalReturn 0.11900893251115474, hitRate 0.7346938775510204, profitFactor 1.8470469628154527, turnoverPct 24.336335264439132, OOS totalReturn 0.14659440091634557, OOS maxDrawdown 0.02402269575314185; checks all true; passes true.

## 4. Promotion criteria

| Criterion | Threshold | Measured | Met? |
|---|---|---:|---|
| Sharpe (full) | ≥ 1 | 1.1879166668571566 | YES |
| Max drawdown | ≤ 0.25 | 0.09724189440790876 | YES |
| Trades (total) | ≥ 30 | 98 | YES |
| OOS trades | ≥ 10 | 20 | YES |
| OOS Sharpe | ≥ 0.5 | 4.22679386641511 | YES |

## 5. Verdict

**PASS** — all five promotion criteria met on the measured record, no rounding to reach thresholds. Tightest margin is the in-sample Sharpe at 1.1879, only 0.188 above the 1.0 floor; the OOS Sharpe of 4.2268 is far above 0.5 but rests on 20 trades, so the thesis risk note (short OOS window, possible favorable regime, unstated slippage/costs) stands. Pass is necessary, not sufficient, for promotion; the office re-measures at promotion.

## 6. Boundaries

No registry or strategy files changed; no live trading. Artefacts: this document and the verdict JSON. Candidate metrics were taken from the measured file, not invented or recomputed.