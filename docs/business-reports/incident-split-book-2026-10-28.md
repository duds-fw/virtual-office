# Incident — the office traded in two books (2026-10-28)

**Status:** closed, 2026-10-28. **Severity:** the office's own service, found
and fixed in this session. **Money:** none — every figure is simulated capital.

## What the office did

The Virtual Stockbroker Company had **two state directories** and therefore two
portfolios for one piece of simulated capital.

Every module answered "where is the state?" on its own:

```js
const STATE_DIR = process.env.AGENCY_STATE_DIR || path.join(__dirname, 'state');
```

The systemd service sets `AGENCY_STATE_DIR=/home/stocks/state`, so the server
read that book. The commands the office runs by hand — the desk
(`node business-desk.js run`), the market refresh, the sweep — never had the
variable, so they fell back to the checkout's own `state/` folder and read a
different one.

| Book | Where | What it held |
|---|---|---|
| The site's book | `/home/stocks/state` | the board, the server's desk runs, the XOM position |
| The stray book | the checkout's `state/` | the tick's desk runs, an AAPL round trip |

Two modules were wrong in the other direction and hid the split:
`client.js` and `work-queue.js` hardcoded the checkout's `state/` and never
honoured the environment at all, which is why the setup left a copy of the
client credentials in the checkout — the copy was what the server read.

## Why it mattered

The reports, the snapshot the agents read, the owner's digest and the risk
checks all came from the site's book. The stray book's trades were invisible
to everything that reported on the office while still being real simulated
trades the office had made. A reconciliation that could only see one of the
two books would have been a reconciliation of half the office.

The stray book held an AAPL buy of 200,000 IDR and its sell back, both
filled at 08:41, ending flat with 800 IDR of fees and no realised profit.
The site's book held one XOM position of 150,000 IDR, opened by the server's
desk run at 08:45:24, with 300 IDR of fees: NAV 999,700 IDR, cash 849,700
IDR.

The stray book was **not** merged into the site's. It happened in a book no
report, no risk check and no snapshot ever saw, and hand-merging a ledger
would make the office's own record less true, not more. Its files are kept,
not deleted, under the checkout's
`state/quarantine-2026-10-28-split-book/`.

## The fix

`site-paths.js` is now the only place that answers the question:

- the site profile (`site.json`) names the state directory — `stateDir`;
- the environment still overrides it, which is what lets the harnesses run
  against a scratch directory;
- every module asks that one file, so the server, the desk and every command
  read the same book.

All thirteen modules that used to answer for themselves now require it:
`agency.js`, `activity-journal.js`, `business-config.js`, `business-desk.js`,
`business-intake.js`, `business-schedule.js`, `client.js`, `daily-watch.js`,
`market-data.js`, `portfolio.js`, `risk-engine.js`, `strategy.js`,
`work-queue.js`, plus `server.js`.

## How it is proved

The server and a command run with no environment at all now name the same
files:

```
$ node -e "console.log(require('./site-paths').STATE)"
/home/stocks/state
$ node market-data.js price AAPL      # the checkout's market cache, same book
{"symbol":"AAPL","last":343.91,"idrPerUsd":18139}
```

and the desk run from the checkout reads the office's position:

```
$ node -e "const s=require('./business-desk'); …"
desk book: nav 999700 positions [ 'XOM' ]
```

## The lesson

A fallback that answers "where is the state?" for the caller is a second
answer, and a second answer is a second book. The state directory is a
property of the site, so the site says where it is, and everything asks one
file.
