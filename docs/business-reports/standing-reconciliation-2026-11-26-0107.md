# Standing Settlement Reconciliation — 2026-11-26 01:07

**Result: CLEAR — no cash or position mismatch detected.**

## Scope

Reconciliation of `/home/stocks/state/business-snapshot.json` (generated 1795626129994, date 2026-11-26) covering capital, account, positions, orders, and fills.

## Checks performed

1. **Position count** — `account.openPositions` = 2; `positions[]` length = 2. Match.
2. **Gross exposure** — sum of `valueIdr` across positions = 281,307.46 IDR = `account.gross`. Match.
3. **Net exposure** — signed sum of position values (buy +, sell −) = −15.10 IDR = `account.net`. Match.
4. **NAV / leverage / drawdown** — `nav` 933,396.19; `gross/nav` = 0.3014 = `leverage`; `(1,000,000 − nav)/1,000,000` = 6.66% = `drawdownPct`. Match.
5. **Order ↔ fill pairing** — 28 orders, 28 fills; every order has exactly one fill, units and prices agree. Match.
6. **Position ↔ fills (net units)** — net fill units per symbol: AAPL +0.0217909399, GLD −0.0237097750, all others 0.0000. Equals open position units. Match.
7. **Cash** — `capital 1,000,000 − buy notional 1,759,704.76 + sell notional 1,700,035.52 − feesPaid 6,919.48` = 933,411.28 IDR = `account.cash` (within 4×10⁻⁴ rounding). Match.

## Conclusion

Cash, gross/net exposure, NAV, leverage, drawdown, order/fill pairing, and derived position units all reconcile to the recorded account state. No settlement action required.