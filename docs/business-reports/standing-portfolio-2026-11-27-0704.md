# Standing portfolio patrol — 2026-11-27 07:04 (office clock, Asia/Jakarta)

**Read by the orchestrator** (no delegation: the tick's three delegations went to the three
substantive tasks, and this standing patrol is the portfolio owner's quarter-hour work).

**Sources, read only:** `/home/stocks/state/business-snapshot.json` (`generatedAt`
1795737730170 = 2026-11-27 00:02:10Z = 07:02 WIB) and `/home/stocks/state/business-market.json`.
Every number below is copied from those two files. Nothing was traded, configured or written to
state.

## Capital

| Line | IDR | Source |
|---|---|---|
| Capital | 1,000,000.00 | `capital.amount` |
| NAV | 933,129.87 | `account.nav` |
| Cash | 933,411.28 | `account.cash` |
| Gross exposure | 284,509.04 | `account.gross` |
| Net exposure | -281.41 | `account.net` |
| Realised P&L | -63,738.22 | `account.realizedPnl` |
| Fees paid | 6,919.48 | `account.feesPaid` |
| Drawdown | 6.687% | `account.drawdownPct` |
| Leverage | 0.3049x | `account.leverage` |

The book is 66,870.13 IDR below the capital it started with: 63,738.22 of realised losses and
6,919.48 of fees, against 3,787.57 of unrealised gain on what is still open.

## Exposure

| Position | Side | Units | Value IDR | % of NAV | Unrealised IDR | Market |
|---|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 142,113.82 | 15.23% | +1,266.44 | equities |
| GLD | sell | 0.023709775007278763 | 142,395.23 | 15.26% | +2,521.14 | etfs |

Gross is 30.49% of NAV and leverage is 0.3049x, so 69.51% of the book is in cash and the
positions are near-neutral to each other (net -281.41). Limits in force and the room left:
one instrument 20% of NAV (both positions at 76% of it), whole book 100% (30.5% used),
leverage 2x (0.30x used), drawdown 25% (6.69% used), a day may not lose 5% (0.03% used
today), 6 open positions (2 open), 20 trades a day (0 today), kill switch off.

The desk skipped every standing rule this cycle and placed no order:
GLD-momentum-lookback30-threshold0 and GLD-momentum-lookback30-threshold0-02 and
AAPL-trend-fast10-slow20 "already at target"; IWM-mean_reversion-entry1-5-period10 and
XMRUSD-mean_reversion-entry2-period30 "no entry signal". Zero risk-engine refusals, because
no order reached the risk engine.

## One risk

**The repair of the drawdown depends on the market, not on the office.** Every one of the
five standing rules declined to trade this cycle — three are already at target and two have
no entry signal — so the 6.69% that separates the book from its capital can only be repaired
by the two positions already open. Those two are the whole exposure, and both carry more of
the loss than they have of the gain: the book is net -281.41 on gross exposure of 284,509.04.
The nearest limit in use is the per-instrument cap, at 76% on each position (15.23% and
15.26% of NAV against 20%); the drawdown limit, the one that would actually hurt, has 18.31
points of room, which is where the office's attention should sit.

## One opportunity

**The office is holding 933,411.28 IDR of cash with four of its six position slots free and
69.51% of its gross limit unused, while the standing rules that would use it have declined
to fire.** The measured shortlist still carries rules that clear all five promotion
criteria, and today's thesis argued the GLD 30-bar momentum rule on the evidence
(in-sample Sharpe 1.43, out-of-sample 1.63 over 26 out-of-sample trades, all five criteria
clear). That rule already stands. The opportunity is not a new rule: it is idle capacity
waiting for one of the standing rules to fire, and the office's job is to be ready and
correct on the day it does — which is what today's validation and compliance work is for.

Three instruments are untradable today and must not be traded: NVDA (a 31.5% session move
on 2026-11-23, beyond the 30% a stock may move in a session), CL (30.5% of expected
sessions missing) and GC (no cached series). The desk already refuses them on that verdict.

## One action

**Hold both positions to the closing conditions the position review names, and let the
book stay in cash until a standing rule fires.** No new risk is warranted while the book is
under water and every rule is on hold; and if the market moves against either position, the
close is a risk-reducing order and the risk engine must accept it — which, since this
morning, it does.

---

*Standing patrol by the orchestrator for board task `task_2kz0oc` (owner `po`). No file other
than this report was written; no order was placed; no limit was changed.*
