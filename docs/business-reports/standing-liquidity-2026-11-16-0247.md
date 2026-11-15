# Standing Liquidity Patrol — 2026-11-16 02:47

Market data: 28 instruments, generated 2026-11-16 02:42 UTC.

## Notice
- CL (futures): untradable — 30.3% of expected sessions missing (47 missing sessions, longest hole 3).
- GC (futures): untradable — no cached series.

## Clear
- All 26 other instruments (AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM, SPY, QQQ, IWM, XLK, XLE, GLD, COMP, EURUSD, GBPUSD, USDJPY, BTCUSD, ETHUSD, plus others) are tradable with 0 missing sessions beyond the normal 10-session allowance and no flat runs beyond 1.
- No spread data is carried in business-market.json; liquidity assessment is limited to tradability and data-integrity flags.

Action: do not route new orders through CL or GC until their series are refreshed; all other instruments remain eligible.