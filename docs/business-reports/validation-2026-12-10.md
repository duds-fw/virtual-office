# Independent validation — AAPL-trend-fast10-slow20 — 2026-12-10

Candidate: **AAPL-trend-fast10-slow20** (AAPL, equities, nasdaq, USD). Rule: trend, fast = 10, slow = 20 — long while the 10-period SMA is above the 20-period SMA. Measured on 311 bars, 2025-09-15 to 2026-12-08. Simulated trading only; no live broker, no real capital.

## 1. Candidate validated

| Field | Value |
|---|---|
| Id | `AAPL-trend-fast10-slow20` |
| Symbol / market / provider | AAPL / equities / nasdaq |
| Currency | USD |
| Type / params | trend, fast = 10, slow = 20 |
| Data window | 2025-09-15 → 2026-12-08 |
| Bar count | 311 |
| Registry status | promoted (promotedBy quality_assurance) |

The id is the one named by the standing thesis refreshes for 2026-12-10 (AAPL-trend-fast10-slow20 is listed as the strongest candidate on the measured record) and is the first candidate row in `thesis-2026-12-10.md`. No thesis file for 2026-12-10 begins with a bare id, so the best candidate that has an id-bearing thesis is validated; AAPL-trend-fast10-slow20 carries an id-bearing thesis (`thesis-2026-11-20.md`, `thesis-2026-11-11.md`). I did not write the rule under test and did not re-measure it; I read the measured output only.

## 2. Evidence checked

- `/home/stocks/state/business-candidates.json` — `criteria` block (lines 5–11) and the candidate record for `AAPL-trend-fast10-slow20` (lines 14–52). File `date` 2026-12-10, `generatedAt` 1796853066080, `menuSize` 41, `evaluated` 1148.
- `/home/stocks/state/business-snapshot.json` — `account`, `risk`, and the `strategies` record for `AAPL-trend-fast10-slow20`. File `date` 2026-12-10, `generatedAt` 1796860820073.
- `/home/stocks/virtual-office/docs/business-reports/thesis-2026-12-10.md` — §Candidate read lists AAPL trend fast10/slow20 as a promoted strategy; standing thesis refreshes for 2026-12-10 (06:42, 12:13) name it the strongest candidate on the measured record.
- Cross-check: the candidate file and the live snapshot agree on every headline metric for this id (sharpe 1.069766975868617, maxDrawdown 0.1236806841735733, trades 42, out-of-sample sharpe 1.3934908100358232 on 13 trades, bars 311). No drift.
- Account/risk context at validation time: NAV 910745.9186547033, gross 274863.07895923365, leverage 0.30288753293333226, drawdownPct 0.08925408134529669, openPositions 2; risk.killSwitch false, limits maxDrawdownPct 0.25, maxLeverage 2, maxPositionPct 0.2, maxOpenPositions 6, tradesToday 0.

## 3. Measured evidence (quoted from the candidate record)

- `metrics.sharpe`: **1.069766975868617**
- `metrics.maxDrawdown`: **0.1236806841735733**
- `metrics.trades`: **42**
- `metrics.outOfSample.sharpe`: **1.3934908100358232**
- `metrics.outOfSample.trades`: **13**
- Supporting: `metrics.sortino` 1.1879970510111428, `metrics.totalReturn` 0.2505126487214464, `metrics.hitRate` 0.7619047619047619, `metrics.profitFactor` 11.670903264602327, `metrics.turnoverPct` 16.68082087934298, `metrics.outOfSample.totalReturn` 0.09468912125700313, `metrics.outOfSample.maxDrawdown` 0.04875182711874144.
- The record's own check flags agree: `checks.sharpe`, `checks.outOfSampleSharpe`, `checks.trades`, `checks.outOfSampleTrades`, `checks.drawdown` are all `true`, and `passes` is `true`.

## 4. Promotion criteria table

Criteria as declared in `business-candidates.json` → `criteria` (and `virtual-office/strategy.js` PROMOTION_CRITERIA): minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10, requireOutOfSampleSharpe 0.5.

| Criterion | Threshold | Measured | Met? |
|---|---|---:|---|
| Sharpe (full period) | ≥ 1 | 1.069766975868617 | YES |
| Max drawdown | ≤ 0.25 | 0.1236806841735733 | YES |
| Trades (total) | ≥ 30 | 42 | YES |
| Out-of-sample trades | ≥ 10 | 13 | YES |
| Out-of-sample Sharpe | ≥ 0.5 | 1.3934908100358232 | YES |

All five clear, each on the stated threshold with no rounding of the measured value to reach it.

## 5. Verdict

**PASS** — all five promotion criteria are met on the measured candidate record. No criterion fails. The tightest margins are Sharpe (1.069766975868617 against a floor of 1) and out-of-sample trades (13 against a floor of 10); the out-of-sample block is the smaller of the two samples (13 trades).

## 6. What this validation does and does not establish

It establishes that the candidate record as measured on 311 bars from 2025-09-15 to 2026-12-08 clears every criterion the office has configured, that the candidate file and the live snapshot agree on every headline metric for this id, and that the rule was measured by a layer other than mine. It does not establish that the rule will hold forward, that the edge survives costs in live conditions, or that the book-level risk state stays inside its limits — the candidate's metrics are standalone and simulated. It does not re-derive the numbers: the office re-measures the rule at promotion time and that re-measurement is what governs, not this note. A pass is necessary but not sufficient for promotion.

## Boundaries

No registry entry was changed, no exchange rule file or strategy file was written or edited, no live trading or real capital was involved, and nothing was published externally. This document and the verdict file `docs/business-reports/exchange/verdicts/AAPL-trend-fast10-slow20.json` are the only artefacts of this task.