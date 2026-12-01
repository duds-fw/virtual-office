# Market data integrity check — business day 2026-12-02

Simulated capital only: live trading OFF, real capital OFF, nothing published externally.
Nothing was configured, fetched or changed to produce this report: it states what the office's own
integrity verdict says about the data the book trades on.

**Provenance:** the `debugger` delegate for this task was cancelled before it wrote anything, so this
report was produced by the orchestrator from the files below, using the office's own code as the
rule source rather than a second opinion about it.

Sources read: `/home/stocks/state/business-market.json` (the office's compact view of every
instrument: 29 instruments, business date 2026-12-02, `generatedAt` 1796146930583, price `gaps: []`),
`/home/stocks/state/market/` (the provider cache the view is built from),
`/home/stocks/virtual-office/business-config.js` (`DATA_INTEGRITY`, the limits),
`/home/stocks/virtual-office/market-data.js` (`summary()`, `sessionGaps()`, the code that computes
the verdict), `/home/stocks/virtual-office/business-desk.js` (the trading and promotion gates), and
the service journal for `virtual-office-stocks.service` (the refresh log).

## The rules the office applies

The verdict is code, not an opinion (`market-data.js:702-802`). An instrument is tradable only when
every one of these holds (`business-config.js:223-240`):

| Check | Limit | Source |
|---|---|---|
| Freshness | the series ends no more than 5 days before the business date | `maxAgeDays: 5` |
| Stuck price | no stretch of 10 unchanged sessions | `maxFlatSessions: 10` |
| Hole | no stretch of more than 5 missing sessions | `maxHoleSessions: 5` |
| Missing share | no more than 10% of expected sessions absent | `maxMissingPct: 0.1` |
| Session move | no one-session move beyond the asset class ceiling (stocks 30%, commodity 20%, fx 5%, crypto 50%) | `maxSessionMove` |
| Currency | the price can be valued in rupiah | `toIdr()` |
| Series | the series exists in the cache at all | `market-data.js:715` |

Expected sessions are counted from the instrument's own calendar: `expected = bars + missing`
(`market-data.js:665-687`), so a weekend is not a hole, but a scattered absence still counts toward
the missing share.

## Result: 26 of 29 instruments pass, 3 fail

Every failing instrument is listed below with the numbers behind its verdict. **None of the three may
be traded today.** The office's own gates enforce that: the desk refuses any order on an instrument
whose verdict is false (`business-desk.js:904-913`, reason `data integrity: ...`), and the promotion
gate refuses a candidate on an untradable instrument (`business-desk.js:667-676`, check
`tradable_instrument`).

| Instrument | Market | Provider | What fails | May be traded today |
|---|---|---|---|---|
| **CL** — WTI crude | futures | alphavantage | 31.4% of expected sessions missing (54 of 172) — ceiling 10% | **No** |
| **NVDA** | equities | nasdaq | one-session move of 31.5% on 2026-11-23 — stocks ceiling 30% | **No** |
| **GC** — gold futures | futures | alphavantage | no cached series (0 bars) | **No** |

### CL — 31.4% of expected sessions missing

118 bars, 2026-06-12 to 2026-11-30, 54 sessions absent, longest hole 3 sessions, no flat run, series
2 days old, largest one-session move 4.3% against a 20% commodity ceiling.

CL is not a hole and not a bad print: it is a thin series. Its history starts 2026-06-12, nine months
after every other series on the book (equities and indices run from 2025-09-15, 305 bars), so it
covers five months where the others cover over a year, and the absences
are scattered rather than contiguous, so the longest hole is 3 sessions — inside the 5-session
ceiling — while the missing *share* is 31.4%, more than three times the 10% limit. That is the
rule that trips. Every other check passes.

Consequence: the two CL candidates that clear the full-period Sharpe floor
(`CL-mean_reversion-entry1-period10`, sharpe 1.18; `CL-mean_reversion-entry1-5-period10`, sharpe 2.33)
cannot be promoted while the instrument fails, and both are already on record as proposals
(`docs/business-reports/exchange/strategies/CL-mean_reversion-entry1-period10.json` and
`CL-mean_reversion-entry1-5-period10.json`). The office refuses them today for their own criteria
too — 9 held-out trades against a floor of 10 for the first — so the data verdict is the binding
one, not the arithmetic.

### NVDA — a 31.5% one-session move

305 bars, 2025-09-15 to 2026-11-30, 11 sessions missing (3.5% of 316 expected, inside the limit),
longest hole 1 session, no flat run, series 2 days old. The only failing check is the move: 31.48% on
2026-11-23 against a 30% ceiling for the stocks class, and the file records that move at
`maxMovePct 0.31482514140046214`, `maxMoveAt 2026-11-23`, `maxMoveLimitPct 0.3`.

This is the one failure where the rule may be stricter than the data. The office's own comment on
the limit (`business-config.js:208-222`) says a big but real move is not corruption — an earnings gap
is the market working — and then sets the stocks ceiling at 30%, which is 1.5 points below the move
it is refusing. The report states the verdict as the office computed it: NVDA is not tradable today.
Whether a 31.5% one-session move should be allowed for a large-cap name is a policy question about
the ceiling, and the ceiling is the owner's to set, not this report's. No limit was changed here.

### GC — no cached series

0 bars, no series file. `/home/stocks/state/market/` holds `alphavantage-CL.json` (written
2026-12-01 21:22) and `alphavantage-XAUUSD.json` (2026-11-14) but no `alphavantage-GC.json`: GC has
never been cached, and the verdict is the office's "no cached series" (`market-data.js:709-717`).

This is a long-standing fetch failure, not a new one. The service journal records
`[business] market data gaps: GC: failed` on every refresh for at least the last 42 refreshes
(every one since 2026-11-21 02:27), each time alongside
`[business] market data refreshed: 28/29 instruments`. GC is configured
(`business-config.js:145`, AlphaVantage ticker `GC` for gold futures) and the fetch path is generic
(`market-data.js:518-543`, one `TIME_SERIES_DAILY` request per symbol at the free tier's pace), so
the ticker itself is what the provider will not serve on this plan; the adapter reports the failure
rather than substituting a proxy, which is the office's stated behaviour for this feed
(`business-config.js:139-148`).

Consequence: nothing can be measured on GC and nothing can be traded on it. There is no GC strategy
on record, so the failure costs the book nothing today.

## Nothing on the book touches a failing instrument

The two open positions are AAPL (long) and GLD (short) — both pass. The five promoted strategies
trade GLD, IWM, AAPL, XMRUSD and GLD (the +2% threshold variant) — all pass. There is no exposure,
no promoted strategy and no open order on CL, NVDA or GC, so the three failures cost the book
nothing today. The desk logged 0 data-integrity refusals today precisely because it never reached a
failing instrument.

## Near misses, for context only

These pass every check; the headroom is listed so a later data change is not a surprise.

| Instrument | Missing share (limit 10%) | Largest move (limit) | Series age (limit 5d) |
|---|---|---|---|
| AAPL, MSFT, AMZN, GOOGL, META, JPM, XOM | 3.5% | 4.7%–15.5% (30%) | 2 days |
| SPY, QQQ, IWM, XLK, XLE, GLD | 3.5% | 4.6%–10.3% (30%) | 2 days |
| COMP, NDX | 3.5% | 6.5%–6.9% (30%) | 2 days |
| EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD | 1.9% | 0.9%–2.6% (5%) | 2 days |
| BTCUSDT, ETHUSDT, SOLUSDT, XMRUSD, BTCUSDT-PERP, ETHUSDT-PERP | 0% | 14.0%–24.4% (50%) | 2 days |

Every series on the book ends 2026-11-30 and is 2 days old against a 5-day freshness limit, so no
instrument is close to going stale. The two equity names with the least move headroom are NVDA
(failing) and MSFT (15.5% against a 30% ceiling).

## What was not done, on purpose

- **No configuration was changed.** The stocks move ceiling, the missing-share limit, the universe
  and the provider list are exactly as the office had them.
- **No series was fetched or repaired by hand**, and no proxy was substituted for GC.
- **No instrument was marked tradable.** The verdict in `business-market.json` is the office's and
  was not edited.

## Open questions for the owner

1. **The stocks move ceiling.** NVDA fails by 1.5 points (31.5% against 30%). Raising the stocks
   ceiling to, say, 35% would admit NVDA and every other large-cap name, at the cost of admitting
   genuinely suspect prints. It is a risk-limit change and therefore the owner's call, not an
   execution choice; it is raised here and not acted on.
2. **CL's missing history.** CL's absences are scattered, not contiguous, which is what a
   provider-side gap looks like rather than a market holiday. A denser feed, or a longer CL
   history, would settle it. Both need a provider change, which is the same owner's call.
3. **GC.** Either the AlphaVantage plan needs to cover the gold-futures ticker, or GC should come
   out of the traded universe so the office stops carrying an instrument it can never measure. The
   office reports the gap rather than substituting XAUUSD for GC, which is the right behaviour and
   still leaves a standing red line in the refresh log.
