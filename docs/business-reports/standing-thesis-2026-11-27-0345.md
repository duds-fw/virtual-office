# Standing thesis refresh — 2026-11-27 03:45

Lane: Thesis · Task: task_qy9qk5 · Owner: aie
Source: `/home/stocks/state/business-candidates.json` (date 2026-11-27, `generatedAt`
1795712529981 = 2026-11-26T17:02:09Z): 40 candidates from a menu of 41, **1,148
parameterisations evaluated**. Promotion criteria in force: in-sample sharpe ≥ 1.0, max
drawdown ≤ 0.25, trades ≥ 30, out-of-sample trades ≥ 10, out-of-sample sharpe ≥ 0.5.
Baseline: `standing-thesis-2026-11-27-0327.md` (this morning's patrol, same file).

## The strongest candidate now, and the fact that would change the call

**`XMRUSD-mean_reversion-entry2-period30`, and the call does not change — because nothing has
been re-measured.** The shortlist file is byte-for-byte the one this morning's patrol read
(`generatedAt` 17:02:09Z, unchanged), so the honest report is that the thesis lane has not
moved, and the reason it has not moved is worth stating plainly: **the candidate file is
2 hours 41 minutes older than the market file it is measured against** (17:02:09Z against
19:43:15Z). That gap is *not* a stale measurement — the bar series the candidates were
measured on end on the 2026-11-25 close, which is exactly where the market file's nasdaq and
kraken series still end — but it does mean **no new evidence has entered the thesis lane
since 17:02Z**, and a rule promoted on it is promoted on a measurement the office has not
re-taken since the morning.

The strongest candidate is the same rule as this morning, for the same reason: it is the only
candidate measured on **724 daily bars from 2024-12-02 to 2026-11-25**, the longest history
the office holds and the only sample that spans a full crypto cycle. Its out-of-sample record
is **29 held-out trades at sharpe 1.43** — the largest held-out sample among the five
passing rules — against 81 in-sample trades at sharpe 1.07, in-sample drawdown 0.236,
profit factor 3.17 and a hit rate of 0.49. It wins on sample size and history, not on
accuracy: the edge is entirely in the payoff ratio.

**The fact that would change the call is its drawdown geometry.** In-sample drawdown is
**0.236 against a 0.25 ceiling — 1.4 points of headroom** — while its out-of-sample drawdown
is only **0.112**, less than half the in-sample figure. That asymmetry says the damage is
concentrated in the *training* half of the sample: the held-out half has not yet paid it. If
the same regime reappears in the held-out half, the out-of-sample drawdown roughly doubles
toward the ceiling and the rule is demoted on the drawdown check alone, with its sharpe
intact.

## The five passing candidates, unchanged

| Rule | bars | ois sharpe | oos sharpe | oos trades | trades | DD | oos DD | PF | hit |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| AAPL-trend-fast10-slow20 | 303 | 1.17 | **1.73** | **11** | 40 | 0.124 | **0.049** | **11.25** | 0.75 |
| GLD-momentum-lookback30-threshold0 | 303 | 1.43 | 1.63 | 26 | 97 | 0.139 | 0.097 | 4.97 | 0.82 |
| XMRUSD-mean_reversion-entry2-period30 | **724** | 1.07 | 1.43 | **29** | 81 | 0.236 | 0.112 | 3.17 | 0.49 |
| GLD-momentum-lookback30-threshold0-02 | 303 | 1.39 | 1.42 | 24 | 93 | 0.139 | 0.069 | 4.38 | 0.73 |
| IWM-mean_reversion-entry1-5-period10 | 303 | **1.52** | 0.81 | 22 | 70 | 0.044 | 0.037 | 7.65 | 0.57 |

Two things in that table decide the order, and both are about evidence rather than numbers:
**AAPL-trend-fast10-slow20 has the best numbers and the worst evidence** (11 held-out trades
against a floor of 10 — one adverse trade and the rule fails outright), and
**IWM-mean_reversion-entry1-5-period10 has the best in-sample sharpe and the worst
out-of-sample sharpe** (it passes because the out-of-sample floor is 0.5, which it clears by
0.31 while AAPL clears it by 1.23).

## The near-miss that would overtake it

**`COMP-mean_reversion-entry2-period30`** still fails **only the sharpe check** (0.81 against
1.0) while carrying out-of-sample sharpe **2.32**, 10 held-out trades, 31 in-sample trades
and drawdown **0.040** — the cleanest profile in the file. Its 10 held-out trades sit exactly
on the floor, so it is one trade from failing a different check. The wider near-miss pool is
**AMZN**, blocked by drawdown rather than sharpe: `AMZN-mean_reversion-entry1-period20` has
the best out-of-sample sharpe in the file (4.45 on 28 held-out trades) and an in-sample
sharpe of 0.20 with a 0.302 drawdown, past the 0.25 ceiling. These are rules that looked
good on the half the office did not price.

## One-line report

**Unchanged, and the reason is that nothing has been re-measured** — the shortlist file is
2h41m older than the market file and identical to this morning's read;
`XMRUSD-mean_reversion-entry2-period30` remains the strongest candidate (out-of-sample sharpe
1.43 on 29 held-out trades, the only rule measured across a full crypto cycle at 724 bars),
and the fact that would change the call is still its drawdown geometry: 0.236 in-sample
against a 0.25 ceiling with an out-of-sample drawdown of only 0.112.
