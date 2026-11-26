# Standing intelligence refresh — 2026-11-27 03:45

Lane: Research · Task: task_nxrps0 · Owner: be
Sources: `/home/stocks/state/business-market.json` (date 2026-11-27, `generatedAt`
1795722195784 = 2026-11-26T19:43:15Z) and `/home/stocks/state/business-snapshot.json`
(`generatedAt` 1795722195796). Baseline: `standing-intel-2026-11-27-0327.md` (this
morning's patrol, same data).

## The markets that moved most

**One day (to the 2026-11-25 close)** — up: META **+3.40%**, XMRUSD **+1.50%**, SOLUSDT
+1.12%. Down: AMZN **−3.12%**, GOOGL −2.13%, MSFT −1.25%. *Untradable but worth naming:
NVDA −3.91%.*

**Five days** — up: XMRUSD **+13.60%**, ETHUSDT-PERP +4.30%, ETHUSDT +4.29%.
Down: AMZN **−8.71%**, XLK −4.90%, GLD **−4.03%**.

**Twenty days** — up: AAPL **+3.42%** (and, untradable, CL +8.69%). Down: NVDA **−30.68%**,
ETHUSDT-PERP **−24.38%**, ETHUSDT −24.37%, SOLUSDT −21.11%, BTCUSDT −20.54%, XMRUSD
−16.14%, GLD −12.33%.

The shape has not changed since the last report: the crypto complex is down a fifth to a
quarter over the month, the technology complex is down with it, and **AAPL is the one name in
the office's own book that is up over twenty days (+3.42%)**. The two offices' own legs sit
on opposite sides of the same month — long the only green name, short the commodity that
fell — and both are in profit because of it.

## The standing positions

| Position | Side | Value IDR | % of NAV | Unrealised P&L | 20d | 5d | 1d |
|---|---|---:|---:|---:|---:|---:|---:|
| AAPL | buy | 142,113.82 | 15.23% | **+1,266.44** | +3.42% | +0.89% | +0.43% |
| GLD | sell | 142,395.23 | 15.26% | **+2,521.14** | −12.33% | −4.03% | +0.61% |

Combined unrealised **+3,787.58 IDR** on 284,509.04 IDR of gross, against a realised
−63,738.22 IDR. The book is 30.49% invested and matched rather than hedged (net
−281.41 IDR).

## The one thing that changed since the last report

**Nothing in the market data, and one thing in the research lane: the candidate shortlist
has not been re-measured since 17:02:09Z.**

- **The market file is unchanged** — byte-identical instrument rows to this morning's patrol,
  with only `generatedAt` moved (19:32:10Z → 19:43:15Z). Same 26 tradable of 29, same three
  exclusions with the same reasons, `gaps` still empty, same bar counts and same closes.
- **The shortlist is 2h41m older than the market file** (`business-candidates.json`
  `generatedAt` 2026-11-26T17:02:09Z against the market file's 19:43:15Z) and has not been
  re-measured in between. The bar series underneath it still end where the market file's
  series end (the 2026-11-25 close), so no promoted rule rests on a stale measurement — but
  **no new evidence has entered the thesis lane since this morning**, and the next sweep is
  the first new evidence in the day.
- **The desk ran and did nothing, twice.** This tick's heartbeat (`node business-desk.js
  run`) produced 0 orders, 0 fills, 0 risk-engine refusals, 5 candidates clearing the
  criteria, 0 rules newly promoted, 0 demoted, and 6 promotion refusals each naming the
  failing measure. The three rules already promoted were re-signed at 19:43:15Z by
  `quality_assurance`. All five promoted strategies were skipped: three "already at target"
  (GLD ×2, AAPL), two "no entry signal" (IWM, XMRUSD). The newest order in the office's
  entire history remains **2.71 days old** (2026-11-24T02:32:47Z).

## What did not change

- `gaps` is still empty in the market file — 5th consecutive patrol. NVDA, CL and GC remain
  untradable for the reasons on record.
- No hard limit moved: gross 30.49% of NAV, leverage 0.3049x, drawdown 6.687%, 2 of 6
  positions, 0 trades today, kill switch off, 0 refusals.

## One-line report

**The data is unchanged and the thesis has had no new evidence since 17:02Z.** AAPL is up
3.42% over twenty days and GLD is down 12.33% — the two legs of the book are on the right
side of both moves and hold +3,787.58 IDR of unrealised profit — while the crypto complex
is down a fifth to a quarter and NVDA, the worst twenty-day name in the file at −30.68%, is
still refused for trading.
