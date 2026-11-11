# Independent Validation Report — IWM-mean_reversion-entry1-5-period10

**Candidate validated:** `IWM-mean_reversion-entry1-5-period10`
**Symbol:** IWM (iShares Russell 2000 ETF, US small caps, ETFs)
**Rule type:** mean_reversion — period 10, entry 1.5
**Validation date:** 2026-11-11
**Verdict: PASS**

## Evidence checked

- Thesis under test: `/home/stocks/virtual-office/docs/business-reports/thesis-2026-11-10.md`
- Measured shortlist: `/home/stocks/state/business-candidates.json` (date 2026-11-11; criteria: minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10, requireOutOfSampleSharpe 0.5)
- Account/risk snapshot: `/home/stocks/state/business-snapshot.json`

The rule as argued in the thesis — 10-bar simple moving average of IWM close with sample stdev of the last 10 closes; long when close is at least 1.5 stdev below the mean, short when at least 1.5 stdev above; flat between; target weight +/-1; costs charged on both sides; per-bar re-evaluation from data through that bar — matches the thesis parameters (period 10, entry 1.5) and the 2026-11-11 shortlist record.

## Promotion criteria — each checked

| # | Criterion | Threshold | Measured (2026-11-11) | Clear? |
|---|---|---|---|---|
| 1 | Full-period Sharpe | >= 1.0 | 1.6622 | YES |
| 2 | Out-of-sample Sharpe | >= 0.5 | 1.2369 | YES |
| 3 | Trades | >= 30 | 67 | YES |
| 4 | Out-of-sample trades | >= 10 | 22 | YES |
| 5 | Max drawdown | <= 0.25 | 0.0437 (4.37%) | YES |

All five checks are true in the 2026-11-11 shortlist and the candidate record carries `passes: true`.

## Cross-check of thesis-quoted numbers against the 2026-11-11 shortlist

- Full period: Sharpe ~1.665 (thesis) vs 1.6622 (shortlist); Sortino ~2.83 vs 2.816; total return +20.08%; max drawdown 4.37%; 67 trades; hit rate 56.72%; profit factor 7.48; turnover 109.23%. Thesis and shortlist agree to quoted precision.
- Held out: Sharpe ~1.24 (thesis) vs 1.2369 (shortlist); 22 trades; total return +3.86%; max drawdown 3.70%. Agreement to quoted precision.
- Minor discrepancies noted honestly: thesis quoted full-period Sharpe 1.6651 vs measured 1.6622, and held-out Sharpe 1.2440 vs measured 1.2369; thesis window stated 290 bars (to 2026-11-06) vs shortlist 291 bars (to 2026-11-09). None affect any criterion boundary.

## Verdict

**PASS** — the candidate clears all five promotion criteria on the 2026-11-11 measured shortlist.

A pass is necessary but not sufficient. The desk's re-measurement remains the binding gate at the moment of promotion.
