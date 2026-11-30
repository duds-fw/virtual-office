# Independent validation — XMRUSD-mean_reversion-entry2-period30 (2026-11-30)

Simulated capital only. No live broker, no real money. Internal research note, not investment advice.

## Candidate selected

- Strategy id: `XMRUSD-mean_reversion-entry2-period30`
- Symbol / market: XMRUSD / xmr (Kraken, USD)
- Type: mean reversion (entry 2, period 30)
- Source: `/home/stocks/state/business-candidates.json` (date 2026-11-30) and `/home/stocks/virtual-office/docs/business-reports/standing-thesis-2026-11-28.md`
- Bars / range: 728 bars, 2024-12-02 to 2026-11-29

The validator did not author this rule; it was selected from the measured candidate file and the prior standing thesis.

## Promotion criteria (all five must pass)

| Criterion | Measured | Threshold | Result |
|---|---:|---:|---|
| Sharpe ratio | 1.1337 | >= 1.00 | pass |
| Out-of-sample Sharpe | 1.6154 | >= 0.50 | pass |
| Trade count | 82 | >= 30 | pass |
| Out-of-sample trade count | 30 | >= 10 | pass |
| Maximum drawdown | 0.2358 | <= 0.25 | pass |

## Additional evidence checked

- Sortino 0.7610; profit factor 3.3741; hit rate 0.5000.
- Total return 111.94%; out-of-sample total return 45.59%.
- Out-of-sample maximum drawdown 0.11196.
- Candidate file records all five checks as true and `passes: true`.
- The standing thesis of 2026-11-28 names the same id as the selected candidate.

## Verdict

Pass. `XMRUSD-mean_reversion-entry2-period30` clears every promotion criterion in the 2026-11-30 candidate file, with positive in-sample and out-of-sample Sharpe, sufficient trade counts, and drawdown inside the 25% ceiling. No disqualifying data-integrity or metric inconsistency was found in the candidate record. This remains a simulated-trading validation only; no real capital or live broker is involved.
