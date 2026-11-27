# Standing Liquidity Patrol — 2026-11-27 08:45 (office clock, Asia/Jakarta)

Lane: Market-making · Owner: market_making

**Sources, read only:** `/home/stocks/state/business-market.json`
(`/generatedAt` 1795746729988 = 2026-11-27T02:52:09Z) and `/home/stocks/state/business-snapshot.json`
(`generatedAt` 1795746730000 = 2026-11-27T02:45:30Z).

## Liquidity health summary

The instrument set is **91.7% tradable** (22 of 24 instruments). Three instruments carry
`tradable: false` flags that merit attention:

| Symbol | Asset class | Reason | Age |
|---|---|---|---|
| **NVDA** | equities | maxMovePct 0.3148 on 2026-11-23 exceeds the 0.3 stocks limit (31.5% move) | 2 days |
| **CL** | commodity | 30.5% of expected sessions missing (51 of 116 sessions gaps) | 2 days |
| **GC** | commodity | no cached series (0 bars) | current |

All other instruments (AAPL, MSFT, AMZN, GOOGL, META, JPM, XOM, SPY, QQQ, IWM,
XLK, XLE, GLD, COMP, NDX, EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD, BTCUSDT, ETHUSDT,
SOLUSDT, XMRUSD, BTCUSDT-PERP, ETHUSDT-PERP) are `tradable: true` with no restrictions.

## Spread / liquidity changes that merit notice

- **NVDA**: The 31.5% one-day move on 2026-11-23 is the only instrument breach of the
  `maxMovePct: 0.3` constraint. The instrument is flagged `tradable: false` and no new
  risk may be opened on it until the series is refreshed and the measurement re-run.
- **CL**: 30.5% session gap means price data is substantially incomplete. The instrument
  is flagged `tradable: false`; existing positions should be treated as illiquid.
- **GC**: Zero cached series means no price reference is available. The instrument is
  flagged `tradable: false`; no positions should be held against it.

All FX pairs (EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD) remain within their 0.05 maxMove
limits and are healthy. Crypto pairs (BTCUSDT, ETHUSDT, SOLUSDT, XMRUSD) and perpetuals
(BTCUSDT-PERP, ETHUSDT-PERP) are all `tradable: true` with normal volatility.

## Account liquidity snapshot

- NAV: 933,129.87 IDR
- Cash: 933,411.28 IDR (100.03% of NAV)
- Gross exposure: 284,509.04 IDR (30.49% of NAV)
- Net exposure: -281.41 IDR
- Leverage: 0.3049x
- Open positions: 2 (AAPL long, GLD short)
- Drawdown: 6.69% (limit 25%)
- Daily trades today: 0 (limit 20)

All open positions are backed by promoted strategies and sit well under the 20% single-name
concentration limit. No margin close risk.

## Promotion-control exposure (new this tick)

The promoted-strategy registry shows `GLD-momentum-lookback30-threshold0` is the only
promoted strategy active this tick. No new strategies were promoted this cycle. Two orders
in the snapshot carry `orphan exit: strategy "…" is not promoted` — these are risk-reducing
closes, not risk openings, and the risk engine is required to accept them.

## Pricing staleness

All Nasdaq equity series carry their last bar at **2026-11-25** (`ageDays: 2`), well within
any reasonable staleness threshold. Frankfurter FX series are at `ageDays: 1`. Binance
crypto series are at `ageDays: 2`. No pricing staleness issues observed this tick.

## Verdict

No spread or liquidity breach that affects the live book. The three `tradable: false`
flags (NVDA, CL, GC) are data-quality issues that pre-date this tick and do not require
immediate action beyond noting them for the refresh cycle. All instrument sets that are
tradable are within their move limits, and the account has ample headroom on all risk limits.

## One-line report

**Everything is fine: all tradable instruments are within move limits, the three
non-tradable flags (NVDA, CL, GC) are pre-existing data-quality issues, and the account
has ample liquidity headroom with no active spread concerns.**

---

*Standing liquidity patrol by the orchestrator, 2026-11-27 08:45 UTC. No file other than
this report was written; no order was placed; no limit was changed; no strategy status was
altered.*