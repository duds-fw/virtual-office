# Market data check — 2026-11-04

Scope: integrity check on the market registry alone. No quotes were refreshed and no configuration was changed.

Trade-capable coverage: 26 of 28 registered instruments report `tradable=true`; gaps array is []. CL futures and GC futures are not trade-capable.

Non-tradable instruments:
- CL (futures, Alphavantage futures, USD): tradable false because the registry shows zero cached bars and `no cached series`. CL cannot be evaluated for signals and cannot carry new risk today.
- GC (futures, Alphavantage futures, USD): tradable false from the same zero-bar, no cached series condition. GC likewise cannot be evaluated or traded today.
- CL and GC are absent from the 26 tradable names; related names CL1, GC1, and Silver remain marked tradable, so the registration issue is symbol specific and not a blanket futures outage.

Recommendation: retain both as coverage failures and leave them out of signal queues. If a cached series later appears for CL or GC, re-enter them through refresh, integrity validation and universe gating before any strategy use. Until then, no order should be accepted on either symbol.

Source: `/home/stocks/state/business-market.json`.