# Standing intelligence refresh — 2026-11-27 08:45 (office clock, Asia/Jakarta)

Lane: Research · Task: `task_ktc3ex` · Owner: business_enablement
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan).

**Sources, read only:** `/home/stocks/state/business-market.json` (`generatedAt`
1795746130075 = 2026-11-27T01:32:10.237Z = 08:32:10 WIB) and
`/home/stocks/state/business-snapshot.json` (`generatedAt` 1795746130075 = 01:32:10.237Z).
Nothing was traded, configured or written to state.
**Baseline:** `standing-intel-2026-11-27-0812.md` — the market file's content is identical to
the 00:52:10Z version that patrol read.

## The markets that moved most

**One day (to the 2026-11-25 close)** — up: META **+3.40%**, XMRUSD **+1.50%**, SOLUSDT
+1.12%. Down: AMZN **−3.12%**, GOOGL −2.13%, MSFT −1.25%. *Untradable but worth naming:
NVDA −3.91%.*

**Five days** — up: XMRUSD **+13.60%**, ETHUSDT-PERP +4.30%, ETHUSDT +4.29%.
Down: AMZN −8.71%, XLK −4.90%, GLD **−4.03%**.

**Twenty days** — up: AAPL **+3.42%** (and, untradable, CL +8.69%). Down: NVDA **−30.68%**,
ETHUSDT-PERP −24.38%, ETHUSDT −24.37%, SOLUSDT −21.11%, BTCUSDT −20.54%, XMRUSD −16.14%,
GLD −12.33%.

The shape has not changed: the crypto complex is down a fifth to a quarter over the month,
the technology complex is down with it, and **AAPL is the one name in the office's own book
that is up over twenty days**. The two legs of the book sit on opposite sides of the same
month — long the only green name, short the commodity that fell — and both are in profit
because of it.

## The standing positions

| Position | Side | Value IDR | % of NAV | Unrealised P&L | 20d | 5d | 1d |
|---|---|---:|---:|---:|---:|---:|---:|
| AAPL | buy | 142,113.82 | 15.2298% | **+1,266.44** | +3.42% | +0.89% | +0.43% |
| GLD | sell | 142,395.23 | 15.2600% | **+2,521.14** | −12.33% | −4.03% | +0.61% |

Combined unrealised **+3,787.57 IDR** on 284,509.04 IDR of gross (30.4898% of NAV), against
a realised −63,738.22 IDR and 6,919.48 IDR of fees. The book is matched rather than hedged
(net −281.41 IDR) and holds 933,411.28 IDR of cash — 100.03% of NAV, because the short's
proceeds sit in cash.

## The one thing that changed since the last report

**The market data did not change; the office's own records did, in the same way as the last
three cycles.**

- **The market file refreshed at 01:32:10.237Z with identical content** — same closes,
  returns, bar counts, series end dates, exclusions and an empty `gaps` array.
- **The registry re-signed four of its five promoted rules** at 01:32:09Z (AAPL-trend 01:32:09.719Z,
  GLD-momentum-threshold0-02 01:32:09.761Z, GLD-momentum-threshold0 01:32:09.776Z, IWM 01:32:09.791Z),
  rewriting `promotedAt` — on top of the same four at 00:42Z, 00:52Z and 01:02Z.
  **`XMRUSD-mean_reversion-entry2-period30` was not re-signed**; its `promotedAt` still reads
  2026-11-22T19:42:51.514Z.
- **Six strategy records now carry both `validation.result: "pass"` and a nested
  `validation.refused`** naming the failing measure, all stamped 01:32:09Z. The two fields
  answer different questions — `strategy.js:222` treats `result: "pass"` as the independent
  validation sign-off on a measurement, while the promotion criteria are checked separately —
  so nothing is wrong in the data, but the naming reads like a contradiction, and it caught
  the concurrent controller out in the same cycle.
- **The desk evaluated and skipped all five rules again** at the 01:32:10Z cycle (three
  "already at target", two "no entry signal") and placed nothing. The newest order remains
  `ord_mwu2xtwj001`, 2.9 days old; no fill, no rejection, no refusal.

## One-line report

**The office's intelligence is unchanged where it counts: the same markets moved most, the
same two positions stand (AAPL long 142,113.82, +1,266.44; GLD short 142,395.23, +2,521.14;
+3,787.57 unrealised on 30.4898% gross, cash 100.03% of NAV), and the only thing that changed
is the office's own paperwork — a fourth round of re-signings for four of five promoted
rules, the fifth left alone since 2026-11-22, and a registry naming trap that mis-read one
cycle's compliance draft.**

---\n

*Standing refresh by the orchestrator for board task `task_ktc3ex` (owner
`business_enablement`). No file other than this report was written; no order was placed; no
limit was changed.*