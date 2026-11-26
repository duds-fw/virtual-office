# Standing execution-book patrol — 2026-11-27 03:45

Lane: Monitoring · Task: task_4me30j · Owner: trader
Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-27, `generatedAt`
1795722195796 = 2026-11-26T19:43:15Z), after this tick's desk run.
Mark prices are the office's own last closes: AAPL 355.58, GLD 6,005,760.45 IDR.

**Two open positions. Nothing has changed, and the desk would close neither tonight.**

## Every open position

### 1. AAPL — long 0.02179093985297899 units

| | |
|---|---|
| Side / units | buy / 0.02179093985297899 |
| Last price | 6,521,692.78 IDR (close 355.58 on 2026-11-25) |
| Position value | **142,113.82 IDR = 15.23% of NAV** |
| Unrealised P&L | **+1,266.44 IDR** (a return on the position cannot be stated: the cost basis is not recorded) |
| Backing rule | `AAPL-trend-fast10-slow20` (promoted, sharpe 1.17 in-sample / 1.73 out-of-sample) |
| Desk decision this run | **skipped — "already at target"** |
| Cost basis | not recorded in the snapshot; the pre-window basis lies outside the retained orders array |
| 20d / 5d / 1d | **+3.42%** / +0.89% / +0.43% |

**Would I close it? No.** The rule that owns it is promoted and the desk's own decision this
cycle was "already at target" — the position is at the weight the rule wants, and the rule
wants it because the trend is up (AAPL is the only name in the office's book that is up over
twenty days). The unrealised gain is small, but the position is not the problem: the entry
was sized at 15% of NAV, inside the 20% cap, and the trend that opened it has not closed.
Closing it would be a discretionary override of a promoted rule on a rule's own green
signal, and the office has no mandate for that.

### 2. GLD — short 0.023709775007278763 units

| | |
|---|---|
| Side / units | sell / 0.023709775007278763 |
| Last price | 6,005,760.45 IDR |
| Position value | **142,395.23 IDR = 15.26% of NAV** |
| Unrealised P&L | **+2,521.14 IDR** (cost basis not recorded, so no return percentage is stated) |
| Backing rule | `GLD-momentum-lookback30-threshold0` (and `-02`), both promoted; both skipped as "already at target" |
| Desk decision this run | **skipped — "already at target"** |
| Cost basis | not recorded in the snapshot |
| 20d / 5d / 1d | **−12.33%** / −4.03% / +0.61% |

**Would I close it? No.** Both GLD rules are promoted and both say the position is at target;
the short is +2,521.14 IDR because gold has fallen 12.33% in twenty days, which is the move
the momentum rule is built to hold. The one thing that would change the answer is a close
below the 30-bar mean that the momentum rule measures, and the office's own last close
(+0.61% on the day) is not that.

## The rest of the book

- **28 orders, 28 fills, 0 refusals** on record. Every order is a `market` order; 15 buys,
  13 sells. The newest order is **2026-11-24T02:32:47Z — 2.71 days old**. The desk placed
  nothing in that window and nothing tonight.
- **4 of the 28 are orphan exits** whose own reason names a rule that had lost its standing
  (`orphan exit: strategy "…" is not promoted`). They are why the book got to two positions
  rather than six; each was approved as risk-reducing, which is correct.
- **5 strategies were skipped this run**: GLD-momentum-lookback30-threshold0 ("already at
  target"), IWM-mean_reversion-entry1-5-period10 ("no entry signal"),
  AAPL-trend-fast10-slow20 ("already at target"),
  XMRUSD-mean_reversion-entry2-period30 ("no entry signal"),
  GLD-momentum-lookback30-threshold0-02 ("already at target"). **0 orders, 0 fills, 0
  refusals.** There is no candidate entry in the office's own rules today, and the two
  positions that are open are both being held by the rule that opened them.
- The book is **matched, not hedged**: gross 284,509.04 IDR, net −281.41 IDR. AAPL long and
  GLD short do not offset each other.

## One-line report

Nothing has changed: **AAPL long 142,113.82 IDR (15.23% of NAV, +1,266.44 unrealised) and
GLD short 142,395.23 IDR (15.26%, +2,521.14)** — both at their promoted rules' target weight,
both skipped as "already at target" by the desk, and I would close neither; the last order in
the office's history is 2.71 days old and tonight placed 0 orders, 0 fills and 0 refusals.
