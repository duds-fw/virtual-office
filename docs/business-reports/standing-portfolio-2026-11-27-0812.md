# Standing portfolio patrol — 2026-11-27 08:12 (office clock, Asia/Jakarta)

Lane: Portfolio · Task: `task_4wpujz` · Owner: product_owner_product_manager
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan).

**Sources, read only:** `/home/stocks/state/business-snapshot.json` (`generatedAt`
1795741930128 = 2026-11-27T01:12:10.128Z = 08:12:10 WIB) and
`/home/stocks/state/business-market.json` (`generatedAt` 1795741930107 = 01:12:10.107Z).
Nothing was traded, configured or written to state.
**Baseline:** `standing-portfolio-2026-11-27-0803.md` (the 08:03 patrol) — the book has not
moved since it.

## Capital and exposure

| | IDR | % of NAV |
|---|---:|---:|
| Capital | 1,000,000.00 | — |
| NAV | 933,129.87 | 100% |
| Cash | 933,411.28 | 100.03% |
| Gross exposure | 284,509.04 | 30.4898% |
| Net exposure | −281.41 | −0.0302% |
| Realised P&L | −63,738.22 | — |
| Fees paid | 6,919.48 | — |
| Unrealised P&L | +3,787.57 | 0.4059% |
| Leverage | 0.3049x | limit 2.0x |
| Drawdown | 6.687% | limit 25% |
| Positions / trades today | 2 / 6 · 0 / 20 | kill switch off · refusals 0 |

| Position | Side | Units | Value IDR | % of NAV | Unrealised |
|---|---|---|---:|---:|---:|
| AAPL | buy | 0.02179093985297899 | 142,113.82 | 15.2298% | +1,266.44 |
| GLD | sell | 0.023709775007278763 | 142,395.23 | 15.2600% | +2,521.14 |

## One risk

**The nearest limit is the per-instrument cap, and the limit that would hurt is the
drawdown.** GLD sits at 76.3% of the 20% per-instrument line and AAPL at 76.1%, so each
position has about 44,300 IDR of room and neither is close to binding. The drawdown is at
6.687% against the 25% ceiling — 18.31 points of room — and the day's worst historical
change was −4.8514% (2026-11-06, 97% of the 5% daily-loss limit). **With all five promoted
rules declining to fire, the realised loss of −63,738.22 IDR can only be repaired by the two
positions already open, and those two positions are matched rather than hedged** (net
−281.41 IDR): the book is carrying its loss on the same two legs that are meant to earn it
back, with no third leg to absorb a move against either.

## One opportunity

**69.51% of the gross limit and four of six position slots sit idle behind five promoted
rules that clear all five criteria, with no new promotion needed.** The shortestlist shows
`XMRUSD-mean_reversion-entry2-period30` carrying the largest held-out sample in the office
(29 held-out trades at sharpe 1.43 over 724 bars) and `IWM-mean_reversion-entry1-5-period10`
the best in-sample sharpe (1.52). The desk skipped both this cycle — XMRUSD with "no entry
signal", IWM with "no entry signal" — so the capacity is idle **by signal, not by limit**.
No order was placed and no rule was promoted to fill it.

## One action

**Hold both positions at their current target weights and keep the book in cash until a
standing rule fires.** Do not add to either leg: both are at 76% of the per-instrument cap
and the marks are two sessions old (series end 2026-11-25). If a rule fires, a close must be
executable — a reducing order is accepted by the risk engine, since 2026-11-26 even with
the kill switch engaged.

## One-line report

**CLEAR and idle: NAV 933,129.87, cash 933,411.28 (100.03%), gross 30.4898%, net −281.41,
leverage 0.3049x, drawdown 6.687%, 2 of 6 positions and 0 of 20 trades used; the nearest
limit is the 20% per-instrument cap at 76.3% while the drawdown ceiling holds 18.31 points
of room; 69.51% of gross capacity and four slots are idle because no promoted rule fired,
not because a limit blocked them; hold both legs, keep the cash, and let a rule open the
next position.**

---

*Standing patrol by the orchestrator for board task `task_4wpujz` (owner
`product_owner_product_manager`). No file other than this report was written; no order was
placed; no limit was changed.*
