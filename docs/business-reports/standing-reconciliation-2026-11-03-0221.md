# Standing reconciliation — 2026-11-03 02:21 WIB (simulated book only: no live settlement, no real capital, no broker access)

1. Cash vs NAV: 698,800 cash + net positions 300,000 = 998,800 = reported NAV 998,800 -> RECONCILES, delta 0 IDR.
2. Signed position value: XLE buy +150,000 + XOM buy +150,000 + NVDA buy +150,000 + GLD sell -150,000 = +300,000 (gross 600,000 = 60.07% of NAV).
3. Capital cross-check: 1,000,000 capital - 1,200 fees = 998,800 = NAV, delta 0 IDR.
4. Orders: 4/4 status=filled - XLE buy 0.11804304, XOM buy 0.04414085, GLD sell 0.02323170, NVDA buy 0.04038982; notional 150,000 IDR each.
5. Fills: 4 fills, one per order (1:1, orderId unique), fill units == order units -> no partial, duplicate, rejected or unsettled order.
6. Risk approvals: all 4 carry warnings=[] (no warned fill); orderPctOfNav 15.00-15.01% <= 20% cap, post gross 60.05% <= 100% cap.
7. Ledger note: risk.tradesToday=0 in snapshot while 4 fills exist (order approvals measured tradesToday 0->3) - daily-trade counter not carried forward.
8. P&L: realised 0; unrealised 0 (every position marked at its own fill price, unrealised not recomputed); fees 1,200 (300/fill, 0.12% of NAV, 20bp of 600,000 gross); drawdown 0.12%.
9. Cash drag: idle cash 698,800 / NAV 998,800 = 69.95%; deployed gross only 60.07%.
10. Mark staleness: position priceIdr == fill priceIdr for all 4 symbols; newest price in file is the fill price (2026-11-02 02:12 WIB) vs snapshot 2026-11-03 02:19 WIB = ~1 day stale; no newer quote present.

CLEAR