# Standing execution-book patrol — 2026-11-27 07:35 (office clock, Asia/Jakarta)

Lane: Monitoring · Task: `task_b4kcsi` · Owner: trader_execution
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan; this standing patrol is the execution book's quarter-hour work).

**Source, read only:** `/home/stocks/state/business-snapshot.json` (`generatedAt`
1795738930001 = 2026-11-27T00:22:10Z = 07:22:10 WIB). Nothing was traded, configured or
written to state.

## The book

| Position | Side | Units | Mark IDR | Value IDR | % of NAV | Unrealised IDR | 1d | 5d | 20d | Standing rule |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---|
| AAPL | buy | 0.02179093985297899 | 6,521,692.78 | 142,113.82 | 15.2298% | **+1,266.44** | +0.43% | +0.89% | +3.42% | `AAPL-trend-fast10-slow20` (promoted) |
| GLD | sell | 0.023709775007278763 | 6,005,760.45 | 142,395.23 | 15.2600% | **+2,521.14** | +0.61% | −4.03% | −12.33% | `GLD-momentum-lookback30-threshold0` (promoted) |

Two positions, gross 284,509.04 IDR (30.49% of NAV), net −281.41 IDR, unrealised +3,787.57
IDR. Cash 933,411.28 IDR; 4 of 6 position slots and 20 of 20 daily trades unused.

**Nothing in the execution book has changed.** The newest order in the office's history is
`ord_mwu2xtwj001` (GLD sell 5,070.14 IDR, 2026-11-24T02:32:47.779Z) — **2.9 days old** — and
the desk skipped all five standing rules at the 00:22:09Z cycle (three "already at target",
two "no entry signal"). No fill, no partial, no working order, no rejected order.

## What I would close

**Nothing, today.** Both positions are inside their limits with room, both are carried by a
promoted rule, and the mark is two sessions old, so a close now would be a decision made on
a stale price for a position that is in profit. What each position needs is its own rule's
exit, not an execution judgement:

| Position | What I would close | On what condition | How it must execute |
|---|---|---|---|
| AAPL long | the whole 142,113.82 IDR | `AAPL-trend-fast10-slow20` signals the 10-bar fast moving average back below the 20-bar slow one — the rule's own exit. On the desk's target weight, a close to zero. | A close is risk-reducing: the risk engine must accept it, and since 2026-11-26 it does — the kill switch no longer blocks a risk-reducing order |
| GLD short | the whole 142,395.23 IDR | `GLD-momentum-lookback30-threshold0` signals a 30-bar momentum reading above the threshold of 0 — the rule's own exit. On the desk's target weight, a close to zero. | Same: a close is risk-reducing and must be accepted by the risk engine |

**The two conditions that would override the rules and force a close** are the office's, not
the market's: the drawdown limit at 25% (today 6.687%, 18.31 points of room) and the
per-instrument cap at 20% of NAV (today 15.26% on GLD, 4.74 points of room — and a *raise*
in the position is not a close, so this is not a closing trigger; it is an entry limit).
Neither is near.

## One thing worth naming

**The short is carried by one rule while two are promoted on the same instrument.** GLD has
two standing rules — `GLD-momentum-lookback30-threshold0` and
`GLD-momentum-lookback30-threshold0-02` (the same 30-bar momentum at a +2% threshold) — and
the desk skipped both as "already at target" this morning. The book's only record of which
rule owns the short is the `strategyId` on a single order
(`ord_mwu2xtwj001`, 2026-11-24). **The two rules can disagree about the exit** — one fires
at momentum above 0, the other above +2% — and the book has no position-level record of
which of them is in force. If they diverge, the office could be holding a short that one rule
would have closed hours before the other said so. That is a bookkeeping gap on the
execution book, and it is the one thing on this patrol's list that is worth a decision.

## One-line report

**Nothing to close and nothing has changed: two positions, both inside their caps and both
on promoted rules — AAPL long 142,113.82 IDR (+1,266.44) and GLD short 142,395.23 IDR
(+2,521.14), 30.49% gross, the newest order 2.9 days old — and the one thing worth naming
is that the short is carried by one of two promoted GLD rules with no record of which.**

---

*Standing patrol by the orchestrator for board task `task_b4kcsi` (owner `trader_execution`).
No file other than this report was written; no order was placed; no limit was changed.*
