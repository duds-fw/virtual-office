# Standing intelligence refresh — 2026-11-27 08:32 (office clock, Asia/Jakarta)

Lane: Research · Task: `task_jvltym` · Owner: business_enablement
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan).

**Sources, read only:** `/home/stocks/state/business-market.json` (`generatedAt`
1795743130218 = 2026-11-27T01:32:10.218Z) and `/home/stocks/state/business-snapshot.json`
(`generatedAt` 1795743130237 = 01:32:10.237Z). Nothing was traded, configured or written to
state.
**Baseline:** `standing-intel-2026-11-27-0822.md` — the market file's content is identical to
the 01:22:10Z version that patrol read.

## The markets that moved most

**One day (to the 2026-11-25 close)** — up: META **+3.40%**, XMRUSD **+1.50%**, SOLUSDT
+1.12%. Down: AMZN **−3.12%**, GOOGL −2.13%, MSFT −1.25%. *Untradable but worth naming:
NVDA −3.91%.*

**Five days** — up: XMRUSD **+13.60%**, ETHUSDT-PERP +4.30%, ETHUSDT +4.29%. Down: AMZN
−8.71%, XLK −4.90%, GLD **−4.03%**.

**Twenty days** — up: AAPL **+3.42%** (and, untradable, CL +8.69%). Down: NVDA **−30.68%**,
ETHUSDT-PERP −24.38%, ETHUSDT −24.37%, SOLUSDT −21.11%, BTCUSDT −20.54%, XMRUSD −16.14%,
GLD −12.33%.

The shape has not changed: the crypto complex is down a fifth to a quarter over the month,
the technology complex is down with it, and **AAPL is the one name in the office's own book
that is up over twenty days**. The two legs of the book sit on opposite sides of the same
month — long the only green name, short the commodity that fell — and both are in profit.

## The standing positions

AAPL long 142,113.82 IDR (15.2298% of NAV, +1,266.44 unrealised) and GLD short 142,395.23
IDR (15.2600%, +2,521.14); +3,787.57 unrealised on 284,509.04 gross (30.4898%), realised
−63,738.22, fees 6,919.48, net −281.41, cash 933,411.28 IDR = 100.03% of NAV because the
short's proceeds sit in cash.

## The one thing that changed since the last report

The market file refreshed at 01:32:10.218Z with identical content and `gaps` still empty;
the registry re-signed four of its five promoted rules at 01:32:09Z (AAPL 01:32:09.786Z,
GLD-momentum-02 .845Z, GLD-momentum .865Z, IWM .886Z) — the sixth cycle running in which
`XMRUSD-mean_reversion-entry2-period30` was left out, its `promotedAt` still reading
2026-11-22T19:42:51.514Z while its validation was re-run at 01:32:10.011Z and still passed;
six strategy records again carry both `validation.result: "pass"` and a nested
`validation.refused` naming the failing measure (XLE −1.14, XOM-30 0.31, XOM-15 −0.36,
XOM-40 0.02 and 24 trades, JPM 0.55, CL 9 held-out trades) — the two fields answer different
questions, so nothing is wrong in the data, but the naming reads like a contradiction and
caught the concurrent controller out in an earlier cycle; and the desk evaluated and skipped
all five rules again at the 01:32:10Z cycle and placed nothing, the newest order remaining
2.9 days old.

No order placed, no limit changed.
