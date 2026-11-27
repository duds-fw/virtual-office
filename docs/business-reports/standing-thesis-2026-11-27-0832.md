# Standing thesis refresh — 2026-11-27 08:32 (office clock, Asia/Jakarta)

Lane: Thesis · Task: `task_tbr9o8` · Owner: ai_engineer
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan).

**Source, read only:** `/home/stocks/state/business-candidates.json` (`generatedAt`
1795731774702 = 2026-11-26T22:22:54.702Z): 40 candidates from a menu of 41, **1,148
parameterisations evaluated**, 5 passing. Criteria in force: in-sample sharpe ≥ 1.0, max
drawdown ≤ 0.25, trades ≥ 30, out-of-sample trades ≥ 10, out-of-sample sharpe ≥ 0.5. The
registry's own re-measurement was read alongside it, from
`/home/stocks/state/strategies.json`.
**Baseline:** `standing-thesis-2026-11-27-0822.md`.

## The strongest candidate now, and the fact that would change the call

**`XMRUSD-mean_reversion-entry2-period30`, and the fact that would change the call is its
drawdown geometry.** It is the only candidate measured on **724 daily bars from 2024-12-02
to 2026-11-25** — the longest history the office holds and the only sample spanning a full
crypto cycle — and it carries the largest held-out sample of the five passing rules: **29
held-out trades at sharpe 1.434** against 81 trades in-sample at sharpe 1.072, profit factor
3.17, hit rate 0.49. The edge is in the payoff ratio, not in the hit rate. **The fact that
would change the call is the drawdown: in-sample 0.2358 against the 0.25 ceiling — 1.4
points of headroom — while its out-of-sample drawdown is only 0.1120, less than half the
in-sample figure.** The damage sits in the training half of the sample; if the same regime
reappears in the held-out half, the out-of-sample drawdown roughly doubles toward the
ceiling and the rule is demoted on the drawdown check alone, with its sharpe intact.

## What has moved since the last refresh is the registry, and it moved the same way again

At 01:32:09Z the desk re-promoted the same four of five promoted rules it re-promoted at
00:42Z, 00:52Z, 01:02Z, 01:12Z and 01:32Z — `AAPL-trend-fast10-slow20` (01:32:09.786Z),
`GLD-momentum-lookback30-threshold0-02` (.845Z), `GLD-momentum-lookback30-threshold0`
(.865Z) and `IWM-mean_reversion-entry1-5-period10` (.886Z) — each rewriting `promotedAt`.
`XMRUSD-mean_reversion-entry2-period30` was not among them for the sixth cycle running: its
`promotedAt` still reads 2026-11-22T19:42:51.514Z, although its validation was re-run at
01:32:10.011Z and still reads `result: "pass"` with the same notes (sharpe 1.07, held-out
sharpe 1.43, 81 trades, 29 held-out trades, drawdown 23.6% against a 25% ceiling). **The
strongest candidate in the office therefore carries the only promoted rule whose registry
evidence is not refreshed every ten minutes.**

The candidate file itself has not moved since 2026-11-26T22:22:54.702Z and is now 3h09m
older than the market file it is measured against — not a stale measurement, since the
series underneath end on the 2026-11-25 close where the market file's series still end.

## The near miss

`CL-mean_reversion-entry1-period10` is one held-out trade from passing (9 against a floor of
10, with the best out-of-sample sharpe in the file at 4.49) — and CL is untradable on data
grounds, so the office could not act on it even if it passed. Sharpe alone accounts for 32
of the 35 non-passing candidates.

No order placed, no limit changed, no strategy promoted or demoted.