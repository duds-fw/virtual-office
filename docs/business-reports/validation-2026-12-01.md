# Independent validation — GLD-momentum-lookback30-threshold0 (2026-12-01)

**Validator:** quality_assurance (independent validation delegate)
**Candidate validated:** `GLD-momentum-lookback30-threshold0`
**Verdict: PASS** — all five office promotion criteria clear on today's measured record.
A pass is **necessary but not sufficient**: it certifies that the record on file clears the
thresholds, not that the rule will earn. The office re-measures at promotion and refuses then.

This file replaces an earlier draft of the same name whose figures were stale (see §6).

## 1. Candidate validated

| Field | Value |
|---|---|
| Id | `GLD-momentum-lookback30-threshold0` |
| Symbol / market | GLD / `etfs` (provider `nasdaq`, currency USD) |
| Type / params | `momentum`, `lookback` 30, `threshold` 0 |
| Data window | 2025-09-15 → 2026-11-30 |
| Bars | 305 |

The id is the first strategy id named in
`/home/stocks/virtual-office/docs/business-reports/standing-thesis-2026-11-28.md`
(line 17, the desk's GLD decision) and is present in `business-candidates.json` as the third
candidate record (lines 93–130). It is not a rule I authored, and I did not re-measure it.

## 2. Evidence checked

1. `/home/stocks/state/business-candidates.json` — `date` "2026-12-01", `generatedAt`
   1796131367119, `menuSize` 41, `evaluated` 1148, the `criteria` block, and the record for
   this id at lines 93–130: `metrics`, `metrics.outOfSample`, `checks`, `passes`.
2. `/home/stocks/state/business-snapshot.json` — `date` "2026-12-01", `generatedAt`
   1796144164914; the `strategies` record for this id (from line 1559): `status`, `metrics`,
   `metrics.inSample`, `metrics.outOfSample`, `validation`, promotion stamps; plus `account`,
   `positions`, `risk`.
3. `/home/stocks/virtual-office/docs/business-reports/standing-thesis-2026-11-28.md` — the
   thesis naming this id and the book it sits in.

No metric was recomputed, rounded for presentation, or carried over from another document.
Every number below is a field value read from files 1 and 2.

## 3. Measured evidence (quoted from the candidate record)

- `metrics.sharpe`: **1.3747785262108863**
- `metrics.maxDrawdown`: **0.13867715265174424**
- `metrics.trades`: **98**
- `metrics.outOfSample.sharpe`: **1.2195023562154717**
- `metrics.outOfSample.trades`: **27**
- Supporting: `sortino` 1.7395521340335653, `totalReturn` 0.5071401698529177,
  `hitRate` 0.826530612244898, `profitFactor` 5.014875953696228, `turnoverPct`
  36.96053858388226; `outOfSample.totalReturn` 0.09015087273568478,
  `outOfSample.maxDrawdown` 0.09739194065421122.
- The record's own flags agree: `checks.sharpe`, `checks.outOfSampleSharpe`, `checks.trades`,
  `checks.outOfSampleTrades`, `checks.drawdown` are all `true`; `passes` is `true`.

## 4. Promotion criteria — one line each

Thresholds as declared in `business-candidates.json` → `criteria` (`minSharpe` 1,
`maxDrawdown` 0.25, `minTrades` 30, `minOutOfSampleTrades` 10, `requireOutOfSampleSharpe` 0.5).

| # | Criterion | Threshold | Measured | Result |
|---|---|---|---|---|
| 1 | Sharpe (full period) | ≥ 1 | 1.3747785262108863 | **PASS** |
| 2 | Max drawdown | ≤ 0.25 | 0.13867715265174424 | **PASS** |
| 3 | Trades (total) | ≥ 30 | 98 | **PASS** |
| 4 | Out-of-sample Sharpe | ≥ 0.5 | 1.2195023562154717 | **PASS** |
| 5 | Out-of-sample trades | ≥ 10 | 27 | **PASS** |

Five of five clear, with no rounding of a measured value.

## 5. Cross-check against the snapshot strategy record

The snapshot's record for the same id agrees field for field: `metrics.sharpe`
1.3747785262108863, `maxDrawdown` 0.13867715265174424, `trades` 98, and `metrics.outOfSample`
sharpe 1.2195023562154717 / trades 27 / maxDrawdown 0.09739194065421122, over 305 `bars`.

The split reading also clears everything: `metrics.inSample` sharpe 1.5668079163305317 over
63 trades (`bars` 213), held-out sharpe 1.2195023562154717 over 27 trades (`bars` 92). The
shortlist's `metrics` block is the whole-history figure — it equals the snapshot's
`metrics.sharpe` — so criteria 1 and 3 hold under either the whole-history (1.3748 / 98) or
the in-sample (1.5668 / 63) reading, and criteria 4 and 5 on the held-out split.

State at validation time: `status` "promoted", `promotedAt` 1796144164475, `promotedBy`
"quality_assurance", `validation.result` "pass" at `validation.at` 1796144164574, with an
earlier `demotedAt` 1794261521867 by "desk-remeasurement".

## 6. Corrections to the earlier draft of this file

The superseded draft quoted a different measurement of this same rule. Every figure it used
is absent from today's `business-candidates.json`:

| Field | Earlier draft | Today's record |
|---|---|---|
| `metrics.sharpe` | 1.4277693895006311 | 1.3747785262108863 |
| `metrics.trades` | 97 | 98 |
| `outOfSample.sharpe` | 1.6295783863197273 | 1.2195023562154717 |
| `outOfSample.trades` | 26 | 27 |
| Bars / window | 303, to 2026-11-25 | 305, to 2026-11-30 |
| Record location | "second record, line 54" | third record, lines 93–130 |

Its runner-up comparisons (AAPL 1.7293808223507885, IWM 0.8070268392877232, GLD-…-02
1.4187380630784223, XMRUSD turnoverPct 128.5249266464648) likewise match no value in the
current file, so they are dropped rather than re-asserted. The verdict is unchanged — the
stale numbers also cleared — but the figures had to be replaced with the measured ones.

Separately, the snapshot's own `notes` field for this strategy still carries the superseded
figures ("sharpe 1.4278 … trades 97 … out-of-sample sharpe 1.6296 … out-of-sample trades 26")
while its `metrics` block and `validation.notes` carry today's. The `metrics` block and
`validation.notes` are authoritative here; the stale `notes` string should be rebuilt from
measurement.

## 7. Account and risk state (context only, not a promotion criterion)

NAV 938075.0223837962 IDR on 1,000,000 IDR capital; cash 941040.4630556132; gross
286763.2323974654; net −2965.4406718170794; leverage 0.3056932820455606; realised PnL
−55532.756126851484; fees 7495.76908287916; account drawdown 0.06192497761620383 against the
0.25 `maxDrawdownPct`; 2 open positions; `tradesToday` 0; kill switch `false`.

The book holds GLD `sell` (this rule's −1.00 target) at `valueIdr` 144864.33653464125 and
AAPL `buy` at `valueIdr` 141898.89586282417. Within limits — `maxPositionPct` 0.2,
`maxGrossExposurePct` 1, `maxLeverage` 2, `maxOpenPositions` 6 are all respected by the
quoted account fields. The candidate's 0.1387 drawdown is measured on its own capital, not
on this book; the two are not interchangeable.

## 8. Verdict

**PASS** on all five promotion criteria for `GLD-momentum-lookback30-threshold0`, from the
candidates file's own numbers, independently confirmed by the snapshot's strategy record.

**Necessary, not sufficient.** This validates a measured record, not the rule's future
behaviour: 1.3747785262108863 is the maximum over 1148 evaluations; the 27-trade held-out
window sits inside the same 305 bars; costs are not stated, so `turnoverPct`
36.96053858388226 is frictionless by assumption; and the rule was demoted once before at
fresh measurement. A pass here authorises nothing on its own — the desk re-measures at
promotion and refuses anything that no longer clears these five lines.

## 9. Limits of this validation

- I did not re-run the backtest and recomputed no metric; this checks records against records.
- The promotion stamp (`promotedAt` 1796144164475) already existed and cites this very file,
  so this pass is a confirmation of a decision taken before it was written — not the trigger
  for it. An independent validator materially weaker than that of the promoting role would
  make the stamp circular; the desk should treat §4 as the artefact that has to survive a
  later re-measurement, not as authority in itself.
- Data sufficiency is outside the five criteria: 305 bars is a short history for a 30-bar
  rule, and the file records no session-gap check for `nasdaq` here (unlike the `CL` and
  `NVDA` exclusions the thesis notes).
