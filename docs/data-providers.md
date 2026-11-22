# Market data providers — what serves what, and what is missing

The Virtual Stockbroker Company trades simulated capital on data it can fetch without an
account, a key or a contract with anyone. This note records what each family trades on,
what the office checks about it before it trades, and the one gap that needs an owner
decision.

The adapters live in `market-data.js`. The traded universe — which provider serves which
family and which symbols it carries — lives in `business-config.js` under `markets`.

---

## 1. The feeds in service

| Family | Provider | Instruments | Notes |
| --- | --- | --- | --- |
| US equities | Nasdaq public quote history | AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM | Daily bars, no key |
| US ETFs | Nasdaq public quote history | SPY, QQQ, IWM, XLK, XLE, GLD | Daily bars, no key |
| Equity indices | Nasdaq public quote history | COMP, NDX | The only index series the feed serves under these names. Broad index exposure the office cannot read directly is reached through its ETFs (SPY, QQQ), not through a proxy series that would not be the index |
| FX | Frankfurter (ECB reference) | EUR, JPY, GBP, SGD, AUD against USD | Quoted as USD per one unit of the currency. Daily reference rates, no key |
| Crypto spot | Binance | BTCUSDT, ETHUSDT, SOLUSDT | Daily bars, no key |
| Crypto perpetuals | Binance futures | BTCUSDT, ETHUSDT | Daily bars, no key |
| Monero | Kraken public OHLC | XMRUSD | Daily bars, no key; quoted in USD directly, not USDT |

The USD/IDR rate comes from the same Frankfurter feed (`fx-usdidr.json` in the cache) and
is what makes the book's base currency the rupiah. Every instrument is valued through it.

Monero is tracked for price only. The `xmr` family is served by Kraken's keyless public
OHLC endpoint (`interval=1440`, daily candles, no account). Its `ownerAlertPriceUsd` field
in `business-config.js` is an owner-notification crossing level, not a trade trigger: no
order is opened by it. A failed Kraken refresh keeps the previous cached series and is
reported as a stale fetch like every other provider.

The cache lives in `state/market/` as one JSON file per instrument. It is a cache, not
state: it can be deleted and refetched at any time.

## 2. The gap that needs an owner decision

**Traditional futures — crude oil, metals, index futures — are in scope and not trading.**

| | |
| --- | --- |
| Scope | `CL`, `GC` (ES is not served by AlphaVantage as S&P500 futures, so it stays out of scope) |
| Adapter | written and wired (`market-data.js`, provider `alphavantage`) |
| State | `enabled` in `business-config.js`, with `ALPHAVANTAGE_API_KEY` required at runtime |
| What it needs | one provider key: `ALPHAVANTAGE_API_KEY` |
| Why it is off | without that key there is no keyless feed for traditional futures that this host can reach |

The office does **not** substitute a proxy. A crude-oil position taken through an equity
ETF, or a "gold" position taken through `GLD`, is a different instrument with different
risk, and reporting it as the real contract would be a false statement about what the book
holds. So the family is switched off and reported as an open gap — it appears in every
daily digest under "Known gap", and in `market.gaps()` for the agents.

To close it, the owner adds one key to the office's environment and the family is switched
on in `business-config.js`:

```sh
# in the service unit for virtual-office-stocks.service
Environment=ALPHAVANTAGE_API_KEY=...
```

```js
// business-config.js, markets.futures.traditional
enabled: true,
symbols: ['CL', 'GC', 'ES'],
```

Nothing else changes: the adapter, the universe, the risk limits and the reports already
know how to carry the family.

## 3. What the office checks before it trades a series

The desk writes an integrity verdict for every instrument into
`state/business-market.json`, and the code — not an agent — decides whether an instrument
may be traded. Every one of these checks is about the *data*, not about the market. An
instrument fails, and is not traded, when:

- **it is stale** — its last bar is more than five days old;
- **it stood still** — the price has not moved for ten sessions;
- **it has a hole** — the history is missing a stretch of more than five sessions, or more
  than a tenth of the sessions it should have;
- **its price is impossible** — it moved further in one session than its asset class can
  move (30% for a stock or an index, 5% for a currency pair, 50% for a digital asset);
- **it cannot be valued** — its currency cannot be converted into rupiah.

The thresholds live in `business-config.js` under `dataIntegrity`, and they are per asset
class because a 12% session is routine in crypto and a crisis in FX.

A large move that is *real* is not a failure. An earnings gap is the market working, and
an office that refused to trade through one would refuse most of the instruments the owner
asked it to trade. What the check catches is a price that could not have happened: a bad
print, a decimal error, a split the feed did not adjust for.

The data-integrity agent reports the failures every morning in
`docs/business-reports/data-check-<date>.md`, and the desk refuses to trade a failed
instrument on its own, whether or not the report says so.

## 4. Limits of the free feeds, stated plainly

- **Daily bars only.** The office decides once a day, on the last close it has. It does
  not react intraday, and it does not claim to.
- **Reference rates for FX.** Frankfurter publishes the ECB's daily reference rates, not a
  tradable bid or offer. The office charges its own spread on top.
- **The equity feed is a public endpoint.** It can rate-limit, and it has changed shape
  before. A failed refresh leaves the previous cache in place rather than emptying it, and
  the office reports the instruments it could not refetch.
- **One universe per provider.** The Nasdaq feed serves the symbols it serves; the office
  trades the list in `business-config.js` and does not pretend to cover the market.
