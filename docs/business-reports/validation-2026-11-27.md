# Independent validation — GLD-momentum-lookback30-threshold0 (2026-11-27)

**Validator:** quality_assurance (independent validation delegate)
**Candidate validated:** `GLD-momentum-lookback30-threshold0` — the id on the first line of `docs/business-reports/thesis-2026-11-27.md`.
**Verdict: PASS.** All five office promotion criteria are cleared by the office's own measured numbers for this id. A pass is necessary but not sufficient: the office re-measures the rule at the moment of promotion and refuses anything that does not clear the criteria again.

## Evidence checked

1. `/home/stocks/state/business-candidates.json` — the measured shortlist, dated 2026-11-27 (`generatedAt` 1795731774702), `evaluated` 1148, `menuSize` 41, and the criteria block: `minSharpe` 1, `maxDrawdown` 0.25, `minTrades` 30, `minOutOfSampleTrades` 10, `requireOutOfSampleSharpe` 0.5. The record for this id is the second entry in `candidates`; fields read: `metrics.sharpe`, `metrics.maxDrawdown`, `metrics.trades`, `metrics.outOfSample.sharpe`, `metrics.outOfSample.trades`, `metrics.outOfSample.maxDrawdown`, `checks`, `passes`.
2. `/home/stocks/state/business-snapshot.json` — the strategy record for this id in `strategies` (status, `metrics`, `metrics.inSample`, `metrics.outOfSample`, `validation`, promotion/demotion stamps) and the account/risk state (`account`, `risk.limits`).
3. `/home/stocks/virtual-office/docs/business-reports/thesis-2026-11-27.md` — the claims under test.

No metric was recomputed. Every number below is quoted from those files.

## Criteria, measured on the candidates file

| Criterion | Threshold | Measured | Cleared |
|---|---|---|---|
| minSharpe | ≥ 1 | 1.4277693895006311 | yes |
| maxDrawdown | ≤ 0.25 | 0.13867715265174424 | yes |
| minTrades | ≥ 30 | 97 | yes |
| requireOutOfSampleSharpe | ≥ 0.5 | 1.6295783863197273 | yes |
| minOutOfSampleTrades | ≥ 10 | 26 | yes |

The file's own `checks` for this id agree — sharpe true, outOfSampleSharpe true, trades true, outOfSampleTrades true, drawdown true — and `passes` is true.

## Cross-check against the snapshot's strategy record

The snapshot's record for the same id carries `metrics.sharpe` 1.4277693895006311, `metrics.maxDrawdown` 0.13867715265174424, `metrics.trades` 97, and `metrics.outOfSample` sharpe 1.6295783863197273 / trades 26 / maxDrawdown 0.09739194065421161 — identical to the candidates file, digit for digit. Its `metrics.inSample` split gives sharpe 1.6602889910654015 over 62 trades and drawdown 0.13867715265174424. The criterion therefore holds under either reading: the shortlist headline (1.4278 / 97 trades) and the explicit in-sample split (1.6603 / 62 trades) both clear 1 and 30, and the held-out split clears 0.5 and 10.

One precision point. The shortlist's `metrics` block is the whole-history figure — the snapshot's `metrics.sharpe` equals it — so the thesis's phrase "in sample" for 1.4277693895006311 and 97 trades is the full-history number, not the 212-bar in-sample split. The thesis's out-of-sample numbers (1.6295783863197273, 0.12328168933390238, 0.09739194065421161, 26 trades) do match the snapshot's `metrics.outOfSample` exactly. The verdict does not turn on the distinction: both readings clear all five criteria.

Strategy state: `status` "promoted", `promotedAt` 1795154863611 by "out-of-sample-validation", `validation.result` "pass" (at 1795737729971), and an earlier `demotedAt` 1794261521867 by "desk-remeasurement". The strategy was demoted once and re-promoted after a fresh measurement; today's record supersedes that one.

## Thesis claims checked against the candidates file

Every quantitative claim in the thesis for this id was located in the candidates file and matched: sharpe 1.4277693895006311, sortino 1.802602038726259, totalReturn 0.5297042408162629, maxDrawdown 0.13867715265174424, trades 97, hitRate 0.8247422680412371, profitFactor 4.969352500274291, turnoverPct 36.87554582523361; out-of-sample sharpe 1.6295783863197273, totalReturn 0.12328168933390238, maxDrawdown 0.09739194065421161, trades 26.

The runner-up comparisons check out against the same file: AAPL-trend-fast10-slow20 (out-of-sample sharpe 1.7293808223507885 over 11 trades, in-sample sharpe 1.1740307986609224, maxDrawdown 0.1236806841735733 / 0.04875182711874144, profitFactor 11.253958865770656), XMRUSD-mean_reversion-entry2-period30 (in-sample maxDrawdown 0.23584288710294107, turnoverPct 128.5249266464648), IWM-mean_reversion-entry1-5-period10 (in-sample sharpe 1.5225035739670068, out-of-sample sharpe 0.8070268392877232), GLD-momentum-lookback30-threshold0-02 (out-of-sample sharpe 1.4187380630784223). The menu and evaluation counts (41 rules, 1148 evaluations) are the file's own. The thesis names five candidates with `passes: true`; the file contains exactly five.

## Account and risk state

NAV 933,129.87 IDR on 1,000,000 IDR capital; gross 284,509.04, leverage 0.3049, drawdown 6.69%, two open positions (AAPL long; GLD short from this rule's −1.00 target weight). Kill switch off. The limits — maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2, maxDrawdownPct 0.25 — are satisfied: the GLD short is ~15.3% of NAV and gross exposure ~30.5%, and the account drawdown of 6.69% is inside the 25% cap. This is context only; it is not one of the five promotion criteria.

## Verdict

**PASS.** All five criteria cleared by the candidates file's own numbers for `GLD-momentum-lookback30-threshold0`, independently confirmed by the snapshot's strategy record. Every figure quoted here is a value I read from `business-candidates.json` for this id; none is taken from a document's assertion about itself.

## Limits of this validation

- This checks measured records, not the underlying backtest. I did not re-run the strategy and no metric was recomputed.
- The caveats the thesis raises stand: 1.4277693895006311 is a maximum over 1148 evaluations, and the held-out window sits inside the same 303-bar history. A re-measurement on a window past 2026-11-25 may land lower.
- Costs are not stated in the file; the 36.87554582523361 turnoverPct is frictionless by assumption.
- `XLE-trend-fast10-slow20` is absent from this shortlist, so none of its figures could be verified here and none was relied on.
- A pass here does not authorise trading: the office measures the rule again at promotion and refuses anything that does not clear the criteria then.
