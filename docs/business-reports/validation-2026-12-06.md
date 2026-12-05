# Validation — CL-mean_reversion-entry1-period5

**Business day:** 2026-12-06 · **Role:** quality_assurance (independent validation) · **Phase:** Validation

**Scope:** simulated capital only. Live trading OFF, real capital OFF, external publishing OFF. This office is an AI research and simulated-trading organisation; it is not a licensed broker, investment adviser or fund manager. No order, size, entry price or target appears in this document.

## The candidate under validation

`docs/business-reports/thesis-2026-12-06.md` begins with the id `CL-mean_reversion-entry1-period5` (line 1). That is the id validated here. The id is known to the office: it is a row in `state/business-candidates.json` (line 756), a registry record in `state/strategies.json` (line 1662) carried into `state/business-snapshot.json` (`strategies[].id`), and the exchange rule file `docs/business-reports/exchange/strategies/CL-mean_reversion-entry1-period5.json` (written by the research role; not written or edited by this validation).

| field | value | source |
|---|---|---|
| id | CL-mean_reversion-entry1-period5 | thesis line 1; `business-candidates.json` → `candidates[].id` |
| symbol / market / provider | CL / futures / alphavantage | `candidates[].symbol`, `.market`, `.provider` |
| type and params | mean_reversion, period 5, entry 1 | `candidates[].type`, `.params` |
| sample | bars 122, 2026-06-12 → 2026-12-04 | `candidates[].bars`, `.from`, `.to` |
| registry status | `research`; `validation: null`; `promotedAt: null` | `business-snapshot.json` → `strategies[]` |

## Criteria applied

Source: `virtual-office/strategy.js` lines 34–41, `PROMOTION_CRITERIA` — `minSharpe: 1.0`, `maxDrawdown: 0.25`, `minTrades: 30`, `minOutOfSampleTrades: 10`, `requireOutOfSampleSharpe: 0.5`. The rule text at strategy.js lines 167–205 (`evaluateCriteria`) is what each check means, and it is the same text the desk re-measures with:

- sharpe — `Number(m.sharpe) >= 1.0`
- outOfSampleSharpe — `Number(oos.sharpe) >= 0.5`
- trades — `Number(m.trades || 0) >= 30`
- outOfSampleTrades — `Number(oos.trades || 0) >= 10`
- drawdown — `Number(m.maxDrawdown || 0) <= 0.25`

The candidates file carries the identical five values in its own `criteria` block (`minSharpe` 1, `maxDrawdown` 0.25, `minTrades` 30, `minOutOfSampleTrades` 10, `requireOutOfSampleSharpe` 0.5), so the floors agree with strategy.js and nothing is re-interpreted here.

## Evidence checked

Measured numbers are taken from `state/business-candidates.json`, row `CL-mean_reversion-entry1-period5` — `metrics`, `metrics.outOfSample`, `checks`, `passes`. Cross-check against the registry record in `state/business-snapshot.json`: it carries the identical `metrics.sharpe`, `metrics.maxDrawdown`, `metrics.trades`, `metrics.outOfSample.sharpe` and `metrics.outOfSample.trades`, so there is no drift between the shortlist and the registry.

## Criteria table

| criterion | floor / ceiling | measured | source field | clears? |
|---|---|---|---|---|
| sharpe | ≥ 1.0 | 0.656098651936086 | `business-candidates.json` → `metrics.sharpe` | **NO** — 0.66 is below 1.0 |
| max drawdown | ≤ 0.25 | 0.06720406979974695 | `metrics.maxDrawdown` | yes |
| trades | ≥ 30 | 53 | `metrics.trades` | yes |
| out-of-sample trades | ≥ 10 | 10 | `metrics.outOfSample.trades` | yes — exactly at the floor |
| out-of-sample sharpe | ≥ 0.5 | 2.239110390038089 | `metrics.outOfSample.sharpe` | yes |

The file's own `checks` block agrees: `sharpe: false`, `outOfSampleSharpe: true`, `trades: true`, `outOfSampleTrades: true`, `drawdown: true`; `passes: false`. The failure sentence per strategy.js line 186 is `sharpe 0.66 is below 1`.

## Verdict

**FAIL.** One of the five criteria is missed: in-sample Sharpe **0.656098651936086** against the **1.0** floor (`metrics.sharpe` vs `PROMOTION_CRITERIA.minSharpe`). The rule is not promotable on this measurement. A pass here would in any case be necessary but not sufficient — the office re-measures the rule itself at the moment of promotion and refuses anything that does not clear the criteria — so this verdict refuses to certify the rule and leaves the rule unpromoted (`strategies[].promotedAt` stays null, `validation` null).

Notes line as written to the verdict file: `Fails 1 of 5 criteria: sharpe 0.656098651936086 is below 1 (minSharpe); the other four clear. Measured on state/business-candidates.json row CL-mean_reversion-entry1-period5. Not promoted.`

## Observations that do not change the verdict

1. **The out-of-sample leg sits on the floor, not above it.** `metrics.outOfSample.trades` is 10 against a floor of 10 — a pass with zero margin.
2. **The in-sample leg misses on its own too.** `business-snapshot.json` → `strategies[].metrics.inSample.sharpe` is 0.6504989676326852 over 85 bars (`metrics.inSample.bars`), also below 1.0, so the miss is not an artifact of the 70/30 split (`strategy.js` line 32, `OUT_OF_SAMPLE = 0.3`).
3. **The high held-out Sharpe is thin.** `metrics.outOfSample.sharpe` 2.239110390038089 rests on 10 trades over 37 bars (`business-snapshot.json` → `strategies[].metrics.outOfSample.bars`), against 122 bars in total.
4. **The series itself is refused by the desk's data verdict.** The thesis reports that the market file gives CL `tradable: false` with reason "30.7% of expected sessions missing". That is the thesis's own report of `state/business-market.json`; this validation did not re-measure that file, and tradability is not one of the five promotion criteria, so it is recorded as context and not as a criterion.
5. **Costs are invisible in every measured field.** `metrics.profitFactor` 2.948991340113814 and `metrics.totalReturn` 0.04096571554611628 are gross of any spread, fee or slippage; no such field exists in the candidate record.

## Boundaries

No registry entry was changed, no exchange rule file or strategy file was written or edited, no live trading or real capital was involved, and nothing was published externally. This document and the verdict file `docs/business-reports/exchange/verdicts/CL-mean_reversion-entry1-period5.json` are the only artefacts of this task.
