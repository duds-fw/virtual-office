# Standing thesis refresh — 2026-11-27 07:36 (office clock, Asia/Jakarta)

Lane: Thesis · Task: `task_lsguyp` · Owner: aie
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan; this standing refresh is the AI engineer's lane).

**Source, read only:** `/home/stocks/state/business-candidates.json` (`date` 2026-11-27,
`generatedAt` 1795731774702 = 2026-11-26T22:22:54Z): 40 candidates from a menu of 41,
**1,148 parameterisations evaluated**. Promotion criteria in force (`criteria` in the same
file): in-sample sharpe ≥ 1.0, max drawdown ≤ 0.25, trades ≥ 30, out-of-sample trades ≥ 10,
out-of-sample sharpe ≥ 0.5. The registry's own re-measurement at 2026-11-27T00:22:09Z was
read alongside it, from `/home/stocks/state/strategies.json`.
**Baseline:** `standing-thesis-2026-11-27-0345.md` (this morning's earlier refresh).

## The strongest candidate now, and the fact that would change the call

**`XMRUSD-mean_reversion-entry2-period30`, and the fact that would change the call is still
its drawdown geometry.** The rule is the strongest candidate in the file for the same reason
it was this morning: it is the only candidate measured on **724 daily bars from 2024-12-02
to 2026-11-25**, the longest history the office holds and the only sample that spans a
full crypto cycle, and it carries the largest held-out sample of the five passing rules —
**29 held-out trades at sharpe 1.43** against 81 in-sample trades at sharpe 1.07, profit
factor 3.17, hit rate 0.49. The edge is in the payoff ratio, not in the hit rate: it wins on
sample size and history, not on accuracy. **The fact that would change the call is its
drawdown: in-sample drawdown 0.236 against the 0.25 ceiling — 1.4 points of headroom — while
its out-of-sample drawdown is only 0.112, less than half the in-sample figure.** That
asymmetry says the damage is concentrated in the training half of the sample and the
held-out half has not yet paid it. If the same regime reappears in the held-out half, the
out-of-sample drawdown roughly doubles toward the ceiling and the rule is demoted on the
drawdown check alone, with its sharpe intact.

**What has moved since the last refresh is the evidence, not the shortlist.** The candidate
file itself is unchanged since 2026-11-26T22:22:54Z — 1h59m older than the market file it is
measured against (2026-11-27T00:22:09Z). That age is *not* a stale measurement: the bar
series underneath it end on the 2026-11-25 close, exactly where the market file's nasdaq and
kraken series still end. But the **desk's own re-measurement at 00:22:09Z is new evidence
in the thesis lane today**, and it cut both ways: it re-signed all five promoted rules
(`AAPL-trend-fast10-slow20` sharpe 1.17 / held-out 1.73 on 303 bars;
`GLD-momentum-lookback30-threshold0` 1.43 / 1.63; `GLD-momentum-lookback30-threshold0-02`
1.39 / 1.42; `IWM-mean_reversion-entry1-5-period10` 1.52 / 0.81;
`XMRUSD-mean_reversion-entry2-period30` 1.07 / 1.43 on 724), and it **refused six others**,
each naming the failing measure: `XLE-trend-fast10-slow20` (out-of-sample sharpe −1.14),
`XOM-trend-fast10-slow30` (0.31), `XOM-trend-fast15-slow20` (−0.36),
`XOM-trend-fast10-slow40` (0.02 and 24 trades), `JPM-mean_reversion-entry1-5-period10`
(sharpe 0.55) and `CL-mean_reversion-entry1-period10` (9 out-of-sample trades).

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
trade from standing. Its instrument is untradable on data grounds (CL is refused for 30.5% of
its expected sessions missing), so the office would not trade it even if it passed; but as a
measure of the menu, it is the closest the office has come to a sixth passing rule.

The wider near-miss pool fails on the **sharpe** check alone, and every one of them has
better out-of-sample evidence than the rules that pass: `COMP-mean_reversion-entry2-period30`
(sharpe 0.81 against 1.0, out-of-sample 2.32, drawdown 0.040),
`QQQ-mean_reversion-entry2-period30` (0.61 / 2.23), `AAPL-mean_reversion-entry1-5-period10`
(−0.11 / 2.32) and `AUDUSD-momentum-lookback30-threshold0` (0.76 / 1.88). These are rules
that looked good on the half the office did not price.

## One thing that does not survive the check

**`exchange/verdicts/XLE-trend-fast10-slow20.json` asserts an in-sample sharpe of 1.81, an
out-of-sample sharpe of 2.26 and 61 trades; the office measures 1.32, −1.14 and 55 on the
same 303 bars.** The verdict file is stale, and the office's own criteria check caught it —
that is why the rule was refused at 00:22:09Z. Nothing unsafe followed, but the file is
still on disk and would mislead any reader who trusts it over the office's measurement.

## One-line report

**`XMRUSD-mean_reversion-entry2-period30` is still the strongest candidate — 724 bars, 29
held-out trades at out-of-sample sharpe 1.43, the only rule measured across a full crypto
cycle — and the fact that would change the call is its drawdown geometry: 0.236 in-sample
against the 0.25 ceiling with an out-of-sample drawdown of only 0.112.** The shortlist file
itself has not moved since 22:22Z, but the desk's 00:22Z re-measurement is new evidence: five
rules re-signed, six refused.

---

*Standing refresh by the orchestrator for board task `task_lsguyp` (owner `aie`). No file
other than this report was written; no order was placed; no limit was changed.*
