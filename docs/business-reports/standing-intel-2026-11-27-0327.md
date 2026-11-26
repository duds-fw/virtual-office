# Standing intelligence refresh — 2026-11-27 03:27

Lane: Research / intelligence · Task: task_73wn13 · Owner: be
Sources: `/home/stocks/state/business-market.json` (`generatedAt` 1795721530169 =
2026-11-26T19:32:10Z, date 2026-11-27) and `/home/stocks/state/business-snapshot.json`
(`generatedAt` 1795721530188). Baseline for "what changed": the previous intel patrol,
`standing-intel-2026-11-26-1619.md`.

## The markets that moved most

**One day (to the 2026-11-25 close)** — up: META **+3.40%**, XMRUSD **+1.50%**, SOLUSDT +1.12%.
Down: AMZN **−3.12%**, GOOGL −2.13%, MSFT −1.25%.

**Five days** — up: XMRUSD **+13.60%**, ETHUSDT-PERP +4.30%, ETHUSDT +4.29%.
Down: AMZN **−8.71%**, XLK −4.90%, GLD **−4.03%**.

**Twenty days** — up: AAPL **+3.42%**, META −0.42%, SGDUSD −0.68%.
Down: ETHUSDT-PERP **−24.38%**, ETHUSDT −24.37%, SOLUSDT −21.11%, BTCUSDT −20.54%,
XMRUSD −16.14%, GLD −12.33%.

The shape has not changed since the last report: the crypto complex is down a fifth to a
quarter over the month, the technology complex is down with it, and **AAPL is the one name in
the office's own book that is up over twenty days (+3.42%)**.

## The standing positions

| Position | Side | Value IDR | % of NAV | Unrealised P&L | 20d | 5d | 1d |
|---|---|---:|---:|---:|---:|---:|---:|
| AAPL | buy | 142,113.82 | 15.23% | **+1,266.44** | +3.42% | +0.89% | +0.43% |
| GLD | sell | 142,395.23 | 15.26% | **+2,521.14** | −12.33% | −4.03% | +0.61% |

Both legs are **short-horizon winners**: AAPL is long and up over the month, GLD is short and
gold is down 12.33% over it. The book's two unrealised gains (+3,787.58 IDR combined) sit on
top of a realised loss of −63,738.22 IDR.

## The one thing that changed since the last report

**The COMP/NDX one-session lag closed, and the office's data is now two sessions old instead
of three.** At the 2026-11-26 16:10 patrol the nasdaq series were trailing the FX and crypto
series by a session; tonight all 16 nasdaq instruments (equities, ETFs, indices) carry **303
bars from 2025-09-15 to 2026-11-25** with `ageDays` 2, `missingSessions` 10, `longestHole` 1.
FX runs one session further still (to 2026-11-26). Crypto and XMRUSD remain complete to
2026-11-25 with **0 missing sessions**.

Three other things moved, none of them market-driven:

1. **The desk re-promoted the same three rules.** This tick's run re-promoted
   `IWM-mean_reversion-entry1-5-period10`, `GLD-momentum-lookback30-threshold0-02` and
   `AAPL-trend-fast10-slow20` (promotion timestamps 2026-11-26T19:22:09Z). The promotion log
   holds 50 entries for **3 distinct rule ids** — the desk re-promotes the same rules on every
   cycle, so the *count* of promotions is not evidence of research progress.
2. **The book did not trade.** 0 orders, 0 fills, 0 refusals this cycle. The newest order in
   the office's entire history is **2.71 days old** (2026-11-24T02:32:47Z). Two of five
   promoted rules were skipped with a stated reason: *XMRUSD no entry signal*, and
   *GLD-momentum-lookback30-threshold0-02 already at target weight*.
3. **Two rules were demoted, each naming the failing measure** — `XOM-trend-fast10-slow30`
   (out-of-sample sharpe 0.31 < 0.5, 2026-11-26T03:53:01Z) and
   `CL-mean_reversion-entry1-period10` (9 out-of-sample trades < 10, 2026-11-25T21:42:51Z).

## What did not change

- `gaps` is **still empty** in the market file — 4th consecutive patrol. Whatever the array is
  for, it is not reporting the three untradable instruments, which are recorded elsewhere.
- NVDA, CL and GC remain untradable, for the same recorded reasons.
- No hard limit moved: gross 30.49% of NAV, leverage 0.3049x, drawdown 6.687%, 2 of 6
  positions, 0 trades today, kill switch off, 0 refusals.

## One-line report

**The data got fresher, the markets did not change their shape, and the book did not trade.**
AAPL is up 3.42% over twenty days and GLD is down 12.33% — the two legs of the book are on
the right side of both moves — while the crypto complex is down a fifth to a quarter and the
nasdaq one-session lag has closed (303 bars to 2026-11-25); the only material change since the
last report is the closing of that lag.
