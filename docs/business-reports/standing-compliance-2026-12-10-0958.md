# Standing compliance patrol — 2026-12-10 09:58 UTC

Scope: `/home/stocks/state/business-snapshot.json` (generatedAt 1796896719226).

## Orders / refusals worth noting
Recent orders (all filled, risk-approved, simulated desk source):
1. `ord_mxh12tka001` BUY GLD (etfs) 0.021799 units @ 6,481,046.25 IDR, notional ~141,307 IDR — filled (fil_mxh12tka002). Risk approval present.
2. `ord_mxh12tlc003` SELL GLD (etfs) 0.020988 units @ 6,481,046.25 IDR, notional ~136,023 IDR — filled (fil_mxh12tlc004), reason "GLD-momentum-lookback30-threshold0: target weight changed sign". Risk approval present.
3. `ord_mxh12tmb005` SELL AAPL (equities) 0.020979 units @ 6,472,961.25 IDR, notional 135,796 IDR — filled (fil_mxh12tmb006), reason "AAPL-trend-fast10-slow20: target weight changed sign", reduceOnly=true, post open positions 1. Risk approval present.

- Refusals: none recorded (`refusals: []`).
- No order without risk approval observed in snapshot; reduce-only order correctly marked.

## Boundary check (snapshot evidence)
- Live trading: OFF (no live broker/execution evidence; fills are simulated desk records).
- Real capital: OFF (simulated IDR book, NAV ~905,991 IDR).
- External publishing: OFF (no publishing actions in snapshot).

**Report:** Clear — 3 filled orders all risk-approved (incl. 1 reduce-only), zero refusals, no rule breach or boundary violation evident in snapshot.
