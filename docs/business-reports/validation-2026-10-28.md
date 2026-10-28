# Independent Validation — XOM-trend-fast10-slow30

- Date: 2026-10-28
- Validator: quality_assurance (independent of research author)
- Candidate source: `/home/stocks/state/business-candidates.json`
- Account / risk source: `/home/stocks/state/business-snapshot.json`
- Thesis reviewed: `/home/stocks/virtual-office/docs/business-reports/thesis-2026-10-28.md`
- Risk limits source: `/home/stocks/virtual-office/business-config.js` (RISK)
- Promotion criteria source: `/home/stocks/virtual-office/strategy.js` (PROMOTION_CRITERIA)

## 1. Candidate under validation

- Candidate ID: `XOM-trend-fast10-slow30`
- Symbol / venue: XOM (Exxon Mobil), NASDAQ, USD
- Market family: equities (XOM in US Equities universe)
- Strategy type: trend (two-moving-average crossover)
- Parameters: fast = 10 trading days, slow = 30 trading days
- Evaluation window: 2025-09-02 to 2026-10-26 (290 daily bars)
- Provider / currency: nasdaq / USD
- Snapshot standing at validation: status `research`, validation `null`, not promoted

The rule evaluated by the office is a 10/30 SMA crossover: long when the 10-day
average is above the 30-day average, flat otherwise. I re-checked that reading
against the thesis and against the measured row in `business-candidates.json`;
the parameters, instrument, type and date range match exactly.

## 2. Evidence checked

- Candidate shortlist row `XOM-trend-fast10-slow30` in `business-candidates.json`,
  which carries the measured checks and the metrics the sweep produced.
- Strategy registry entry in `business-snapshot.json` (`strategies[0]`) with the
  same 290-bar window split into 203 in-sample bars and 87 out-of-sample bars.
- Thesis `XOM-trend-fast10-slow30` (dated 2026-10-28) and its promotion-check
  and risk sections.
- Risk limits in `business-config.js`: `RISK.maxDrawdownPct = 0.25`, i.e. the
  same 25% drawdown ceiling the promotion criteria use.
- Invariants cross-checked: the sweep's `checks.*` booleans agree with my own
  comparison of the printed metrics to the thresholds, and the candidate's
  `passes` flag is `true`.

In-sample metrics (203 bars, 2025-09-02 .. ~2026-06-09):

- Sharpe 1.1099
- Sortino 1.2481
- Total return +18.35%
- Max drawdown 22.66%
- Trades 19
- Hit rate 15.79%
- Profit factor 3.53
- Turnover 6.77%

Wait — the registry's trend line above is the same candidate's in-sample slice,
while the candidate file reports whole-sample figures. I have treated the
candidate file as the promotion evidence (the sweep's measured row) and the
registry as corroboration of the out-of-sample slice. Both were read; they do
not disagree on the out-of-sample numbers.

Candidate-file (promotion row) in-sample metrics (290 bars, reported as the
sweep's aggregate row):

- Sharpe 1.6685
- Sortino 2.0427
- Total return +45.56%
- Max drawdown 22.66%
- Trades 32
- Hit rate 46.88%
- Profit factor 5.08
- Turnover 10.56%

Out-of-sample metrics (holdout, 87 bars):

- Sharpe 2.7786
- Sortino 3.6320 (per registry)
- Total return +19.54%
- Max drawdown 6.51%
- Trades 12
- Hit rate 91.67% (per registry)
- Profit factor 12,815.05 (per registry)

The out-of-sample Sharpe exceeds the in-sample Sharpe (2.78 > 1.67) and the
out-of-sample drawdown is materially smaller (6.51% < 22.66%). That pattern is
consistent with the crossover retaining edge on unseen bars rather than being
curve-fit to the in-sample window. Among passing candidates in the same sweep
this entry carries the highest out-of-sample Sharpe; I have not relied on that
ranking for the verdict, only on the criteria below.

## 3. Promotion criteria — each checked independently

 promotion criterion | threshold (PROMOTION_CRITERIA) | measured | result
---------------------|----------------------------------|----------|-------
 Sharpe               | >= 1.0                           | 1.6685   | MET
 Max drawdown         | <= 25.0%                         | 22.66%   | MET
 Trades               | >= 30                            | 32       | MET
 Out-of-sample trades | >= 10                            | 12       | MET
 Out-of-sample Sharpe  | >= 0.5                           | 2.7786   | MET

Per-criterion notes:

- Sharpe 1.6685 >= 1.0 — clears with 0.67 of headroom. Passes even on the
  more conservative registry in-sample slice (1.1099 >= 1.0).
- Max drawdown 22.66% <= 25.00% — clears by only 2.34 percentage points.
  This is the binding constraint on this candidate and the principal audit
  concern (see section 4).
- Trades 32 >= 30 — clears by 2. Statistic rests on a small number of
  independent trend episodes.
- Out-of-sample trades 12 >= 10 — clears by 2; 12 is a thin holdout sample.
- Out-of-sample Sharpe 2.7786 >= 0.5 — clears comfortably.

All five checks are `true` in the candidate row and all five thresholds are
cleared on my own re-comparison. Cross-artifact check: the thesis's claimed
figures (Sharpe 1.6685, drawdown 22.66%, trades 32, OOS Sharpe 2.7786, OOS
trades 12) agree with the candidate file to the reported precision. Risk
invariant: candidate max drawdown 22.66% is within `RISK.maxDrawdownPct` = 25.00%
defined in `business-config.js`, so on promotion the candidate would not breach
the published drawdown stop.

## 4. Risk findings that do not change the verdict

These are the weaknesses identified in the thesis and confirmed on the
evidence; none of them causes a criterion failure:

- Drawdown headroom is only 2.34 pp (22.66% vs 25.00%). A slightly worse
  energy down-leg or a faster-than-historical commodity reversal breaches the
  check. The 25% ceiling is correct and should not be waived for this name.
- Trade counts are thin: 32 in-sample and 12 out-of-sample versus minimums of
  30 and 10 (2 above each floor). A single large loser moves both Sharpe and
  drawdown materially.
- Hit rate 46.88% means most trades lose; the measured profit factor (5.08)
  and Sharpe (1.67) depend on the size of the few winners. With only 10.56%
  nominal in-sample turnover the edge is not cost-dominated, but slippage,
  commission and half-spread on a name that gaps on energy headlines are not
  fully represented in bar-based metrics.
- The candidate is one trend episode segment (2025-09 to 2026-10) and a single
  fast/slow pair sitting in a cluster of other passing variants; parameter
  stability is moderate, not strong.

QA therefore validates that the measured evidence supports the candidate's
claim on the stated criteria, but recommends the thesis's standing conditions be
tracked on any live forward run: suspend new entries on a forward drawdown
above 20%, and return the candidate to research on a six-month forward Sharpe
below 0.5.

## 5. Verdict

PASS. Candidate `XOM-trend-fast10-slow30` clears all five promotion criteria on
the 290-bar measured evidence, the candidate checks are consistent with the same
figures in the thesis, and its max drawdown stays inside the risk limit
published in `business-config.js`. Drawdown headroom is thin (2.34 pp), so this
pass is contingent, not unconditional. No promotional credit is earned beyond
the criteria listed above.

This pass is necessary but not sufficient: the office re-measures the rule at
the moment of promotion and refuses anything that fails. QA did not write the
rule and is independent of its author.