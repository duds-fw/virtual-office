# Standing thesis refresh — 2026-11-26 16:04 (office clock, Asia/Jakarta)

Source: `/home/stocks/state/business-candidates.json` (generated 2026-11-26, 1,148 rule instances
evaluated across a 41-instrument menu, 40 on the shortlist). Promotion criteria on record:
Sharpe ≥ 1, max drawdown ≤ 25%, trades ≥ 30, out-of-sample Sharpe ≥ 0.5, out-of-sample trades ≥ 10.
Five candidates clear all five criteria and all five are already promoted, so nothing new was
promoted at the last desk run.

## The strongest candidate now

**AAPL-trend-fast10-slow20** (equities / nasdaq / USD, 10-bar fast over 20-bar slow, 303 bars from
2025-09-15 to 2026-11-25) is the strongest rule in the book on the measure that matters most:
held-out Sharpe **1.73** — the highest of the five promoted rules — on +11.53% held-out return,
4.88% held-out max drawdown and 11 held-out trades. Its full-sample record is solid rather than
spectacular: Sharpe 1.17, Sortino 1.28, total return +27.40%, max drawdown 12.37%, 40 trades,
75% hit rate, profit factor 11.25. It passes every criterion, and it is the only promoted rule
whose held-out result is materially better than its in-sample result.

**The fact that would change the call: it rests on eleven held-out trades against a floor of
ten.** One trade is the whole margin. The next re-measurement that drops it to nine held-out
trades, or that pushes held-out Sharpe below 0.5, fails the promotion criteria on the recorded
measure and the office demotes it automatically — the same mechanism that demoted
XOM-trend-fast10-slow30 and CL-mean_reversion-entry1-period10 today. A second, softer fact would
also change the call: full-sample drawdown is already 12.37% and the rule is allowed 25%; a
sustained drift toward that ceiling would make the promoted edge too shallow to survive the next
re-measurement even while it passes.

## Runner-up and the rest of the live set

- **GLD-momentum-lookback30-threshold0** — held-out Sharpe 1.63 over **26** held-out trades.
  Lower headline, far more robust: this is the promoted rule with the most evidence behind it.
- **GLD-momentum-lookback30-threshold0-02** — held-out Sharpe 1.42 over 24 held-out trades.
- **XMRUSD-mean_reversion-entry2-period30** — held-out Sharpe 1.43 over 29 held-out trades, but
  full-sample max drawdown **23.58%**, which is 94% of the 25% criterion. The rule passes on
  paper and carries almost no room to be wrong.
- **IWM-mean_reversion-entry1-5-period10** — held-out Sharpe 0.81 over 22 held-out trades: the
  weakest held-out number of the five, though the lowest drawdown in the set at 4.37%.

## What did not clear, and why

Nothing was refused for a vague reason; each refusal names one failing measure.

- **CL-mean_reversion-entry1-period10** — held-out Sharpe 4.49, the best number in the file, and
  still refused: 9 held-out trades against a floor of 10. Demoted and on record.
- **AMZN-mean_reversion-entry1-period20 / period30 / entry1-5-period10 / entry1-period10** — every
  AMZN rule fails on in-sample drawdown (30.2%, 30.4%, 33.4%, 38.7% against a 25% ceiling) and
  two of the four have a negative full-sample Sharpe (the other two sit at 0.20 and 0.24). Their
  held-out Sharpes (4.45, 4.24, 3.38, 3.03) do not rescue them: a rule whose in-sample path
  already breached the drawdown ceiling is not a rule the office should fund.
- **XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, XOM-trend-fast10-slow40,
  XOM-trend-fast15-slow20** — fail on held-out Sharpe (−1.14, 0.31, 0.02, −0.36 against 0.5);
  the last also fails on 24 held-out trades against 30 in-sample.

## Where the next candidate should come from

The promoted set is 100% US equities, ETFs and one Monero pair. The FX family (5 candidates) and
the equity-indices family (4 candidates) have never produced a promoted rule, and every one of
them currently sits at "research" — AUDUSD-momentum-lookback30-threshold0 at Sharpe 0.87 is the
nearest. The cheapest next step is a mean-reversion sweep over those two families with the
drawdown ceiling held at 25% and the held-out trade floor held at 10, because that is where a new
promoted rule would add an uncorrelated book rather than another dollar into Apple and gold.

**The desk's live decision on the strongest candidate: skipped — "already at target".** AAPL-trend-fast10-slow20
is promoted and the position it stands behind is open (long 142,113.82 IDR, 15.23% of NAV, inside
the 20% single-instrument cap), so the rule is live but is not asking for a second entry. No order
may be placed until the deterministic risk engine approves it, and a risk-opening order needs a
promoted strategy behind it — AAPL-trend-fast10-slow20 is that strategy, and the engine still has
the final word.

Simulated capital. No live broker, no real money.
