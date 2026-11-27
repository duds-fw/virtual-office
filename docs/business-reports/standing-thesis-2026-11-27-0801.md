# Standing thesis refresh — 2026-11-27 08:01 (office clock, Asia/Jakarta)

Lane: Thesis · Task: `task_vqcrb0` · Owner: ai_engineer
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan; this standing refresh is the AI engineer's lane).

**Sources, read only:** `/home/stocks/state/business-candidates.json` (`date` 2026-11-27,
`generatedAt` 1795731774702 = 2026-11-26T22:22:54.702Z): 40 candidates from a menu of 41,
**1,148 parameterisations evaluated**, 5 of them passing. Promotion criteria in force
(`criteria` in the same file): in-sample sharpe ≥ 1.0, max drawdown ≤ 0.25, trades ≥ 30,
out-of-sample trades ≥ 10, out-of-sample sharpe ≥ 0.5. The registry's own re-measurement
was read alongside it, from `/home/stocks/state/strategies.json` and the snapshot's
`strategies` block (both written at the 00:52:10Z cycle).
**Baseline:** `standing-thesis-2026-11-27-0736.md` (this morning's earlier refresh).

## The strongest candidate now, and the fact that would change the call

**`XMRUSD-mean_reversion-entry2-period30`, and the fact that would change the call is still
its drawdown geometry.** The rule is the strongest candidate in the file for the same reason
it was this morning: it is the only candidate measured on **724 daily bars from 2024-12-02
to 2026-11-25** — the longest history the office holds and the only sample spanning a full
crypto cycle — and it carries the largest held-out sample of the five passing rules, **29
held-out trades at sharpe 1.43** against 81 in-sample trades at sharpe 1.07, profit factor
3.17, hit rate 0.49. The edge is in the payoff ratio, not in the hit rate: it wins on sample
size and history, not on accuracy. **The fact that would change the call is its drawdown:
in-sample drawdown 0.236 against the 0.25 ceiling — 1.4 points of headroom — while its
out-of-sample drawdown is only 0.112, less than half the in-sample figure.** That asymmetry
says the damage is concentrated in the training half of the sample and the held-out half has
not yet paid it. If the same regime reappears in the held-out half, the out-of-sample
drawdown roughly doubles toward the ceiling and the rule is demoted on the drawdown check
alone, with its sharpe intact.

## What has moved since the last refresh is the evidence, not the shortlist

**The candidate file itself has not moved** — it is still the 2026-11-26T22:22:54.702Z file,
now **2h29m older** than the market file it is measured against (2026-11-27T00:52:10.025Z).
That age is *not* a stale measurement: the bar series underneath it end on the 2026-11-25
close, exactly where the market file's nasdaq and kraken series still end, and every return,
bar count and limit figure in the file matches the market file as it stands.

**The registry moved, and it moved asymmetrically.** At the 00:42:09Z and again at the
00:52:09Z cycles the registry **re-promoted four of the five promoted rules** —
`AAPL-trend-fast10-slow20` (promotedAt 2026-11-27T00:52:09.688Z),
`GLD-momentum-lookback30-threshold0` (00:52:09.742Z),
`GLD-momentum-lookback30-threshold0-02` (00:52:09.728Z) and
`IWM-mean_reversion-entry1-5-period10` (00:52:09.756Z) — each rewriting `promotedAt`.
**`XMRUSD-mean_reversion-entry2-period30` was not among them.** Its `promotedAt` still reads
**2026-11-22T19:42:51.514Z** and its last registry entry is a `revalidated` at
2026-11-26T19:43:15.659Z ("the fresh measurement still clears the promotion criteria").

**That is worth naming: the strongest candidate in the office carries the least fresh
registry evidence of the five.** Four rules were re-signed within the last ten minutes; the
one the thesis rests on was last signed four days ago and has only been revalidated once.
The metrics behind it are unchanged and still pass every criterion, so this is a freshness
observation about the record, not a doubt about the rule.

## The five passing candidates, unchanged

| Rule | bars | ois sharpe | oos sharpe | oos trades | trades | DD | oos DD | PF | hit |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| AAPL-trend-fast10-slow20 | 303 | 1.17 | **1.73** | **11** | 40 | 0.124 | **0.049** | **11.25** | 0.75 |
| GLD-momentum-lookback30-threshold0 | 303 | 1.43 | 1.63 | 26 | 97 | 0.139 | 0.097 | 4.97 | 0.82 |
| XMRUSD-mean_reversion-entry2-period30 | **724** | 1.07 | 1.43 | **29** | 81 | **0.236** | 0.112 | 3.17 | 0.49 |
| GLD-momentum-lookback30-threshold0-02 | 303 | 1.39 | 1.42 | 24 | 93 | 0.139 | 0.069 | 4.38 | 0.73 |
| IWM-mean_reversion-entry1-5-period10 | 303 | **1.52** | 0.81 | 22 | 70 | 0.044 | 0.037 | 7.65 | 0.57 |

Two things in that table decide the order, and both are about evidence rather than numbers:
**AAPL-trend-fast10-slow20 has the best numbers and the thinnest evidence** (11 held-out
trades against a floor of 10 — one adverse trade and the rule fails outright), and
**IWM-mean_reversion-entry1-5-period10 has the best in-sample sharpe and the weakest
out-of-sample sharpe** (it passes because the floor is 0.5, which it clears by 0.31 while AAPL
clears it by 1.23).

## The near-miss one trade from passing

**`CL-mean_reversion-entry1-period10` fails only the out-of-sample trade count — 9 against a
floor of 10** — while carrying the best out-of-sample sharpe in the file (**4.49**), an
in-sample sharpe of 1.19, 46 in-sample trades and a drawdown of 0.092. It is one held-out
trade from standing. Its instrument is untradable on data grounds (CL is refused for 30.5%
of its expected sessions missing), so the office would not trade it even if it passed; as a
measure of the menu, it is the closest the office has come to a sixth passing rule.

The wider near-miss pool fails on the **sharpe** check alone, and many of them have better
out-of-sample evidence than the rules that pass: `COMP-mean_reversion-entry2-period30`
(sharpe 0.81 against 1.0, out-of-sample 2.32, drawdown 0.040),
`QQQ-mean_reversion-entry2-period30` (0.61 / 2.23),
`AAPL-mean_reversion-entry1-5-period10` (−0.10 / 2.32) and
`AUDUSD-momentum-lookback30-threshold0` (0.76 / 1.88). Across the 35 non-passing candidates
the failing checks are: sharpe 32, out-of-sample trades 19, trades 12, drawdown 6 — **sharpe
alone accounts for most of the rejections**.

## One thing that does not survive the check

**`exchange/verdicts/XLE-trend-fast10-slow20.json` asserts an in-sample sharpe of 1.81, an
out-of-sample sharpe of 2.26 and 61 trades; the office measures 1.32, −1.14 and 55 on the
same 303 bars.** The verdict file is stale, and the office's own criteria check caught it.
Nothing unsafe followed, but the file is still on disk and would mislead any reader who
trusts it over the office's measurement.

## One-line report

**`XMRUSD-mean_reversion-entry2-period30` is still the strongest candidate — 724 bars, 29
held-out trades at out-of-sample sharpe 1.43, the only rule measured across a full crypto
cycle — and the fact that would change the call is its drawdown geometry: 0.236 in-sample
against the 0.25 ceiling with an out-of-sample drawdown of only 0.112. The shortlist file
has not moved since 22:22Z; the registry moved instead, and moved asymmetrically: four
promoted rules were re-signed at 00:42Z and 00:52Z, while XMRUSD — the one the call rests on
— was last signed on 2026-11-22 and only revalidated on 2026-11-26.**

---

*Standing refresh by the orchestrator for board task `task_vqcrb0` (owner `ai_engineer`). No
file other than this report was written; no order was placed; no limit was changed.*
