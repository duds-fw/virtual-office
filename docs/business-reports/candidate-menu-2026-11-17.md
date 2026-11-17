# Candidate menu expansion — 2026-11-17

Business Economist research input. Source: `/home/stocks/state/business-candidates.json` (menuSize 41, 1,107 parameter sets evaluated, 40 candidate records), `/home/stocks/state/business-snapshot.json` strategies slice, `thesis-2026-11-17.md`, `market-data-integrity-2026-11-17.md`. No promotion is proposed here.

## 1. Promotion criteria (measured thresholds)

| Criterion | Threshold |
|---|---|
| Sharpe (full period) | >= 1.0 |
| Max drawdown | <= 25% |
| Trades (full period) | >= 30 |
| Out-of-sample trades | >= 10 |
| Out-of-sample Sharpe | >= 0.5 |

All five checks must pass on the same record; a rule that clears four is still research-only. The five thresholds are `PROMOTION_CRITERIA` in `strategy.js` (`minSharpe` 1.0, `maxDrawdown` 0.25, `minTrades` 30, `minOutOfSampleTrades` 10, `requireOutOfSampleSharpe` 0.5) — there is no bar-count criterion in the promotion gate.

## 2. All 40 menu entries

Ranked passing first, then by distance to the nearest failing threshold (fractional gap; lower is closer). `os` = out-of-sample Sharpe, `ot` = OOS trades.

| # | Candidate | Market | Sharpe | Trades | ot | os | DD | Result |
|---|---|---|---|---|---|---|---|---|
| 1 | `AAPL-trend-fast10-slow20` | equities | 1.213 | 40 | 11 | 1.858 | 12.4% | PASS |
| 2 | `JPM-mean_reversion-entry1-5-period10` | equities | 1.002 | 64 | 14 | 1.614 | 5.2% | PASS |
| 3 | `IWM-mean_reversion-entry1-5-period10` | etfs | 1.651 | 67 | 21 | 1.332 | 4.4% | PASS |
| 4 | `XOM-trend-fast30-slow40` | equities | 1.230 | 30 | 11 | 0.646 | 17.9% | PASS |
| 5 | `CL-mean_reversion-entry1-period10` | futures | 0.816 | 44 | 10 | 2.361 | 9.2% | FAIL — sharpe |
| 6 | `CL-momentum-lookback20-threshold0-02` | futures | 1.091 | 23 | 7 | 3.796 | 6.3% | FAIL — OOS trades |
| 7 | `CL-momentum-lookback20-threshold0` | futures | 0.891 | 40 | 7 | 3.796 | 12.5% | FAIL — OOS trades |
| 8 | `CL-trend-fast10-slow20` | futures | 0.640 | 18 | 7 | 4.444 | 8.0% | FAIL — trades |
| 9 | `CL-mean_reversion-entry1-5-period10` | futures | 2.161 | 21 | 6 | 1.930 | 1.8% | FAIL — OOS trades |
| 10 | `CL-trend-fast5-slow20` | futures | 0.521 | 18 | 7 | 4.444 | 10.1% | FAIL — sharpe |
| 11 | `AAPL-trend-fast15-slow30` | equities | 0.765 | 32 | 5 | 1.879 | 12.8% | FAIL — OOS trades |
| 12 | `AAPL-trend-fast5-slow40` | equities | 0.703 | 35 | 5 | 1.879 | 13.2% | FAIL — OOS trades |
| 13 | `JPM-mean_reversion-entry2-period10` | equities | 0.314 | 14 | 6 | 2.029 | 6.2% | FAIL — sharpe |
| 14 | `CL-trend-fast5-slow30` | futures | 0.894 | 21 | 3 | 3.557 | 6.1% | FAIL — OOS trades |
| 15 | `CL-trend-fast15-slow30` | futures | 0.891 | 14 | 3 | 3.557 | 5.9% | FAIL — OOS trades |
| 16 | `CL-trend-fast20-slow30` | futures | 0.865 | 19 | 3 | 3.557 | 5.9% | FAIL — OOS trades |
| 17 | `XLK-mean_reversion-entry2-period20` | etfs | 0.294 | 31 | 6 | 2.412 | 9.9% | FAIL — sharpe |
| 18 | `CL-momentum-lookback30-threshold0-02` | futures | 1.088 | 25 | 2 | 3.697 | 8.0% | FAIL — OOS trades |
| 19 | `CL-momentum-lookback30-threshold0` | futures | 0.732 | 37 | 2 | 3.697 | 6.8% | FAIL — OOS trades |
| 20 | `NVDA-mean_reversion-entry2-5-period30` | equities | 0.811 | 8 | 2 | 2.213 | 3.2% | FAIL — OOS trades |
| 21 | `CL-trend-fast10-slow30` | futures | 0.166 | 13 | 3 | 3.557 | 8.7% | FAIL — sharpe |
| 22 | `SPY-mean_reversion-entry1-period30` | etfs | 0.091 | 96 | 17 | 2.525 | 13.3% | FAIL — sharpe |
| 23 | `SPY-mean_reversion-entry1-5-period20` | etfs | 0.009 | 63 | 15 | 2.009 | 7.1% | FAIL — sharpe |
| 24 | `AAPL-mean_reversion-entry1-5-period20` | equities | -0.017 | 79 | 18 | 2.039 | 12.5% | FAIL — sharpe |
| 25 | `COMP-mean_reversion-entry1-5-period30` | indices | -0.026 | 67 | 16 | 2.356 | 12.1% | FAIL — sharpe |
| 26 | `GLD-mean_reversion-entry1-period10` | etfs | -0.114 | 126 | 35 | 2.457 | 24.4% | FAIL — sharpe |
| 27 | `COMP-mean_reversion-entry1-5-period20` | indices | -0.135 | 69 | 16 | 2.109 | 11.0% | FAIL — sharpe |
| 28 | `CL-trend-fast15-slow20` | futures | -0.144 | 27 | 7 | 4.444 | 11.3% | FAIL — sharpe |
| 29 | `AMZN-mean_reversion-entry1-period30` | equities | -0.156 | 84 | 22 | 3.198 | 30.4% | FAIL — sharpe |
| 30 | `AMZN-mean_reversion-entry1-period20` | equities | -0.172 | 116 | 27 | 3.420 | 30.2% | FAIL — sharpe |
| 31 | `AMZN-mean_reversion-entry1-5-period30` | equities | -0.306 | 59 | 13 | 2.177 | 25.9% | FAIL — sharpe |
| 32 | `META-trend-fast5-slow20` | equities | -0.323 | 48 | 6 | 1.966 | 31.6% | FAIL — sharpe |
| 33 | `GLD-mean_reversion-entry1-5-period30` | etfs | -0.433 | 68 | 14 | 2.013 | 16.2% | FAIL — sharpe |
| 34 | `AMZN-mean_reversion-entry1-5-period20` | equities | -0.487 | 61 | 14 | 1.966 | 22.3% | FAIL — sharpe |
| 35 | `EURUSD-momentum-lookback30-threshold0` | fx | -0.724 | 118 | 22 | 1.886 | 11.0% | FAIL — sharpe |
| 36 | `AMZN-mean_reversion-entry1-period10` | equities | -0.741 | 138 | 36 | 2.815 | 38.7% | FAIL — sharpe |
| 37 | `NVDA-momentum-lookback40-threshold0-02` | equities | -0.921 | 93 | 12 | 2.181 | 51.7% | FAIL — sharpe |
| 38 | `MSFT-mean_reversion-entry2-period20` | equities | -1.130 | 32 | 6 | 2.222 | 21.0% | FAIL — sharpe |
| 39 | `AMZN-mean_reversion-entry2-period30` | equities | -1.220 | 32 | 3 | 2.601 | 24.0% | FAIL — sharpe |
| 40 | `META-momentum-lookback20-threshold0` | equities | -1.255 | 128 | 26 | 1.930 | 61.4% | FAIL — sharpe |

Passing today: 4 of 40 (AAPL trend 10/20, JPM and IWM mean reversion 1.5σ period 10, XOM trend 30/40) — exactly the four already promoted. `menuSize` says 41 while 40 records exist; `XLE-trend-fast10-slow20` sits in the snapshot strategies list with no candidate record. Both are recorded-data discrepancies, not new findings.

## 3. Shortlist for the next validation cycle

Ranked by proximity to passing, not by Sharpe. The CL family dominates the top of the ranking on measured numbers, but the CL series is untradable today (31.0% of expected sessions missing — `market-data-integrity-2026-11-17.md`), so its entries are listed for completeness and must not be validated until the data is repaired.

| Rank | Candidate | Failing check | Gap | Note |
|---|---|---|---|---|
| 1 | `CL-mean_reversion-entry1-period10` | Sharpe 0.816 vs 1.0 | 18.4% | BLOCKED — CL data |
| 2 | `CL-momentum-lookback20-threshold0-02` | OOS trades 7 vs 10 | 30% | BLOCKED — CL data |
| 3 | `CL-momentum-lookback20-threshold0` | OOS trades 7 vs 10 | 30% | BLOCKED — CL data |
| 4 | `AAPL-trend-fast15-slow30` | OOS trades 5 vs 10 | 50% | Same family as the promoted AAPL 10/20; longer lookbacks cut OOS sample |
| 5 | `AAPL-trend-fast5-slow40` | OOS trades 5 vs 10 | 50% | Fast leg too short for the OOS window |
| 6 | `JPM-mean_reversion-entry2-period10` | Sharpe 0.314 vs 1.0 | 68.6% | Wider entry band halves trades; only 14 total |
| 7 | `XLK-mean_reversion-entry2-period20` | Sharpe 0.294 vs 1.0 | 70.6% | Best non-CL ETF rule outside the promoted set |
| 8 | `SPY-mean_reversion-entry1-period30` | Sharpe 0.091 vs 1.0 | 90.9% | 96 trades, OOS 2.525 — full-period Sharpe is the blocker, not sample |
| 9 | `COMP-mean_reversion-entry1-5-period30` | Sharpe -0.026 vs 1.0 | 102.6% | 67 trades and OOS 2.356; sign flip between halves |
| 10 | `GLD-mean_reversion-entry1-period10` | Sharpe -0.114 vs 1.0 | 111.4% | DD 24.4% is just inside the cap; Sharpe is negative |

## 4. Families that should not be re-measured next cycle

- **CL futures (13 of 40 records).** Every CL rule is either untradable on today's data or fails on OOS trade count. Re-measuring without data repair burns compute on a series that cannot be validated. Repair the series first.
- **AMZN (6), META (2), MSFT (1), NVDA (2), EURUSD (1).** Best full-period Sharpe is negative in each; the mean-reversion family in particular shows OOS Sharpe 2.0-3.4 against a negative full-period Sharpe, which is a split artefact rather than an edge. Exhausted until the signal family changes.
- **Indices (COMP) and FX (EURUSD).** One or two records each, all negative full-period Sharpe. Not worth a cycle until a different rule family is measured there.

## 5. Next cycle, in order

1. **AAPL-trend-fast15-slow30** — if it can be measured on a longer OOS window, it is the closest same-family extension of a rule that already works; the sole failure is 5 OOS trades against 10.
2. **SPY-mean_reversion-entry1-period30** — the sample is there (96 trades, 17 OOS, OOS Sharpe 2.525); only full-period Sharpe fails at 0.091. Worth one re-measurement with a tighter drawdown filter before it is retired.
3. **COMP-mean_reversion-entry1-5-period30** — OOS 2.356 on 16 trades with full-period -0.026 is the clearest candidate for a regime-split check: if the edge only exists in the second half, say so and retire it.

CL is a data task, not a research task: it tops the ranking on measured numbers and cannot be acted on. Fix the series before spending another validation cycle on it.

## 6. Verdict

**Verdict: HOLD — 4 of 40 records pass, all four already promoted; the next cycle should re-measure AAPL 15/30, SPY 1/30 and COMP 1.5/30, and the CL family is blocked by data, not by signal.**
