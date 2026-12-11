# Independent validation — IWM-mean_reversion-entry1-5-period10 — 2026-12-11

Candidate: **IWM-mean_reversion-entry1-5-period10** (IWM, etfs, nasdaq, USD). Rule: mean_reversion, period 10, entry 1.5σ. Measured on 312 bars, 2025-09-15 to 2026-12-09. Simulated only; I read measured output, did not re-measure.

## 1. Candidate validated

Id `IWM-mean_reversion-entry1-5-period10`; params period 10, entry 1.5; bars 312; window 2025-09-15 → 2026-12-09. Thesis `thesis-2026-12-11.md` begins with this id. Snapshot registry status: promoted (promotedBy quality_assurance). Candidate row and snapshot agree on headline metrics (sharpe 1.500183851482814, maxDrawdown 0.04369570821762152, trades 70, OOS sharpe 0.7371657008616243 on 21 trades, bars 312); no drift.

## 2. Evidence checked

- `/home/stocks/state/business-candidates.json` — criteria block (minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10, requireOutOfSampleSharpe 0.5) and candidate record (lines 93–130); file date 2026-12-11, menuSize 41, evaluated 1148.
- `/home/stocks/state/business-snapshot.json` — account/risk and strategies record for this id (status promoted; validation pass at 1796950120013).
- `/home/stocks/virtual-office/docs/business-reports/thesis-2026-12-11.md` — measured evidence and risk section.
- Cross-check: candidate file vs snapshot agree on all headline metrics.

Account/risk context: NAV 905990.95, leverage 0.1501, drawdownPct 0.0940, openPositions 1; killSwitch false.
## 3. Measured evidence

metrics.sharpe 1.500183851482814; maxDrawdown 0.04369570821762152; trades 70; outOfSample.sharpe 0.7371657008616243; outOfSample.trades 21. Supporting: sortino 2.1164, totalReturn 0.2028, hitRate 0.5714, profitFactor 7.6530, turnoverPct 114.05, OOS totalReturn 0.0289, OOS maxDrawdown 0.0370; checks all true; passes true.

## 4. Promotion criteria

| Criterion | Threshold | Measured | Met? |
|---|---|---:|---|
| Sharpe (full) | ≥ 1 | 1.500183851482814 | YES |
| Max drawdown | ≤ 0.25 | 0.04369570821762152 | YES |
| Trades (total) | ≥ 30 | 70 | YES |
| OOS trades | ≥ 10 | 21 | YES |
| OOS Sharpe | ≥ 0.5 | 0.7371657008616243 | YES |

## 5. Verdict

**PASS** — all five promotion criteria met on the measured record, no rounding to reach thresholds. Tightest margin: OOS Sharpe 0.7371657008616243, only 0.237 above the 0.5 floor; OOS return 2.89% over 21 trades. Thesis risk note (OOS degradation, thin edge, unstated costs, no stop) stands; pass is necessary, not sufficient, for promotion.

## 6. Boundaries

No registry/strategy files changed; no live trading. Artefacts: this document and the verdict JSON.