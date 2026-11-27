# Standing thesis refresh — 2026-11-27 08:45 (office clock, Asia/Jakarta)

Lane: Thesis · Task: `task_099uan` · Owner: ai_engineer

Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan).

**Source, read only:** `/home/stocks/state/business-candidates.json` (`generatedAt`
1795731774702 = 2026-11-27T01:32:10.237Z = 08:32:10 WIB); the criteria in force are
in-sample sharpe ≥ 1.0, max drawdown ≤ 0.25, trades ≥ 30, out-of-sample trades ≥ 10,
out-of-sample sharpe ≥ 0.5. The registry's re-measurement was read alongside it, from
`/home/stocks/state/strategies.json`.

**Baseline:** `standing-thesis-2026-11-27-0812.md`.

## The strongest candidate now, and the fact that would change the call

**`IWM-mean_reversion-entry1-5-period10`, and the fact that would change the call is its
out-of-sample sharpe margin.** It carries the highest in-sample sharpe of the five passing
rules at **1.5225** across **70 in-sample trades**, with the lowest max drawdown at **0.044**
— 0.206 points of headroom against the 0.25 ceiling — and 22 out-of-sample trades at
sharpe **0.8070**, the thinnest margin of the passing rules against the 0.5 floor (0.307
points of headroom). The rule passes every criterion, but its out-of-sample sharpe is the
closest to failure of any passer; a sub-0.5 print on a refresh would demote it immediately,
even though its in-sample metrics are untouched. Its out-of-sample profit factor of 7.65 and
hit rate of 0.57 suggest the edge is durable, but the OOS sharpe is the gate.

## What has moved since the last refresh is the registry, and it moved the same way again

**The candidate file has not moved** — still the 2026-11-26T22:22:54.702Z file, now 2h49m
older than the market file it is measured against (2026-11-27T01:32:10.237Z). That age is
not a stale measurement: the series underneath end on the 2026-11-25 close, exactly where the
market file's nasdaq and kraken series still end.

**At the 01:32:09Z cycle the registry re-promoted the same four of its promoted rules** —
`AAPL-trend-fast10-slow20` (01:32:09.719Z), `GLD-momentum-lookback30-threshold0-02`
(01:32:09.761Z), `GLD-momentum-lookback30-threshold0` (01:32:09.776Z) and
`XMRUSD-mean_reversion-entry2-period30` (01:32:09.805Z) — each rewriting `promotedAt`, on top
of the same four re-signings at 00:42:09Z, 00:52:09Z and 01:02:09Z.
**`IWM-mean_reversion-entry1-5-period10` was not among them: its `promotedAt` still reads
2026-11-22T19:42:51.514Z**, with revalidation entries at 2026-11-26T19:43:15.659Z and
2026-11-22T19:42:51.514Z.

**That is the fact to carry out of this patrol: the strongest candidate in the office is the
only promoted rule whose registry evidence is not refreshed every ten minutes.** Its metrics
are unchanged and still clear every criterion, so this is a freshness observation about the
record — but it is the same rule the thesis rests on, and the one whose OOS sharpe of 0.8070
is the thinnest margin of the passing rules.

## The five passing candidates

| Rule | bars | in sharpe | oos sharpe | oos trades | trades | in DD | oos DD | PF | hit |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| AAPL-trend-fast10-slow20 | 303 | 1.17 | **1.73** | **11** | 40 | 0.124 | **0.049** | **11.25** | 0.75 |
| GLD-momentum-lookback30-threshold0 | 303 | 1.43 | 1.63 | 26 | 97 | 0.139 | 0.097 | 4.97 | 0.82 |
| **IWM-mean_reversion-entry1-5-period10** | **303** | **1.52** | **0.81** | **22** | 70 | **0.044** | 0.037 | 7.65 | 0.57 |
| GLD-momentum-lookback30-threshold0-02 | 303 | 1.39 | 1.42 | 24 | 93 | 0.139 | 0.069 | 4.38 | 0.73 |
| XMRUSD-mean_reversion-entry2-period30 | 724 | 1.07 | 1.43 | 29 | 81 | 0.236 | 0.112 | 3.17 | 0.49 |

**IWM-mean_reversion-entry1-5-period10 has the highest in-sample sharpe and the thinnest
out-of-sample sharpe margin** of the passing rules (0.807 vs a 0.5 floor, 0.307 points of
headroom). AAPL-trend-fast10-slow20 has the best OOS sharpe (1.73) but the thinnest OOS
trade evidence (11 held-out trades against a floor of 10 — one adverse trade and the rule
fails outright). **XMRUSD-mean_reversion-entry2-period30 has the most bars (724) and the
most OOS trades (29), but its in-sample drawdown of 0.236 leaves only 0.014 of headroom
against the 0.25 ceiling.** GLD-momentum-lookback30-threshold0-02 sits between the two GLD
variants with slightly lower metrics. The shortlist has not moved since 22:22Z; the registry
has, and for the fourth cycle running it re-signed four of its promoted rules while leaving
the one the call rests on signed on 2026-11-22.

## The near-miss one trade from passing

**`CL-mean_reversion-entry1-period10` fails only the out-of-sample trade count — 9 against a
floor of 10** — while carrying the best out-of-sample sharpe in the file (**4.49**), an
in-sample sharpe of 1.19, 46 in-sample trades and a drawdown of 0.092. It is one held-out
trade from standing. Its instrument is untradable on data grounds (CL is refused for 30.5%
of its expected sessions missing), so the office would not trade it even if it passed.

**`AAPL-trend-fast10-slow20` fails the out-of-sample trade count threshold by the slimmest
margin** — 11 held-out trades against a floor of 10. One additional adverse trade and the
rule would flip to fail.

Sharpe alone accounts for 32 of the 35 non-passing candidates; the rest fail on trade count
(12), held-out trade count (19) or drawdown (6).

## One-line report

**`IWM-mean_reversion-entry1-5-period10` is still the strongest candidate — 303 bars, 1.5225
in-sample sharpe, 0.8070 out-of-sample sharpe on 22 trades, the lowest drawdown of the
passing rules at 0.044, and the fact that would change the call is its out-of-sample sharpe
margin of 0.307 points above the 0.5 floor. The shortlist has not moved since 22:22Z; the
registry has, and for the fourth cycle running it re-signed four of its promoted rules while
leaving the one the call rests on signed on 2026-11-22.**

---
*Standing refresh by the orchestrator for board task `task_099uan` (owner `ai_engineer`). No
file other than this report was written; no order was placed; no limit was changed.*