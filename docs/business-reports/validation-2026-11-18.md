# Independent Validation — 2026-11-18

Candidate: **AAPL-trend-fast10-slow20**. Simulated trading only; no live broker,
no real capital. Every figure below is quoted from the files named in
§2 — none is estimated, rounded for presentation only, or carried over from
memory.

## 1. Candidate validated

| Field | Value |
|---|---|
| Id | `AAPL-trend-fast10-slow20` |
| Symbol | AAPL |
| Market | equities (provider `nasdaq`, currency USD) |
| Type | trend |
| Rule | fast = 10, slow = 20 — long while the 10-period SMA is above the 20-period SMA (the thesis note §4 states the rule this way) |
| Data window | 2025-09-15 → 2026-11-17 |
| Bar count | 297 |

## 2. Evidence checked

- `/home/stocks/state/business-candidates.json` — `criteria` block (lines 5–11)
  and the single candidate record for `AAPL-trend-fast10-slow20` (lines 14–52).
  File `date` 2026-11-18, `generatedAt` 1795000083349, `menuSize` 41,
  `evaluated` 1107.
- `/home/stocks/state/business-snapshot.json` — `account` (lines 8–18),
  `risk` (lines 968–983) and `strategies` (from line 984); file `date`
  2026-11-18, `generatedAt` 1795021119903.
- `/home/stocks/virtual-office/docs/business-reports/thesis-2026-11-17.md` —
  §1 lists `AAPL-trend-fast10-slow20` as a promoted strategy, §4 carries the
  AAPL thesis. This id is the one named by that note, so it is the id validated.
- I did not write the rule under test and I did not re-measure it. The rule
  was measured by the market-data/candidate layer; I only read its output.

## 3. Measured evidence (quoted from the candidate record)

- `metrics.sharpe`: **1.1508918475855954**
- `metrics.maxDrawdown`: **0.1236806841735733**
- `metrics.trades`: **40**
- `metrics.outOfSample.sharpe`: **1.6434982288052298**
- `metrics.outOfSample.trades`: **11**
- Supporting: `metrics.sortino` 1.242948093240878, `metrics.totalReturn`
  0.2608662772305057, `metrics.hitRate` 0.75, `metrics.profitFactor`
  11.253958865770656, `metrics.turnoverPct` 14.202374986278981,
  `metrics.outOfSample.totalReturn` 0.10375260774471817,
  `metrics.outOfSample.maxDrawdown` 0.04875182711874144.
- The record's own check flags agree: `checks.sharpe`,
  `checks.outOfSampleSharpe`, `checks.trades`, `checks.outOfSampleTrades`,
  `checks.drawdown` are all `true`, and `passes` is `true`.
- Cross-check: the live `strategies` record for the same id in the snapshot
  reports `status: "promoted"`, `promotedAt` 1794261845411,
  `promotedBy: "out-of-sample-validation"`, and metrics identical to the
  candidate record — sharpe 1.1508918475855954, maxDrawdown
  0.1236806841735733, trades 40, bars 297, out-of-sample sharpe
  1.6434982288052298 on 11 trades. The two files do not disagree.
- Account/risk context at validation time: NAV 933314.1086730307, gross
  280149.37147871184, leverage 0.3001662236489955, drawdownPct
  0.06668589132696925, openPositions 2; `risk.killSwitch` false, limits
  maxDrawdownPct 0.25, maxLeverage 2, maxPositionPct 0.2, maxOpenPositions 6,
  tradesToday 1. The candidate's own 0.1237 drawdown is measured on its own
  capital, not on this book, so it is not the book's 0.0667.

## 4. Promotion criteria table

Criteria as declared in `business-candidates.json` → `criteria`:
minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10,
requireOutOfSampleSharpe 0.5.

| Criterion | Threshold | Measured | Met? |
|---|---|---|---|
| Sharpe (full period) | ≥ 1 | 1.1508918475855954 | YES |
| Max drawdown | ≤ 0.25 | 0.1236806841735733 | YES |
| Trades (total) | ≥ 30 | 40 | YES |
| Out-of-sample trades | ≥ 10 | 11 | YES |
| Out-of-sample Sharpe | ≥ 0.5 | 1.6434982288052298 | YES |

All five clear, each on the stated threshold with no rounding of the measured
value to reach it.

## 5. Verdict

**PASS** — all five promotion criteria are met on the measured candidate
record. No criterion fails. The tightest margins are trades (40 against a
floor of 30) and out-of-sample trades (11 against a floor of 10); both are
sample-size margins, not performance margins, and the out-of-sample block is
the smaller of the two samples (11 trades).

## 6. What this validation does and does not establish

It establishes that the candidate record as measured on 297 bars from
2025-09-15 to 2026-11-17 clears every criterion the office has configured,
that the candidate file and the live snapshot agree on every headline metric
for this id, and that the rule was measured by a layer other than mine.

It does not establish that the rule will hold forward, that the edge survives
costs in live conditions, or that the book-level risk state stays inside its
limits — the candidate's metrics are standalone and simulated. It does not
re-derive the numbers: the office re-measures the rule at promotion time and
that re-measurement is what governs, not this note. One discrepancy is worth
recording without changing the verdict: the 2026-11-17 thesis note quotes
Sharpe 1.2128 and OOS 1.8580 for this strategy, while the 2026-11-18 candidate
file measures 1.1508918475855954 and 1.6434982288052298 on the same 297-bar
window — different measurement vintages, and both clear the floors, so the
verdict is unchanged either way.
