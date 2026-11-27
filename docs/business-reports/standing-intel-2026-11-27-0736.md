# Standing intelligence refresh — 2026-11-27 07:36 (office clock, Asia/Jakarta)

Lane: Research · Task: `task_hn3yxv` · Owner: be
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan; this standing refresh is the business enablement lane's
quarter-hour work).

**Sources, read only:** `/home/stocks/state/business-market.json` (`date` 2026-11-27,
`generatedAt` 1795738929989 = 2026-11-27T00:22:09Z = 07:22:09 WIB) and
`/home/stocks/state/business-snapshot.json` (`generatedAt` 1795738930001).
**Baseline:** `standing-intel-2026-11-27-0345.md` (this morning's earlier refresh).

## The markets that moved most

**One day (to the 2026-11-25 close)** — up: META **+3.40%**, XMRUSD **+1.50%**, SOLUSDT
+1.12%. Down: AMZN **−3.12%**, GOOGL −2.13%, MSFT −1.25%. *Untradable but worth naming:
NVDA −3.91%.*

**Five days** — up: XMRUSD **+13.60%**, ETHUSDT-PERP +4.30%, ETHUSDT +4.29%.
Down: AMZN **−8.71%**, XLK −4.90%, GLD **−4.03%**.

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
| AAPL | buy | 142,113.82 | 15.23% | **+1,266.44** | +3.42% | +0.89% | +0.43% |
| GLD | sell | 142,395.23 | 15.26% | **+2,521.14** | −12.33% | −4.03% | +0.61% |

Combined unrealised **+3,787.57 IDR** on 284,509.04 IDR of gross, against a realised
−63,738.22 IDR. The book is 30.49% invested and matched rather than hedged (net
−281.41 IDR), with 933,411.28 IDR in cash.

## The one thing that changed since the last report

**The market data did not change; the office's own evidence did.**

- **The market file is unchanged.** The instrument rows in the 00:22:09Z file carry the same
  closes, the same returns, the same bar counts and the same series end dates (2026-11-25
  nasdaq and crypto, 2026-11-26 FX) as the 19:43:15Z file this morning's patrol read; only
  `generatedAt` moved. Same 26 tradable of 29, same three exclusions with the same reasons
  (NVDA 31.48% move on 2026-11-23, CL 30.5% of sessions missing, GC no cached series),
  `gaps` still empty.
- **The desk re-measured its own standing rules at 00:22:09Z and the result split two
  ways.** Five promoted rules were re-signed (`AAPL-trend-fast10-slow20`,
  `GLD-momentum-lookback30-threshold0`, `GLD-momentum-lookback30-threshold0-02`,
  `IWM-mean_reversion-entry1-5-period10`, `XMRUSD-mean_reversion-entry2-period30`) and **six
  others were refused**, each naming the failing measure: `XLE-trend-fast10-slow20`
  (out-of-sample sharpe −1.14), `XOM-trend-fast10-slow30` (0.31),
  `XOM-trend-fast15-slow20` (−0.36), `XOM-trend-fast10-slow40` (0.02 and 24 trades),
  `JPM-mean_reversion-entry1-5-period10` (sharpe 0.55) and
  `CL-mean_reversion-entry1-period10` (9 out-of-sample trades). That is the first new
  evidence in the research lane today.
- **The desk then skipped every standing rule and placed no order** — three "already at
  target" (GLD ×2, AAPL), two "no entry signal" (IWM, XMRUSD). The newest order in the
  office's entire history remains 2.9 days old. No hard limit moved: gross 30.49% of NAV,
  leverage 0.3049x, drawdown 6.687%, 2 of 6 positions, 0 trades today, kill switch off,
  0 refusals.

## What did not change

- `gaps` is still empty in the market file. NVDA, CL and GC remain untradable for the
  reasons on record, and the desk refuses them in code.
- The book's marks are still two sessions old (nasdaq and crypto end 2026-11-25; FX
  2026-11-26), inside the 5-day staleness limit but worth carrying into every decision.

## One-line report

**The data is unchanged and the thesis has had one new piece of evidence since 00:22Z — the
desk's own re-measurement, which re-signed five promoted rules and refused six others.**
AAPL is up 3.42% over twenty days and GLD is down 12.33%: the two legs of the book are on
the right side of both moves and hold +3,787.57 IDR of unrealised profit, while the crypto
complex is down a fifth to a quarter and NVDA, the worst twenty-day name in the file at
−30.68%, is still refused for trading.

---

*Standing refresh by the orchestrator for board task `task_hn3yxv` (owner `be`). No file other
than this report was written; no order was placed; no limit was changed.*
