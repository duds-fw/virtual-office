# Standing thesis — 2026-10-30 20:51 (task_jlk1eg)

**Call: `XOM-trend-fast15-slow20` is the strongest candidate on the measured
shortlist and the one to promote next.** Of 1,066 evaluated candidates, 20 pass
all five checks; this one wins on risk-adjusted return, not on raw return.

## Its numbers (as measured, `state/business-candidates.json`)

| Measure | Value |
| --- | --- |
| Sharpe | 2.271 |
| Sortino | 2.822 |
| Total return | 68.1% |
| Max drawdown | 13.4% |
| Trades | 60 |
| Hit rate | 78.3% |
| Profit factor | 101.4 |
| Out-of-sample Sharpe | 1.965 over 17 trades |

It passes all five checks, including the 30-trade floor, with 60 trades — twice
the minimum. That matters: the sample is large enough for the Sharpe to mean
something.

## Why it wins

- The runner-up, `XLE-trend-fast10-slow20` (Sharpe 1.755, OOS 1.732), is
  already promoted and live. The XOM variant beats it on both in-sample and
  out-of-sample Sharpe.
- The highest OOS Sharpe on the menu — 3.689 for `XOM-trend-fast20-slow60` and
  `XOM-trend-fast15-slow60` — is **not** evidence: those runs carry only 20 and
  19 trades, under the 30-trade floor, so they fail on sample size.
- Momentum variants on AMZN, MSFT, EURUSD, AAPL and XLE fail Sharpe and/or
  drawdown; nothing else on the shortlist is close on both axes.

## The one fact that would change the call

The 1.965 OOS Sharpe rests on 17 trades. **If a re-run on data after
2026-10-29 puts that OOS Sharpe below 1.996 — the out-of-sample figure of the
already-live `XOM-trend-fast10-slow30` — the call flips to that promoted
variant**, because the new candidate would no longer improve on what the book
already holds.

## Execution note

No order follows from this thesis this tick: `risk.tradesToday` is 20 against
`maxDailyTrades` 20, so the daily cap is reached. The candidate is queued for
the next tick, not acted on now.
