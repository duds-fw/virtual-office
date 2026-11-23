# Validation — CL-mean_reversion-entry1-period10

- **Candidate id:** `CL-mean_reversion-entry1-period10`
- **Validator:** quality_assurance (independent; rule not authored by the validator)
- **Date:** 2026-11-23
- **Verdict:** **PASS** — all five promotion criteria clear on the current measurement.

## Evidence checked

| Source | What it establishes |
|---|---|
| `/home/stocks/state/business-candidates.json` (dated 2026-11-23) | Shortlist record: criteria block, metrics, per-check flags, `passes: true` |
| `/home/stocks/state/business-snapshot.json` (2026-11-23) | Registry entry for the same id: independent copy of the metrics, IS/OOS split, prior `validation` record (fail, 2026-11-19), account/risk state |
| `/home/stocks/virtual-office/docs/business-reports/thesis-2026-11-16.md` | The argument the rule must be consistent with |
| `/home/stocks/virtual-office/docs/business-reports/exchange/strategies/CL-mean_reversion-entry1-period10.json` | Proposal: CL, futures, `mean_reversion`, `period 10`, `entry 1`, thesis path |

Measurement basis: 113 daily bars, 2026-06-12 → 2026-11-20, provider `alphavantage`, USD.
Split per the registry entry: in-sample 79 bars / 29 trades, out-of-sample 34 bars / 11 trades.

The shortlist metrics and the registry metrics agree digit for digit
(sharpe 1.2047304655360822, drawdown 0.09174519278688725, 46 trades,
OOS sharpe 4.085536595041231, 11 OOS trades). Two independently written
records carrying the same numbers is corroboration, not duplication.

## Criteria (from `business-candidates.json` → `criteria`)

| Criterion | Threshold | Measured | Result |
|---|---|---|---|
| minSharpe (in-sample) | ≥ 1.0 | 1.2047 (registry IS: 1.8662 on 79 bars) | **PASS** (+0.2047) |
| maxDrawdown | ≤ 0.25 | 0.09175 (9.2%) | **PASS** (0.158 headroom) |
| minTrades | ≥ 30 | 46 | **PASS** (+16) |
| minOutOfSampleTrades | ≥ 10 | 11 | **PASS** (+1) |
| requireOutOfSampleSharpe | ≥ 0.5 | 4.0855 | **PASS** |

Recorded flags in the shortlist agree: `sharpe`, `outOfSampleSharpe`, `trades`,
`outOfSampleTrades`, `drawdown` all true, `passes: true`. Re-derived from the
raw numbers above rather than trusted.

## Prior verdict — superseded, not assumed

The 2026-11-19 verdict (`validation-2026-11-19.md`, recorded in the registry)
failed this id on **in-sample Sharpe 0.9922**, a 0.008 miss, on 45 trades and an
OOS Sharpe of 2.8207 over 11 trades. That was a different measurement window.
The current measurement (113 bars to 2026-11-20) records in-sample Sharpe 1.2047
with 46 trades and OOS 4.0855 over 11 trades. The old failure does not carry
forward: the input it rested on no longer exists. This verdict is derived only
from the 2026-11-23 numbers.

## Thesis assessment

**Consistent with the proposal.** The thesis argues CL is mean-reverting at daily
horizon because physical shocks (inventory prints, outages, shipping delays) are
arbitraged back by production and refinery re-balancing, and that a short
10-period window with a 1-unit entry threshold harvests that bounce while staying
selective. The proposal is exactly that rule — CL, `mean_reversion`,
`period: 10`, `entry: 1`. No mismatch between argued rule and submitted rule.

**Thesis figures are stale but its claims still hold.** The thesis quotes 108
bars to 2026-11-13, in-sample Sharpe 1.0526, 43 trades, OOS 10 trades /
Sharpe 1.1919. The current measurement is 113 bars to 2026-11-20, 46 trades,
OOS 11 trades / 4.0855. Same direction, same conclusion: every check passes.
The thesis' own caveats survive unchanged and are the honest part of it.

**The thesis' stated failure mode is real and unrefuted.** Mean reversion buys
into weakness; a sustained CL trend week makes every dip keep dipping, so losses
cluster into one adverse run rather than distributing. Nothing in the current
measurement tests that scenario — a 113-bar, ~5-month window is one regime, one
season, one geopolitical backdrop. The 0.0917 drawdown is that window's drawdown,
not a bound.

**Weakest evidence, stated plainly.** The OOS Sharpe of 4.0855 rests on 11
trades, one above the minimum. Its profit factor is 129.7, which means the OOS
result is dominated by one or two large winners rather than a broad edge. That
clears the 0.5 floor comfortably but carries little statistical weight — a
single episode can produce it. Turnover is 52.2%, so costs and slippage take a
visible share of the 7.4% total return.

None of these are criterion failures. They are the reasons a pass here is
necessary and not sufficient.

## Verdict

**PASS.** All five promotion criteria are met on the 2026-11-23 measurement,
the measured rule matches the proposed rule and the thesis argument, and the
thesis' recorded figures are stale but not contradicted.

Conditions attached to the pass:

1. The office re-measures at promotion; this verdict is not a substitute for
   that measurement and cannot survive a changed input.
2. The 11-trade out-of-sample record is one trade above the floor and is the
   single weakest number in the file. Any re-measurement that drops it to 10
   trades or below, or that pushes in-sample Sharpe back under 1.0, invalidates
   this verdict — the 2026-11-19 failure shows how thin that margin is.
3. This pass does not endorse the thesis' risk section as addressed; a CL trend
   regime remains the untested failure mode.
