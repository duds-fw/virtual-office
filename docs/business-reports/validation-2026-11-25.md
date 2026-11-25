# Independent validation — candidate strategies (2026-11-25)

**Scope.** Seven shortlist rules pass the office's five promotion criteria on the
2026-11-25 measurement. This run re-checks those five criteria for every passer
from the shortlist and independently cross-checks the strongest rule,
`IWM-mean_reversion-entry1-5-period10`, against the registry, its thesis and its
hand-off proposal. It does not promote anything and opens no risk.

**Sources.** `/home/stocks/state/business-candidates.json` (date 2026-11-25,
generatedAt 1795554170062), `/home/stocks/state/business-snapshot.json`
(generatedAt 1795564929949), `docs/business-reports/thesis-2026-11-25.md`,
`docs/business-reports/exchange/strategies/IWM-mean_reversion-entry1-5-period10.json`,
and the prior validation evidence recorded in the registry
(`validation-2026-11-19.md`, re-measured on 301 bars).

**Criteria.** `minSharpe >= 1`, `maxDrawdown <= 0.25`, `minTrades >= 30`,
`minOutOfSampleTrades >= 10`, `requireOutOfSampleSharpe >= 0.5`.

## All seven passers (shortlist metrics, 2026-11-25)

| Id | Sharpe | MaxDD | Trades | OOS Sharpe | OOS trades | Bars | Five checks |
|---|---:|---:|---:|---:|---:|---:|:---:|
| IWM-mean_reversion-entry1-5-period10 | 1.5276 | 0.0437 | 70 | 0.8070 | 22 | 301 | all true |
| GLD-momentum-lookback30-threshold0 | 1.3863 | 0.1387 | 96 | 1.0123 | 25 | 301 | all true |
| GLD-momentum-lookback30-threshold0-02 | 1.3479 | 0.1387 | 92 | 0.7415 | 23 | 301 | all true |
| CL-mean_reversion-entry1-period10 | 1.1994 | 0.0917 | 46 | 4.0228 | 11 | 114 | all true |
| XOM-trend-fast10-slow30 | 1.1572 | 0.2266 | 35 | 0.6979 | 16 | 301 | all true |
| AAPL-trend-fast10-slow20 | 1.0974 | 0.1237 | 40 | 1.4615 | 11 | 301 | all true |
| XMRUSD-mean_reversion-entry2-period30 | 1.0736 | 0.2358 | 81 | 1.4374 | 29 | 722 | all true |

Each rule clears every threshold; the recorded boolean flags agree with the
numbers above. This is a criteria check, not a claim that all seven are
identically reliable — the two GLD entries are near-duplicates and CL's OOS
Sharpe of 4.02 rests on 11 trades.

## Independent cross-check: IWM-mean_reversion-entry1-5-period10

| Criterion | Threshold | Shortlist | Registry | Result |
|---|---:|---:|---:|:---:|
| Sharpe | >= 1.0 | 1.527600233901832 | 1.527600233901832 | PASS |
| MaxDD | <= 0.25 | 0.04369570821762152 | 0.04369570821762152 | PASS |
| Trades | >= 30 | 70 | 70 | PASS |
| OOS trades | >= 10 | 22 | 22 | PASS |
| OOS Sharpe | >= 0.5 | 0.8070268392877233 | 0.8070268392877233 | PASS |

Two independently written records carry the same numbers digit for digit —
corroboration, not duplication. Basis: 301 daily bars, 2025-09-15 to 2026-11-23;
in-sample 210 bars / 44 trades / Sharpe 1.6887, out-of-sample 91 bars / 22 trades
/ Sharpe 0.8070. The rule in the shortlist (`mean_reversion`, `period 10`,
`entry 1.5`, ETF IWM), the registry entry and the proposal JSON agree; the
proposal points to `thesis-2026-11-25.md`, which argues the same rule. No
mismatch between argued, proposed and measured rule.

**Weakest evidence, stated plainly.** OOS Sharpe 0.8070 clears the 0.5 floor but
is less than half the in-sample 1.6887, so the held-out edge is much thinner than
the fit. Turnover is 114% of starting capital, so costs and slippage take a
material share of the 20.3% total return; the simulation's fill assumptions are
not independently evidenced here. The OOS record has 22 trades, double the
minimum, but one 14-month sample is one regime.

**Registry failures that survive this check.** Four strategy records carry
`validation.result: "pass"` alongside nested `validation.refused` and
`demotedAt` while top-level `demotions: []` and `refusalCount: 0` stay empty;
16 of 17 risk-opening orders lack promoted `backingStrategy` evidence; CL is
promoted although its feed fails integrity and the desk refused it. None of
these changes IWM's five measured criteria, but they make registry-level
promotion evidence unreliable and must not be read as endorsement of this rule.

## Verdict

**PASS on the measured criteria** for all seven passers, with the independent
cross-check completed for `IWM-mean_reversion-entry1-5-period10`. This verdict is
not a promotion: the rule is already promoted into simulated trading only, and
no order follows. It is invalidated by a re-measurement that pushes in-sample
Sharpe below 1, OOS Sharpe below 0.5, OOS trades below 10, drawdown above 25%,
or by any change to the inputs. The thin OOS edge and the registry bookkeeping
defects remain open risks, reported rather than hidden.

Read-only validation: no state changed, no strategy promoted, no order placed; simulated book only, live trading and real capital off.
