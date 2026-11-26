# Standing thesis refresh — 2026-11-27 03:27

Lane: Thesis · Task: task_gr8ku1 · Owner: aie
Source: `/home/stocks/state/business-candidates.json` (date 2026-11-27, `generatedAt`
1795712529981 = 2026-11-26T17:02:09Z): 40 candidates selected from a menu of 41, **1,148
parameterisations evaluated**. Promotion criteria in force: in-sample sharpe ≥ 1.0, max
drawdown ≤ 0.25, trades ≥ 30, out-of-sample trades ≥ 10, out-of-sample sharpe ≥ 0.5.
Baseline for "what changed": `standing-thesis-2026-11-26-1643.md`.

## The strongest candidate now, and the fact that would change the call

**`XMRUSD-mean_reversion-entry2-period30` — and the call does not change.** It was the
strongest candidate at the 2026-11-26 16:43 patrol and it is still the strongest tonight, for
the same reason: it is the only rule in the file measured on **724 daily bars from
2024-12-02 to 2026-11-25**, the longest history the office holds and the only candidate whose
sample spans a full crypto cycle. Its out-of-sample record is **29 held-out trades at sharpe
1.43** — the largest held-out sample among the five passing rules — against 81 in-sample
trades at sharpe 1.07 and in-sample drawdown 0.236. It is a low-accuracy, high-payoff rule:
**hit rate 0.49**, profit factor 3.17.

The one fact that would change the call is its **drawdown geometry**. In-sample drawdown is
**0.236 against a 0.25 ceiling — 1.4 points of headroom on a rule the office prices** — while
its out-of-sample drawdown is only **0.112**, less than half the in-sample figure. That
asymmetry says the damage is concentrated in the *training* half of the sample: the held-out
half has not yet paid it. If the same regime reappears in the held-out half, the
out-of-sample drawdown roughly doubles toward the ceiling and the rule is demoted on the
drawdown check alone, with its sharpe intact.

## The five passing candidates

| Rule | bars | ois sharpe | oos sharpe | oos trades | trades | DD | oos DD | PF | hit |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| AAPL-trend-fast10-slow20 | 303 | 1.17 | **1.73** | **11** | 40 | 0.124 | **0.049** | **11.25** | 0.75 |
| GLD-momentum-lookback30-threshold0 | 303 | 1.43 | 1.63 | 26 | 97 | 0.139 | 0.097 | 4.97 | 0.82 |
| XMRUSD-mean_reversion-entry2-period30 | **724** | 1.07 | 1.43 | **29** | 81 | 0.236 | 0.112 | 3.17 | 0.49 |
| GLD-momentum-lookback30-threshold0-02 | 303 | 1.39 | 1.42 | 24 | 93 | 0.139 | 0.069 | 4.38 | 0.73 |
| IWM-mean_reversion-entry1-5-period10 | 303 | **1.52** | 0.81 | 22 | 70 | 0.044 | 0.037 | 7.65 | 0.57 |

Read the table as the office should read it, not as a leaderboard:

- **AAPL-trend-fast10-slow20 has the best numbers** (oos sharpe 1.73, oos DD 0.049, PF 11.25)
  and the **worst evidence**: 11 out-of-sample trades against a floor of 10. One adverse trade
  and the rule fails the `outOfSampleTrades` check outright, with its sharpe untouched.
- **IWM-mean_reversion-entry1-5-period10 has the best in-sample sharpe (1.52) and the worst
  out-of-sample sharpe (0.81)** — it passes because the out-of-sample floor is only 0.5. It
  clears that floor by 0.31 while AAPL clears it by 1.23. This is the rule most exposed to a
  criteria change.
- **XMRUSD wins on sample, not on quality.** 724 bars, 29 held-out trades, and the only rule
  with a full cycle behind it. Its 0.49 hit rate means the edge is entirely in the payoff
  ratio; a regime that truncates the right tail removes the rule without removing its trades.

## The near-misses, and the one that would overtake it

**`COMP-mean_reversion-entry2-period30`** is still the closest single-check miss, exactly as
at the 16:43 patrol: it fails **only the sharpe check** (0.81 against 1.0) while carrying
out-of-sample sharpe **2.32**, 10 out-of-sample trades, 31 in-sample trades and drawdown
**0.040** — the cleanest profile in the file. Two things worth noting about it: its 10
out-of-sample trades sit *exactly on* the floor, so it is one trade from failing a different
check; and it is on a nasdaq series that only just closed its one-session lag.

The wider near-miss pool is **AMZN**, and it is blocked by drawdown, not by sharpe. Five AMZN
mean-reversion rules fail on both counts, but the honest reading is that their **out-of-sample
sharpe is the best in the file** — `AMZN-mean_reversion-entry1-period20` at oos 4.45 on 28
out-of-sample trades — while their in-sample sharpe is 0.20 and their drawdown 0.302, past
the 0.25 ceiling. These are rules that looked good on the half the office did not price.
`AUDUSD-momentum-lookback30-threshold0` (ois 0.76, oos 1.88, 25 out-of-sample trades) is the
tidiest single-check miss in the file: one number, 0.24 away from the line.

## Promotion refusals and demotions on the record today

Six candidates were refused promotion today, each naming the failing measure: `CL`
(mean-reversion entry1 period10 — 9 out-of-sample trades), `JPM` (sharpe 0.55), `XLE`
(out-of-sample sharpe −1.14), `XOM` trend fast10-slow30 (0.31), `XOM` trend fast10-slow40
(0.02 on 24 trades) and `XOM` trend fast15-slow20 (−0.36). Two rules were demoted for the
same reasons: `XOM-trend-fast10-slow30` (out-of-sample sharpe 0.31) and
`CL-mean_reversion-entry1-period10` (9 out-of-sample trades).

## One-line report

**Unchanged call: `XMRUSD-mean_reversion-entry2-period30` remains the strongest candidate**
(out-of-sample sharpe 1.43 on 29 held-out trades, the only rule measured across a full crypto
cycle at 724 bars) — and the fact that would change it is its drawdown geometry: 0.236
in-sample against a 0.25 ceiling with an out-of-sample drawdown of only 0.112, so the held-out
half has not yet paid for the training half's losses.
