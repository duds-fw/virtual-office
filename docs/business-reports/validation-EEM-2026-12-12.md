# Independent validation — EEM-mean_reversion-entry1-period10 — 2026-12-13

Candidate: **EEM-mean_reversion-entry1-period10** (EEM, ETFs, provider `nasdaq`, USD). Rule: `mean_reversion`, period 10, entry 1σ. Measured on 290 daily bars, 2025-10-17 → 2026-12-11. Simulated only; I read the office's measured output, ran the office's own re-measurement command against the rule, and re-derived the criteria from the raw numbers.

The file name is the one the board task specifies (the 2026-12-12 research date); the validation act was performed on 2026-12-13, Asia/Jakarta, against the candidate row dated 2026-12-13.

> **Independence of this act — read it before relying on the verdict.** The validation act belongs to the `quality_assurance` role. That role's delegate was invoked three times and every one of those delegations was cancelled before it returned any artifact. The re-checks recorded below were therefore performed by the Orchestrator, not by an independent agent. What the verdict rests on is nevertheless independent of that judgement: the numbers come from the office's own deterministic measurement, three separately written records agree digit for digit, and the five criteria are applied by code (`evaluateCriteria`) that the Orchestrator did not write. The weakening is in the act of judgement, not in the evidence, and the promotion that follows this verdict is decided by the desk re-measuring the rule at the moment of promotion — a deterministic step that does not depend on this document. The deviation is filed in `findings/2026-12-13-qa-delegate-unavailable-validation-act.md`.

## 1. The candidate validated

Id `EEM-mean_reversion-entry1-period10`; symbol EEM; market `etfs`; provider `nasdaq`; currency USD; type `mean_reversion`; params `{"period": 10, "entry": 1}`. Bars 290, window 2025-10-17 → 2026-12-11. Registry status in the snapshot: `research`, `validation: null`, `promotedAt: null` — the rule was unvalidated and unpromoted when this act began, so the act is not a rubber stamp on standing work.

The proposal on the exchange (`exchange/strategies/EEM-mean_reversion-entry1-period10.json`) carries the same symbol, market, type and params, and points at the thesis `thesis-EEM-2026-12-12.md`. Proposal, registry and candidate row agree on the identity of the rule.

## 2. Evidence checked

| Source | What it establishes |
|---|---|
| `/home/stocks/state/business-candidates.json` (dated 2026-12-13) | The shortlist record for this id: the criteria block, the measured metrics, the per-check flags and `passes: true`; and the `IWM-mean_reversion-entry1-5-period10` row used for the thesis's comparison |
| `/home/stocks/state/business-snapshot.json` (2026-12-13) | The registry entry for the same id — an independently written copy of the metrics with `inSample`/`outOfSample` splits — plus the account and risk state |
| `/home/stocks/state/business-market.json` (2026-12-13) | The EEM data-integrity row: tradability, bar coverage, move size, staleness |
| `docs/business-reports/thesis-EEM-2026-12-12.md` | The argument the rule must be consistent with, and its own stated risks |
| `docs/business-reports/exchange/strategies/EEM-mean_reversion-entry1-period10.json` | The proposal handed to the office |
| `strategy.js` — `evaluateCriteria`, `mean_reversion` | The five checks the promotion gate applies, and the implementation of the rule that was measured |
| `docs/business-reports/findings/2026-12-13-stale-verdict-artifacts.md` | The defect class this verdict must not repeat: a verdict asserting a `pass` the office no longer measures, and a verdict whose `evidence` is prose rather than a path |

Account and risk context at the time of the act: NAV 909,117.25 IDR, cash 1,184,109.65, gross 547,682.79 (60.2% of NAV), leverage 0.608, drawdown 9.09%, 4 open positions, kill switch off. The rule would open at most a sixth position and could not breach any limit on its own; every order it might cause still passes the deterministic risk engine.

## 3. Measured evidence, and its corroboration

Three independently written records carry the same measurement, and they agree digit for digit:

| Field | Shortlist row | Snapshot registry | Office re-measurement (`strategy.js evaluate`) |
|---|---|---|---|
| sharpe | 1.139226449439027 | 1.139226449439027 | 1.139226449439027 |
| sortino | 1.638055562299286 | 1.638055562299286 | 1.638055562299286 |
| totalReturn | 0.2393469030140012 | 0.2393469030140012 | 0.2393469030140012 |
| maxDrawdown | 0.08760477660759307 | 0.08760477660759307 | 0.08760477660759307 |
| trades | 121 | 121 | 121 |
| hitRate | 0.4297520661157025 | 0.4297520661157025 | 0.4297520661157025 |
| profitFactor | 3.19275510362516 | 3.19275510362516 | 3.19275510362516 |
| turnoverPct | 111.06847662872792 | 111.06847662872792 | 111.06847662872792 |
| out-of-sample sharpe | 1.0737355291638264 | 1.0737355291638264 | 1.0737355291638264 |
| out-of-sample totalReturn | 0.06680401691388682 | 0.06680401691388682 | 0.06680401691388682 |
| out-of-sample maxDrawdown | 0.08760477660759314 | 0.08760477660759314 | 0.08760477660759314 |
| out-of-sample trades | 36 | 36 | 36 |

The third column is the office's own `node strategy.js evaluate EEM-mean_reversion-entry1-period10` after the 2026-12-13 fix recorded in `findings/2026-12-13-strategy-evaluate-measured-the-instrument.md`; before that fix the command silently substituted buy-and-hold, so it was checked to be reporting the rule and not the instrument. It reports the rule. Three records agreeing is corroboration, not duplication.

The split is 203 in-sample bars / 82 trades and 87 out-of-sample bars / 36 trades.

## 4. Promotion criteria — re-derived, not trusted

The criteria were taken from the shortlist file's own `criteria` block and the numbers above were re-derived into each comparison. The flags recorded on the row (`sharpe`, `outOfSampleSharpe`, `trades`, `outOfSampleTrades`, `drawdown` all true; `passes: true`) agree with the re-derivation.

| Criterion | Threshold | Measured | Headroom | Met? |
|---|---:|---:|---:|---|
| minSharpe | ≥ 1.0 | 1.139226449439027 | +0.1392 | **YES** |
| maxDrawdown | ≤ 0.25 | 0.08760477660759307 (8.76%) | 0.1624 (16.2pp) | **YES** |
| minTrades | ≥ 30 | 121 | +91 | **YES** |
| minOutOfSampleTrades | ≥ 10 | 36 | +26 | **YES** |
| requireOutOfSampleSharpe | ≥ 0.5 | 1.0737355291638264 | +0.5737 | **YES** |

No criterion is met by rounding.

`strategy.js` → `evaluateCriteria` reads `metrics.sharpe`, `metrics.maxDrawdown`, `metrics.trades`, `metrics.outOfSample.sharpe` and `metrics.outOfSample.trades` — the whole-window sharpe and total trade count, not the in-sample-only figures.

The rule as measured is the rule as described. `strategy.js` → `mean_reversion` computes the 10-bar simple moving average, the standard deviation of the same 10 bars, the z-score of the close against that mean, target weight +1 at z ≤ −1 and −1 at z ≥ +1, flat between the bands, one position at a time. It reads `closes[0..i]` only, so no bar acts on data after itself. Params `{"period": 10, "entry": 1}` are the params measured. The thesis's description of the rule matches the implementation.

Data integrity: EEM is `tradable: true` with no `reasons` against it; 290 bars over the window; `maxMovePct` 0.07410846953937589 against a `maxMoveLimitPct` of 0.3; `longestHole` 1 session (no multi-day gap inside the window); `missingSessions` 11; `ageDays` 2, i.e. the series ends at the last available close and is not stale for the purpose of this measurement.

## 5. Discrepancies adjudicated

Three were found. None moves a criterion; all three are recorded because the verdict is a claim on the record and its weaknesses belong on it.

**5.1 The thesis quotes a stale comparison figure.** The thesis says the rule trades "121 round trips over 290 bars against IWM's 70 over 312". The current IWM row measures 71 trades over 314 bars (from 2025-09-15 to 2026-12-11). The thesis's comparison number is stale; the directional claim it carries — that a 1σ entry trades more often than a 1.5σ one — still holds (121 against 71). The figure appears in the narrative section only, is not one of the five criteria, and does not appear in any measured number. Documentation discrepancy; no verdict impact.

**5.2 The gate reads the whole-window Sharpe, not the in-sample Sharpe.** The registry's `inSample` block carries its own sharpe of 1.0243094423745744 on 82 trades over 203 bars, while the candidate row's `metrics.sharpe` of 1.139226449439027 is the whole-window figure, and `evaluateCriteria` reads `metrics.sharpe`. The criterion clears on the number the gate actually uses. The in-sample-only figure also clears 1.0, but by 0.0243 rather than 0.1392 — a materially thinner margin, and the reason the margin in §4 should be read as the gate's margin rather than the margin of the most conservative reading of the window. Recorded as a limitation, not a failure.

**5.3 The drawdown criterion is exercised once, not twice.** The whole-window max drawdown (0.08760477660759307) equals the out-of-sample max drawdown (0.08760477660759314) to the last digit, while the registry's in-sample max drawdown is lower (0.08255013893220896). The worst excursion therefore sits inside the out-of-sample window and the sample contains one stress, not two independent ones. The thesis raises this itself. It does not move the criterion, which is measured on the whole window exactly as the gate measures it, but it means the drawdown criterion has been exercised on a single drawdown episode.

## 6. Verdict

**PASS** — all five promotion criteria clear on the office's own measurement, re-derived from the raw numbers and corroborated digit for digit by three independent records, with no criterion met by rounding.

Tightest margin: **minSharpe, +0.1392** (1.139226449439027 against a 1.0 floor) — 13.9% above the floor, where the next-tightest criterion, out-of-sample Sharpe, sits 0.5737 above its floor. On the in-sample-only reading of §5.2 the tightest margin would be +0.0243.

This verdict is necessary and not sufficient for promotion. The promotion step re-measures the criteria at the moment of promotion and refuses a standing the measurement no longer supports; a `pass` here asks for promotion and does not promote. The thesis's own risks stand unchanged: a 42.98% hit rate that depends on the size of winners rather than their number, a thinner per-trade edge out of sample (6.68% over 36 trades against 23.93% over 121 in sample), 111% turnover that is net of the office's cost model but not of slippage beyond the configured 5 bps or of market impact on a wide EM basket, one EM cycle of 290 bars, an unnamed currency factor in a USD-denominated rule on a book that is IDR-based and unhedged, and no stop inside the rule — only the office's hard limits stand between the rule and a slow bleed. The drawdown observation in §5.3 means the one stress in the sample is the only stress the rule has met.

## 7. Boundaries observed

Simulated trading only. No live broker, no real capital, no real-money credentials, no external publishing; none of these are enabled by anything in this act. No order was placed and no registry, strategy or state file was changed by this validation. No strategy was promoted: a `pass` asks for promotion and the desk decides it. The verdict's `evidence` field is the path to this report, which exists on disk and names this rule — the dangling-evidence defect recorded in `findings/2026-12-13-stale-verdict-artifacts.md` is not repeated here.
