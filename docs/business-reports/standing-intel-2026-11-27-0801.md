# Standing intelligence refresh — 2026-11-27 08:01 (office clock, Asia/Jakarta)

Lane: Research · Task: `task_m1e0zx` · Owner: business_enablement
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan; this standing refresh is the business enablement lane's
quarter-hour work).

**Sources, read only:** `/home/stocks/state/business-market.json` (`date` 2026-11-27,
`generatedAt` 1795740730025 = 2026-11-27T00:52:10.025Z = 07:52:10 WIB) and
`/home/stocks/state/business-snapshot.json` (`generatedAt` 1795740730038 =
2026-11-27T00:52:10.038Z). Nothing was traded, configured or written to state.
**Baseline:** `standing-intel-2026-11-27-0736.md` (this morning's earlier refresh).

## The markets that moved most

**One day (to the 2026-11-25 close)** — up: META **+3.40%**, XMRUSD **+1.50%**, SOLUSDT
+1.12%. Down: AMZN **−3.12%**, GOOGL −2.13%, MSFT −1.25%. *Untradable but worth naming:
NVDA −3.91%.*

**Five days** — up: XMRUSD **+13.60%**, ETHUSDT-PERP +4.30%, ETHUSDT +4.29%.
Down: AMZN −8.71%, XLK −4.90%, GLD **−4.03%**.

**Twenty days** — up: AAPL **+3.42%** (and, untradable, CL +8.69%). Down: NVDA **−30.68%**,
ETHUSDT-PERP −24.38%, ETHUSDT −24.37%, SOLUSDT −21.11%, BTCUSDT −20.54%, XMRUSD −16.14%,
GLD −12.33%.

The shape has not changed since the last report: the crypto complex is down a fifth to a
quarter over the month, the technology complex is down with it, and **AAPL is the one name in
the office's own book that is up over twenty days (+3.42%)**. The two legs of the book sit
on opposite sides of the same month — long the only green name, short the commodity that
fell — and both are in profit because of it.

## The standing positions

| Position | Side | Value IDR | % of NAV | Unrealised P&L | 20d | 5d | 1d |
|---|---|---:|---:|---:|---:|---:|---:|
| AAPL | buy | 142,113.82 | 15.2298% | **+1,266.44** | +3.42% | +0.89% | +0.43% |
| GLD | sell | 142,395.23 | 15.2600% | **+2,521.14** | −12.33% | −4.03% | +0.61% |

Combined unrealised **+3,787.57 IDR** on 284,509.04 IDR of gross (30.4898% of NAV), against a
realised −63,738.22 IDR and 6,919.48 IDR of fees. The book is matched rather than hedged
(net −281.41 IDR) and holds 933,411.28 IDR of cash.

## The one thing that changed since the last report

**The market data did not change; the office's own records did — and one figure in this
morning's refresh was a mislabel, now corrected.**

- **The market file refreshed and did not move.** The 00:52:10.025Z file carries the same
  closes, returns, bar counts, series end dates and exclusions as the 00:22:09.989Z file
  this morning's refresh read; only `generatedAt` moved. Same 26 tradable of 29, same three
  exclusions with the same reasons (NVDA 31.48% move on 2026-11-23, CL 30.5% of sessions
  missing, GC no cached series), `gaps` still empty. The marks on both open positions are
  still Wednesday's close.
- **The registry re-signed four of its five promoted rules** at the 00:42:09Z and 00:52:09Z
  cycles, rewriting `promotedAt` each time (`AAPL-trend-fast10-slow20`,
  `GLD-momentum-lookback30-threshold0`, `GLD-momentum-lookback30-threshold0-02`,
  `IWM-mean_reversion-entry1-5-period10`). **`XMRUSD-mean_reversion-entry2-period30` was not
  re-signed** — its `promotedAt` still reads 2026-11-22T19:42:51.514Z. The office's
  strongest candidate now carries its oldest registry evidence.
- **The desk evaluated and skipped all five rules again** at the 00:52:10Z cycle — three
  "already at target", two "no entry signal" — and placed nothing. The newest order remains
  `ord_mwu2xtwj001`, **2.9 days old**; no fill, no rejection, no refusal.
- **One figure in the 07:36 refresh was wrong and is corrected here.** That report's
  liquidity paragraph described the office as holding "69.51% of NAV in cash". The correct
  figure is **cash 933,411.28 IDR = 100.03% of NAV** (the short's proceeds are held in
  cash; NAV = cash + net and net is −281.41). 69.51% is 1 − gross exposure, the
  uninstrumented share of the book. The error understated the office's cash and so was
  conservative; nothing on the book changes.

## One-line report

**The office's intelligence is unchanged where it counts: the same markets moved most, the
same two positions stand (AAPL long 142,113.82, +1,266.44; GLD short 142,395.23, +2,521.14;
+3,787.57 unrealised on 30.4898% gross), and the one thing that changed is the office's own
paperwork — four promoted rules were re-signed at 00:42Z and 00:52Z while the strongest
candidate was not, the desk skipped all five rules again and placed nothing, and this
morning's "69.51% cash" figure is corrected to 100.03%.**

---

*Standing refresh by the orchestrator for board task `task_m1e0zx` (owner
`business_enablement`). No file other than this report was written; no order was placed; no
limit was changed.*
