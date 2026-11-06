# Standing Liquidity Report — 2026-11-06 19:25

Sources: `/home/stocks/state/business-market.json`, `/home/stocks/state/business-snapshot.json`.

## Summary

- NAV: IDR 935,051.25
- Cash: IDR 523,032.56 (55.9% of NAV)
- Gross exposure: IDR 701,116.89 (75.0% of NAV, leverage 0.7498)
- Net exposure: IDR 412,018.69 (44.1% of NAV)
- Open positions: 5 (XLE, XOM, NVDA, GLD short, IWM; each about 15% of NAV)
- Cash capacity to configured gross-exposure limit (100% NAV): about IDR 233,934 additional
- Risk controls: kill switch false; 2 trades today of 20 permitted
- All orders in the snapshot are `filled`; no pending order block

## Items worth notice

1. CL futures are not tradable: Alpha Vantage series has 45 missing sessions (31.0%), longest hole 3, age 3 days; treat as unavailable for liquidity and entry.
2. GC futures have no cached series and are not tradable.
3. JPM mean-reversion period30 entry1 was skipped because it was below the notional floor (minimum IDR 5,000), so it consumes no cash but indicates fragmented small-ticket capacity.
4. The portfolio is 6.49% below starting NAV; unrealised PnL across positions is about -IDR 55,503.75, with NVDA -IDR 17,467.64 and XLE -IDR 18,809.82 leading the losses.
5. Feed staleness outside CL is moderate but tradable: equities/ETFs 10 missing sessions with 1-session holes, FX 6 missing sessions with 2-session holes, indices 10 missing sessions with 1-session holes; crypto and perpetual futures are current.
6. The sources contain price/return/tradability data, not bid-ask spread fields, so any spread conclusion is limited to market-data freshness and instrument availability.

## Conclusion

Cash and headroom to the configured limits are ample; no acute spread or liquidity failure is evident. The main liquidity-relevant exceptions are the stale or non-cacheable futures instruments CL and GC, plus the below-floor JPM candidate that was not executed.