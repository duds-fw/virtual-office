# Standing Thesis Refresh — 2026-12-11 20:58 (office clock)

- Source: `/home/stocks/state/business-candidates.json` (40 candidates), `/home/stocks/state/strategies.json` (22 strategies, 5 promoted)

## Candidates that clear the promotion criteria (5 of 40)
Office criteria (`strategy.js:35-41`): sharpe >= 1, max drawdown <= 25%, trades >= 30, held-out trades >= 10, held-out sharpe >= 0.5.

| Candidate | Symbol | Sharpe | Held-out Sharpe | Max DD | Trades | Held-out trades |
|---|---|---:|---:|---:|---:|---:|
| AAPL-trend-fast10-slow20 | AAPL | 1.035 | 1.289 | 12.37% | 43 | 14 |
| XMRUSD-mean_reversion-entry2-period30 | XMRUSD | 1.088 | 1.179 | 23.58% | 84 | 31 |
| GLD-momentum-lookback30-threshold0 | GLD | 1.275 | 1.011 | 13.87% | 102 | 31 |
| GLD-momentum-lookback30-threshold0-02 | GLD | 1.236 | 0.758 | 13.87% | 98 | 29 |
| IWM-mean_reversion-entry1-5-period10 | IWM | 1.482 | 0.689 | 4.37% | 70 | 21 |

All five are already promoted in the registry, so no research candidate displaces a live rule today. The strongest risk-adjusted candidate, IWM-mean_reversion-entry1-5-period10 (Sharpe 1.48, DD 4.37%), is already live on IWM.

## Near misses worth watching
- CL-mean_reversion-entry1-period10: sharpe 1.295, held-out sharpe 3.844, DD 9.2% — fails only the held-out trade count (7 < 10). It is also untradable today (CL series 30.8% missing), so it could not be promoted regardless.
- XMRUSD-mean_reversion-entry2-period30 passes but its drawdown is 23.58%, 1.42 points under the 25% ceiling. It is promoted and live; a small further degradation puts it under the floor at the next revalidation.
- Every AMZN mean-reversion variant fails on sharpe and/or drawdown; no AMZN rule is close to promotion.

## Registry finding — two promoted GLD rules
`GLD-momentum-lookback30-threshold0` and `GLD-momentum-lookback30-threshold0-02` are both promoted on GLD, both short-weight (-1), both sized to the same 15% NAV slice on the same instrument. Both were promoted in the 20:48:41 desk run (`promotedAt` 1796996921186 and 1796996921164). The one-promoted-rule-per-instrument rule is documented at `business-desk.js:700-705` and implemented in `promoteQualifying` (`business-desk.js:707`), but the QA-verdict import path (`importDecisions`, `business-desk.js:495-609`) promotes on a `pass` verdict without that check.

- Exposure effect today: none. The desk skipped `-02` with reason "already at target", no order references `-02`, and the GLD position is 15.0% of NAV, not 30%.
- The risk engine's 20% per-instrument limit is the backstop that keeps the book legal even with two rules pointing at the same instrument.
- Recorded here as an observation for the registry owner; it is a code path question, not a live limit breach.

## Call
No change to the live thesis set: all five passing candidates are already promoted, and no candidate beats a live rule on the criteria the office applies. Change the call on (a) a live rule's held-out sharpe falling below 0.5 or held-out trades below 10, (b) XMRUSD drawdown rising through the 25% ceiling, or (c) a repair of the CL series that would make the one CL candidate actionable.
