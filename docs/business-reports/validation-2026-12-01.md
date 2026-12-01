# Independent validation — GLD-momentum-lookback30-threshold0 (2026-12-01)

**Validator:** quality_assurance (independent validation delegate)
**Candidate validated:** `GLD-momentum-lookback30-threshold0` — the id on the first line of
`/home/stocks/virtual-office/docs/business-reports/thesis-2026-11-27.md`.
**Verdict: PASS.** All five office promotion criteria are cleared by the office's own measured
numbers for this id, independently confirmed against the snapshot strategy record. A pass is
necessary but not sufficient: the office re-measures the rule at the moment of promotion and
refuses anything that does not clear the criteria again.

## 1. Candidate validated

| Field | Value |
|---|---|
| Id | `GLD-momentum-lookback30-threshold0` |
| Symbol | GLD |
| Market | etfs (provider `nasdaq`, currency USD) |
| Type | momentum |
| Rule | 30-bar lookback, threshold 0 — long/short GLD on the sign of the 30-bar return |
| Data window | 2025-09-15 → 2026-11-25 |
| Bar count | 303 |

The id is the first token of `thesis-2026-11-27.md` and is present in
`business-candidates.json` (second record, line 54). It is not a rule I wrote and I did not
re-measure it; every figure below is read from the files named in §2.

## 2. Evidence checked

1. `/home/stocks/state/business-candidates.json` — shortlist dated 2026-12-01
   (`generatedAt` 1796064770514), `evaluated` 1148, `menuSize` 41, `criteria` block
   (lines 5–11) and the single record for this id (lines 53–91): `metrics`, `metrics.outOfSample`,
   `checks`, `passes`.
2. `/home/stocks/state/business-snapshot.json` — strategy record for this id in `strategies`
   (from line 1559): `status`, `metrics`, `metrics.inSample`, `metrics.outOfSample`,
   `validation`, promotion/demotion stamps; `account` (lines 8–18) and `risk` (lines 1277–1292).
3. `/home/stocks/virtual-office/docs/business-reports/thesis-2026-11-27.md` — the claims
   under test (quantitative figures and runner-up comparisons).

No metric was recomputed. No number is estimated, rounded for presentation, or carried over
from another document.

## 3. Measured evidence (quoted from the candidate record)

- `metrics.sharpe`: **1.4277693895006311**
- `metrics.maxDrawdown`: **0.13867715265174424**
- `metrics.trades`: **97**
- `metrics.outOfSample.sharpe`: **1.6295783863197273**
- `metrics.outOfSample.trades`: **26**
- Supporting: `metrics.sortino` 1.802602038726259, `metrics.totalReturn` 0.5297042408162629,
  `metrics.hitRate` 0.8247422680412371, `metrics.profitFactor` 4.969352500274291,
  `metrics.turnoverPct` 36.87554582523361; `metrics.outOfSample.totalReturn`
  0.12328168933390238, `metrics.outOfSample.maxDrawdown` 0.09739194065421161.
- The record's own flags agree: `checks.sharpe`, `checks.outOfSampleSharpe`, `checks.trades`,
  `checks.outOfSampleTrades` and `checks.drawdown` are all `true`, and `passes` is `true`.

## 4. Promotion criteria table

Criteria as declared in `business-candidates.json` → `criteria`:
`minSharpe` 1, `maxDrawdown` 0.25, `minTrades` 30, `minOutOfSampleTrades` 10,
`requireOutOfSampleSharpe` 0.5.

| Criterion | Threshold | Measured | Met? |
|---|---|---|---|
| Sharpe (full period) | ≥ 1 | 1.4277693895006311 | YES |
| Max drawdown | ≤ 0.25 | 0.13867715265174424 | YES |
| Trades (total) | ≥ 30 | 97 | YES |
| Out-of-sample trades | ≥ 10 | 26 | YES |
| Out-of-sample Sharpe | ≥ 0.5 | 1.6295783863197273 | YES |

All five clear on the stated thresholds with no rounding of the measured value.

## 5. Cross-check against the snapshot strategy record

The snapshot's record for the same id agrees digit for digit:
`metrics.sharpe` 1.4277693895006311, `metrics.maxDrawdown` 0.13867715265174424,
`metrics.trades` 97, and `metrics.outOfSample` sharpe 1.6295783863197273 / trades 26 /
maxDrawdown 0.09739194065421161. Its explicit split gives `metrics.inSample` sharpe
1.6602889910654015 over 62 trades (drawdown 0.13867715265174424) and the held-out split
sharpe 1.6295783863197273 over 26 trades. The criterion therefore holds under either reading:
the shortlist headline (1.4278 / 97 trades) and the explicit in-sample split (1.6603 / 62
trades) both clear 1 and 30, and the held-out split clears 0.5 and 10.

One precision point worth recording: the shortlist's `metrics` block is the whole-history
figure (the snapshot's `metrics.sharpe` equals it), so the thesis's "in sample" label for
1.4277693895006311 and 97 trades is the full-history number, not the 212-bar in-sample split.
The thesis's out-of-sample figures (1.6295783863197273, 0.12328168933390238,
0.09739194065421161, 26 trades) match the snapshot's `metrics.outOfSample` exactly. The
verdict does not turn on the distinction — both readings clear all five criteria.

Strategy state at validation time: `status` "promoted", `promotedAt` 1796083330357 by
"quality_assurance", `validation.result` "pass" (at 1796083330426), with an earlier
`demotedAt` 1794261521867 by "desk-remeasurement". The strategy was demoted once and
re-promoted after a fresh measurement; today's record supersedes that one.

## 6. Thesis claims checked

Every quantitative claim in the thesis for this id was located in the candidates file and
matched: sharpe 1.4277693895006311, sortino 1.802602038726259, totalReturn
0.5297042408162629, maxDrawdown 0.13867715265174424, trades 97, hitRate 0.8247422680412371,
profitFactor 4.969352500274291, turnoverPct 36.87554582523361; out-of-sample sharpe
1.6295783863197273, totalReturn 0.12328168933390238, maxDrawdown 0.09739194065421161,
trades 26. The runner-up comparisons also check out against the same file: AAPL-trend-fast10-slow20
(out-of-sample sharpe 1.7293808223507885 over 11 trades, in-sample sharpe 1.1740307986609224),
XMRUSD-mean_reversion-entry2-period30 (in-sample maxDrawdown 0.23584288710294107, turnoverPct
128.5249266464648), IWM-mean_reversion-entry1-5-period10 (in-sample sharpe 1.5225035739670068,
out-of-sample sharpe 0.8070268392877232), and GLD-momentum-lookback30-threshold0-02
(out-of-sample sharpe 1.4187380630784223). The menu (41 rules) and evaluation count (1148) are
the file's own, and the thesis's claim that exactly five records carry `passes: true` holds.

## 7. Account and risk state (context only)

NAV 940,758.48 IDR on 1,000,000 IDR capital; gross 285,082.99, leverage 0.3030, drawdown
5.92%, two open positions (AAPL long; GLD short from this rule's −1.00 target weight). Kill
switch off. Limits — maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2,
maxDrawdownPct 0.25 — are satisfied: the GLD short is ~15.2% of NAV, gross exposure ~30.3%,
and the account drawdown of 5.92% is inside the 25% cap. This is context only and is not one
of the five promotion criteria; the candidate's 0.1387 drawdown is measured on its own capital,
not on this book.

## 8. Verdict

**PASS.** All five promotion criteria are cleared by the candidates file's own numbers for
`GLD-momentum-lookback30-threshold0`, independently confirmed by the snapshot's strategy record.
Every figure quoted here is a value I read from `business-candidates.json` (or the matching
field in `business-snapshot.json`) for this id; none is taken from a document's assertion about
itself.

## 9. Limits of this validation

- This checks measured records, not the underlying backtest. I did not re-run the strategy and
  no metric was recomputed.
- The caveats the thesis raises stand: 1.4277693895006311 is a maximum over 1148 evaluations,
  and the held-out window sits inside the same 303-bar history. A re-measurement on a window
  past 2026-11-25 may land lower.
- Costs are not stated in the file; the 36.87554582523361 turnoverPct is frictionless by
  assumption, and the 20 bps one-way charge in the snapshot backtest is not verified here.
- A pass here does not authorise trading: the office measures the rule again at promotion and
  refuses anything that does not clear the criteria then. A pass is necessary but not sufficient.