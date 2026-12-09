# Standing Portfolio Patrol
Timestamp: 2026-12-10 12:02 UTC (tick)

## Capital
- NAV: 910,746 IDR | Cash: 912,303 IDR
- Realized PnL: -80,532 IDR | Fees: 9,712 IDR
- Drawdown: 8.93% (limit 25%), kill switch off

## Exposure
- Gross: 274,863 IDR (30.2% of NAV) | Leverage: 0.303x
- Open positions (2): GLD (sell, ETFs, 138,210 IDR, +990 IDR unrealized) ; AAPL (buy, equities, 136,653 IDR, 0 IDR unrealized)

## Market data note
- business-market.json lists 29 instruments but price/integrity/trend fields are null in the snapshot read; no fresh market signal to cite.

## One risk
- Concentration: both positions sit ~15% of NAV each (near 20% single-position limit), leaving little headroom if either moves against the book.

## One opportunity
- 69.8% of NAV is cash (912k of 911k NAV, net exposure small) — dry powder available for a validated/promoted setup if risk allows.

## One action
- Refresh market data for GLD and AAPL (node market-data.js refresh/bars) and confirm integrity before any next order; do not add exposure while market signals are null.
