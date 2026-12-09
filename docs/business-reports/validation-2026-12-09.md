# Validation — AMZN-mean_reversion-entry1-period20

**Business day:** 2026-12-09 · **Role:** quality_assurance (independent validation) · **Phase:** Validation

**Scope:** simulated capital only. Live trading OFF, real capital OFF, external publishing OFF. This office is an AI research and simulated-trading organisation; it is not a licensed broker, investment adviser or fund manager. No order, size, entry price or target appears in this document.

## The candidate under validation

`docs/business-reports/thesis-2026-12-08.md` opens with the id `AMZN-mean_reversion-entry1-period20` (line 1); that is the id validated here. It is a row in `state/business-candidates.json`, a registry record in `state/business-snapshot.json` (`strategies[].id` = `AMZN-mean_reversion-entry1-period20`), and the exchange rule file `exchange/strategies/AMZN-mean_reversion-entry1-period20.json`.

| field | value | source |
|---|---|---|
| id | AMZN-mean_reversion-entry1-period20 | thesis line 1; `business-candidates.json` → `candidates[].id` |
| symbol / market / provider | AMZN / equities / nasdaq | `candidates[].symbol`, `.market`, `.provider` |
| currency | USD | `candidates[].currency` |
| type and params | mean_reversion, period 20, entry 1 | `candidates[].type`, `.params` |
| sample | bars 311, 2025-09-15 → 2026-12-08 | `candidates[].bars`, `.from`, `.to` |
| registry status | `research`; no promotion or validation yet | `business-snapshot.json` → `strategies[]` |

## Criteria applied

Source: `virtual-office/strategy.js` lines 34–41, `PROMOTION_CRITERIA` — `minSharpe: 1.0`, `maxDrawdown: 0.25`, `minTrades: 30`, `minOutOfSampleTrades: 10`, `requireOutOfSampleSharpe: 0.5`. The rule text at strategy.js lines 174–205 (`evaluateCriteria`):

- sharpe — `Number(m.sharpe) >= 1.0`
- outOfSampleSharpe — `Number(oos.sharpe) >= 0.5`
- trades — `Number(m.trades || 0) >= 30`
- outOfSampleTrades — `Number(oos.trades || 0) >= 10`
- drawdown — `Number(m.maxDrawdown || 0) <= 0.25`

The candidates file carries the identical five values in its own `criteria` block, so the floors agree with strategy.js. The held-out split is the last 30% of bars (strategy.js line 32, `OUT_OF_SAMPLE = 0.3`): 217 in-sample bars and 94 out-of-sample bars, which sum to 311.

## Evidence checked

Measured numbers are taken from `state/business-candidates.json`, row `AMZN-mean_reversion-entry1-period20` — `metrics`, `metrics.outOfSample`, `checks`, `passes`. Cross-check against the registry record in `state/business-snapshot.json`: it carries the identical `metrics.sharpe` (0.33546534606433137), `metrics.maxDrawdown` (0.3021620974903878), `metrics.trades` (120), `metrics.outOfSample.sharpe` (4.7117549353485435) and `metrics.outOfSample.trades` (29), so there is no drift between the shortlist and the registry. The in-sample / out-of-sample split in the registry (217 bars / 94 bars) also matches the 311-bar series and the 0.3 held-out fraction. The exchange strategy file records the same params (period 20, entry 1) and points its thesis field at `thesis-2026-12-08.md`, which matches the standing thesis.

The thesis's measured-evidence bullets were checked against the candidate file: in-sample Sharpe 0.34 (file 0.335), Sortino 0.36 (file 0.363), total return 6.25% (file 6.25%), max drawdown 30.22% (file 30.22%), 120 trades, hit rate 39.17% (file 39.17%), profit factor 1.56 (file 1.56), turnover 75.85% (file 75.85%); out-of-sample Sharpe 4.71, total return 35.76% (file 35.76%), max drawdown 3.19% (file 3.19%), 29 trades; bars 311; period 2025-09-15 to 2026-12-08. All agree; no discrepancy found.

## Criteria table

| criterion | floor / ceiling | measured | source field | clears? |
|---|---|---|---|---|
| sharpe | ≥ 1.0 | 0.33546534606433137 | `business-candidates.json` → `metrics.sharpe` | **NO** |
| max drawdown | ≤ 0.25 | 0.3021620974903878 | `metrics.maxDrawdown` | **NO** |
| trades | ≥ 30 | 120 | `metrics.trades` | **YES** |
| out-of-sample trades | ≥ 10 | 29 | `metrics.outOfSample.trades` | **YES** |
| out-of-sample sharpe | ≥ 0.5 | 4.7117549353485435 | `metrics.outOfSample.sharpe` | **YES** |

The file's own `checks` block agrees: `sharpe: false`, `outOfSampleSharpe: true`, `trades: true`, `outOfSampleTrades: true`, `drawdown: false`; `passes: false`. Applying `evaluateCriteria` to the measured metrics yields `ok: false` with two failures: in-sample Sharpe 0.33546534606433137 below 1.0, and max drawdown 0.3021620974903878 above 0.25.

## Verdict

**FAIL.** The candidate does not clear two of the five promotion criteria on the measured record: in-sample Sharpe 0.33546534606433137 is below the 1.0 floor, and max drawdown 0.3021620974903878 exceeds the 0.25 ceiling. The remaining three criteria clear (120 trades ≥ 30, 29 out-of-sample trades ≥ 10, out-of-sample Sharpe 4.7117549353485435 ≥ 0.5), but a promotion requires all five. The strong out-of-sample leg (Sharpe 4.71 over 29 trades, 35.76% return, 3.19% drawdown) does not offset the in-sample failure; the in-sample leg lost 22.13% over 217 bars with a −1.24 Sharpe and a 30.22% drawdown, so the rule as measured is not certifiable. No promotion is supported on this evidence.

## Boundaries

No registry entry was changed, no exchange rule file or strategy file was written or edited, no live trading or real capital was involved, and nothing was published externally. This document and the verdict file `docs/business-reports/exchange/verdicts/AMZN-mean_reversion-entry1-period20.json` are the only artefacts of this task.