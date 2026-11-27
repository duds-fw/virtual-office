# Standing thesis refresh — 2026-11-27 08:12 (office clock, Asia/Jakarta)

Lane: Thesis · Task: `task_1d6sxl` · Owner: ai_engineer
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan).

**Source, read only:** `/home/stocks/state/business-candidates.json` (`generatedAt`
1795731774702 = 2026-11-26T22:22:54.702Z): 40 candidates from a menu of 41, **1,148
parameterisations evaluated**, 5 passing. Criteria in force (`criteria` in the same file):
in-sample sharpe ≥ 1.0, max drawdown ≤ 0.25, trades ≥ 30, out-of-sample trades ≥ 10,
out-of-sample sharpe ≥ 0.5. The registry's re-measurement was read alongside it, from
`/home/stocks/state/strategies.json`.
**Baseline:** `standing-thesis-2026-11-27-0801.md`.

## The strongest candidate now, and the fact that would change the call

**`XMRUSD-mean_reversion-entry2-period30`, and the fact that would change the call is its
drawdown geometry.** It is the only candidate measured on **724 daily bars from 2024-12-02
to 2026-11-25** — the longest history the office holds and the only sample spanning a full
crypto cycle — and it carries the largest held-out sample of the five passing rules: **29
held-out trades at sharpe 1.43** against 81 in-sample trades at sharpe 1.07, profit factor
3.17, hit rate 0.49. The edge is in the payoff ratio, not in the hit rate. **The fact that
would change the call is the drawdown: in-sample 0.236 against the 0.25 ceiling — 1.4 points
of headroom — while its out-of-sample drawdown is only 0.112, less than half the in-sample
figure.** The damage is concentrated in the training half of the sample; if the same regime
reappears in the held-out half, the out-of-sample drawdown roughly doubles toward the
ceiling and the rule is demoted on the drawdown check alone, with its sharpe intact.

## What has moved since the last refresh is the registry, and it moved the same way again

**The candidate file has not moved** — still the 2026-11-26T22:22:54.702Z file, now 2h49m
older than the market file it is measured against (2026-11-27T01:12:10.107Z). That age is
not a stale measurement: the series underneath end on the 2026-11-25 close, exactly where the
market file's nasdaq and kraken series still end.

**At the 01:12:09Z cycle the registry re-promoted the same four of its five promoted rules**
— `AAPL-trend-fast10-slow20` (01:12:09.719Z), `GLD-momentum-lookback30-threshold0-02`
(01:12:09.761Z), `GLD-momentum-lookback30-threshold0` (01:12:09.776Z) and
`IWM-mean_reversion-entry1-5-period10` (01:12:09.791Z) — each rewriting `promotedAt`, on top
of the same four re-signings at 00:42:09Z, 00:52:09Z and 01:02:09Z.
**`XMRUSD-mean_reversion-entry2-period30` was not among them for the fourth cycle running:
its `promotedAt` still reads 2026-11-22T19:42:51.514Z**, with a single `revalidated` entry
at 2026-11-26T19:43:15.659Z.

**That is the fact to carry out of this patrol: the strongest candidate in the office is the
only promoted rule whose registry evidence is not refreshed every ten minutes.** Its metrics
are unchanged and still clear every criterion, so this is a freshness observation about the
record — but it is the same rule the thesis rests on, and the one whose drawdown has only
1.4 points of headroom.

## The five passing candidates, unchanged

| Rule | bars | ois sharpe | oos sharpe | oos trades | trades | DD | oos DD | PF | hit |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| AAPL-trend-fast10-slow20 | 303 | 1.17 | **1.73** | **11** | 40 | 0.124 | **0.049** | **11.25** | 0.75 |
| GLD-momentum-lookback30-threshold0 | 303 | 1.43 | 1.63 | 26 | 97 | 0.139 | 0.097 | 4.97 | 0.82 |
| XMRUSD-mean_reversion-entry2-period30 | **724** | 1.07 | 1.43 | **29** | 81 | **0.236** | 0.112 | 3.17 | 0.49 |
| GLD-momentum-lookback30-threshold0-02 | 303 | 1.39 | 1.42 | 24 | 93 | 0.139 | 0.069 | 4.38 | 0.73 |
| IWM-mean_reversion-entry1-5-period10 | 303 | **1.52** | 0.81 | 22 | 70 | 0.044 | 0.037 | 7.65 | 0.57 |

**AAPL-trend-fast10-slow20 has the best numbers and the thinnest evidence** (11 held-out
trades against a floor of 10 — one adverse trade and the rule fails outright), and
**IWM-mean_reversion-entry1-5-period10 has the best in-sample sharpe and the weakest
out-of-sample sharpe** (it passes because the floor is 0.5, which it clears by 0.31 while
AAPL clears it by 1.23).

## The near-miss one trade from passing

**`CL-mean_reversion-entry1-period10` fails only the out-of-sample trade count — 9 against a
floor of 10** — while carrying the best out-of-sample sharpe in the file (**4.49**), an
in-sample sharpe of 1.19, 46 in-sample trades and a drawdown of 0.092. It is one held-out
trade from standing. Its instrument is untradable on data grounds (CL is refused for 30.5%
of its expected sessions missing), so the office would not trade it even if it passed.

Sharpe alone accounts for 32 of the 35 non-passing candidates; the rest fail on trade count
(12), held-out trade count (19) or drawdown (6).

## One-line report

**`XMRUSD-mean_reversion-entry2-period30` is still the strongest candidate — 724 bars, 29
held-out trades at out-of-sample sharpe 1.43, the only rule measured across a full crypto
cycle — and the fact that would change the call is its drawdown geometry: 0.236 in-sample
against the 0.25 ceiling with an out-of-sample drawdown of only 0.112. The shortlist has not
moved since 22:22Z; the registry has, and for the fourth cycle running it re-signed four of
its five promoted rules while leaving the one the call rests on signed on 2026-11-22.**

---

*Standing refresh by the orchestrator for board task `task_1d6sxl` (owner `ai_engineer`). No
file other than this report was written; no order was placed; no limit was changed.*
