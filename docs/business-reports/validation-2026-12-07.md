# Validation — IWM-mean_reversion-entry1-5-period10

**Business day:** 2026-12-07 · **Role:** quality_assurance (independent validation) · **Phase:** Validation

**Scope:** simulated capital only. Live trading OFF, real capital OFF, external publishing OFF. This office is an AI research and simulated-trading organisation; it is not a licensed broker, investment adviser or fund manager. No order, size, entry price or target appears in this document.

## The candidate under validation

`docs/business-reports/standing-thesis-2026-12-07-1108.md` opens with the id `IWM-mean_reversion-entry1-5-period10` (line 1); that is the id validated here. It is also the first line of `docs/business-reports/thesis-2026-12-07.md`. The id is a row in `state/business-candidates.json`, a registry record in `state/business-snapshot.json` (`strategies[].id` = `IWM-mean_reversion-entry1-5-period10`), and the exchange rule file `docs/business-reports/exchange/strategies/IWM-mean_reversion-entry1-5-period10.json` (written by the research role; not written or edited by this validation).

| field | value | source |
|---|---|---|
| id | IWM-mean_reversion-entry1-5-period10 | standing thesis line 1; `business-candidates.json` → `candidates[].id` |
| symbol / market / provider | IWM / etfs / nasdaq | `candidates[].symbol`, `.market`, `.provider` |
| currency | USD | `candidates[].currency` |
| type and params | mean_reversion, period 10, entry 1.5 | `candidates[].type`, `.params` |
| sample | bars 309, 2025-09-15 → 2026-12-04 | `candidates[].bars`, `.from`, `.to` |
| registry status | `promoted`; promotedAt 1796663989103 by quality_assurance | `business-snapshot.json` → `strategies[]` |
| registry validation | result `pass`, validatedBy `quality_assurance`, on 309 bars (2025-09-15 to 2026-12-04) | `business-snapshot.json` → `strategies[].validation` |

## Criteria applied

Source: `virtual-office/strategy.js` lines 34–41, `PROMOTION_CRITERIA` — `minSharpe: 1.0`, `maxDrawdown: 0.25`, `minTrades: 30`, `minOutOfSampleTrades: 10`, `requireOutOfSampleSharpe: 0.5`. The rule text at strategy.js lines 174–205 (`evaluateCriteria`) is what each check means, and it is the same text the desk re-measures with:

- sharpe — `Number(m.sharpe) >= 1.0`
- outOfSampleSharpe — `Number(oos.sharpe) >= 0.5`
- trades — `Number(m.trades || 0) >= 30`
- outOfSampleTrades — `Number(oos.trades || 0) >= 10`
- drawdown — `Number(m.maxDrawdown || 0) <= 0.25`

The candidates file carries the identical five values in its own `criteria` block (`minSharpe` 1, `maxDrawdown` 0.25, `minTrades` 30, `minOutOfSampleTrades` 10, `requireOutOfSampleSharpe` 0.5), so the floors agree with strategy.js and nothing is re-interpreted here. The held-out split is the last 30% of bars (strategy.js line 32, `OUT_OF_SAMPLE = 0.3`): 216 in-sample bars and 93 out-of-sample bars, which sum to 309.

## Evidence checked

Measured numbers are taken from `state/business-candidates.json`, row `IWM-mean_reversion-entry1-5-period10` — `metrics`, `metrics.outOfSample`, `checks`, `passes`. Cross-check against the registry record in `state/business-snapshot.json`: it carries the identical `metrics.sharpe` (1.5075143349799485), `metrics.maxDrawdown` (0.04369570821762152), `metrics.trades` (70), `metrics.outOfSample.sharpe` (0.7411262038800457) and `metrics.outOfSample.trades` (21), so there is no drift between the shortlist and the registry. The in-sample / out-of-sample split in the registry (216 bars / 93 bars) also matches the 309-bar series and the 0.3 held-out fraction. The exchange strategy file records the same params (period 10, entry 1.5) and points its thesis field at `thesis-2026-12-07.md`, which matches the standing thesis.

## Criteria table

| criterion | floor / ceiling | measured | source field | clears? |
|---|---|---|---|---|
| sharpe | ≥ 1.0 | 1.5075143349799485 | `business-candidates.json` → `metrics.sharpe` | **YES** |
| max drawdown | ≤ 0.25 | 0.04369570821762152 | `metrics.maxDrawdown` | **YES** |
| trades | ≥ 30 | 70 | `metrics.trades` | **YES** |
| out-of-sample trades | ≥ 10 | 21 | `metrics.outOfSample.trades` | **YES** |
| out-of-sample sharpe | ≥ 0.5 | 0.7411262038800457 | `metrics.outOfSample.sharpe` | **YES** |

The file's own `checks` block agrees: `sharpe: true`, `outOfSampleSharpe: true`, `trades: true`, `outOfSampleTrades: true`, `drawdown: true`; `passes: true`. Applying `evaluateCriteria` to the measured metrics yields `ok: true` with zero failures.

## Verdict

**PASS.** All five promotion criteria clear on the measured record: in-sample Sharpe 1.5075143349799485 (floor 1.0), max drawdown 0.04369570821762152 (ceiling 0.25), 70 trades (floor 30), 21 out-of-sample trades (floor 10), out-of-sample Sharpe 0.7411262038800457 (floor 0.5). The rule is certifiable on this measurement. The office still re-measures the rule itself at the moment of promotion and refuses anything that does not clear the criteria, so this verdict is necessary but not sufficient for a future promotion; on the current evidence, nothing blocks promotion.

Notes line as written to the verdict file: `Passes all five criteria: sharpe 1.5075143349799485 (floor 1), max drawdown 0.04369570821762152 (ceiling 0.25), 70 trades (floor 30), 21 out-of-sample trades (floor 10), out-of-sample sharpe 0.7411262038800457 (floor 0.5). Measured on state/business-candidates.json row IWM-mean_reversion-entry1-5-period10, cross-checked against state/business-snapshot.json (no drift).`

## Observations that do not change the verdict

1. **The out-of-sample leg is thin but above the floor.** `metrics.outOfSample.trades` is 21 against a floor of 10 — eleven trades of margin, so the trade-count gate is not what should worry anyone; the held-out Sharpe 0.7411262038800457 rests on 21 trades over 93 bars and clears its own floor by 0.24.
2. **Turnover is high.** `metrics.turnoverPct` 114.04902984060551 means the rule is engaged most bars; fees and slippage are a real threat, and the office carries no bid/ask/spread/depth field anywhere, so cost is unmeasured. `metrics.profitFactor` 7.653049593592978 is gross of any such cost.
3. **The edge is regime-dependent.** A mean-reversion rule with no trend or volatility filter has a designed failure mode in a sustained directional move; the 14.5-month record contains only one such regime.
4. **Re-measurement drift is a live risk.** The desk re-measures at promotion and has demoted promoted rules before when the fresh measurement failed a criterion; the same could happen here. The current registry record notes a prior demotion at 1795243670044 (demotedBy null) before the present promotion at 1796663989103.
5. **Live exposure is nil for this id.** NAV is 910,028.72 IDR (snapshot); gross exposure is 139,200.70 IDR (15.30% of NAV) and leverage 0.153, all carried by the GLD position; the IWM position was exited as an orphan when the rule was not promoted, so no IWM notional is at risk today. A promoted IWM slot at the standard 15% target would be 136,504.31 IDR, inside the 20% max-position limit (182,005.74 IDR).
6. **The thesis's own risks stand.** The thesis lists the held-out leg as thin, the turnover as high, the edge as regime-dependent, and the band as loose; none of those is one of the five promotion criteria, so they are recorded as context and not as criteria.

## Boundaries

No registry entry was changed, no exchange rule file or strategy file was written or edited, no live trading or real capital was involved, and nothing was published externally. This document and the verdict file `docs/business-reports/exchange/verdicts/IWM-mean_reversion-entry1-5-period10.json` are the only artefacts of this task.