# Independent Validation — 2026-11-13

Validator: quality_assurance (subagent, independent of the desk)
Candidate validated: **IWM-mean_reversion-entry1-5-period10**
(thesis: `thesis-2026-11-12.md` — the thesis's opening id matches this candidate)

## Evidence checked
- `/home/stocks/state/business-candidates.json` — measured entry for
  `IWM-mean_reversion-entry1-5-period10` (etfs, nasdaq, 293 bars,
  2025-09-15 → 2026-11-11) and the office's own criteria block
  (minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10,
  requireOutOfSampleSharpe 0.5).
- `/home/stocks/state/business-snapshot.json` (account slice) — live account
  leverage 0.44, drawdownPct 0.062, open positions in NVDA/GLD/AAPL; no
  conflicting IWM exposure. No promotion blocker from the risk state.
- `thesis-2026-11-12.md` — rule description and claimed metrics.

## Measured metrics (from business-candidates.json, not the thesis)
- In-sample sharpe: 1.6564
- Out-of-sample sharpe: 1.2369
- Trades (total): 67
- Out-of-sample trades: 22
- Max drawdown: 0.0437
- Hit rate 0.567, profit factor 7.48

Note: the thesis quotes in-sample sharpe as 1.6593; the measured file says
1.6564. Immaterial to any threshold — the validation uses the measured value.

## Per-criterion verdicts

| Criterion                          | Threshold | Measured | Verdict |
|------------------------------------|-----------|----------|---------|
| Out-of-sample sharpe               | ≥ 0.5     | 1.2369   | PASS    |
| Trade count                        | ≥ 30      | 67       | PASS    |
| Out-of-sample trades (own entry)   | ≥ 10      | 22       | PASS    |
| In-sample sharpe (own entry)       | ≥ 1.0     | 1.6564   | PASS    |
| Max drawdown (own entry)           | ≤ 0.25    | 0.0437   | PASS    |

## Caveats (recorded, not disqualifying)
- High turnover (109.2%) raises transaction-cost sensitivity in live trading.
- 22 out-of-sample trades is modest; the 1.2369 OOS sharpe rests on a small
  sample. This is a robustness note, not a criterion breach.

## Verdict
**PASS** — every promotion criterion, including the criteria stated in the
candidate's own entry, is met by the measured metrics.
