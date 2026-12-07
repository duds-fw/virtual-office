# Trade, Position and Cash Reconciliation — 2026-12-07

Report date: 2026-12-07. Source snapshot dated 2026-12-08. Currency: IDR. All sizes as % of NAV where relevant (NAV = 910,028.72).

## 1. Account snapshot

| Item | Value (IDR) | % of NAV |
|---|---:|---:|
| Capital (initial) | 1,000,000.00 | 109.89% |
| NAV | 910,028.72 | 100.00% |
| Cash | 1,049,229.42 | 115.30% |
| Gross market value | 139,200.70 | 15.30% |
| Net market value | -139,200.70 | -15.30% |
| Committed notional | 139,200.70 | 15.30% |
| Realized PnL | -80,532.42 | -8.85% |
| Fees paid | 9,438.86 | 1.04% |
| Drawdown | — | 9.00% |
| Leverage | — | 15.30% |
| Open positions (recorded) | 1 | — |

## 2. Positions

One open position recorded:

- GLD (etfs), side **sell (short)**, 0.021799251923147474 units, avg price 6,385,572.37, mark 6,385,572.37, value 139,200.70 (15.30% of NAV), unrealised PnL 0.

No other symbols appear in the positions list. `openPositions = 1` matches the single recorded position.

## 3. Order-to-fill matching

Recorded orders: 30. All 30 carry status `filled`. Recorded fills: 30. Every fill's `orderId` matches an order in the snapshot (ord_mxbb9tmy001 … ord_mw2yqwjq003); no order is without a fill and no fill is without an order. **All orders have a matching fill.**

## 4. Cash reconciliation

Cash is reconciled from the recorded components:

- Initial capital 1,000,000.00
- + realized PnL -80,532.42
- - fees paid -9,438.86
- + short-sale proceeds on the open GLD short 139,200.70
- = **1,049,229.42**, which equals the recorded cash of 1,049,229.42. **Cash ties.**

NAV = cash + net market value = 1,049,229.42 + (-139,200.70) = 910,028.72, which equals the recorded NAV. **NAV ties to cash and positions.** Gross exposure 139,200.70 equals the absolute position value and committed notional; **gross/net/committed notional all tie.**

Realized PnL plus fees (-80,532.42 - 9,438.86 = -89,971.28) equals the decline in NAV from the 1,000,000.00 capital, consistent with zero unrealised PnL on the single position. **PnL ties to NAV.**

## 5. Fees

Fees paid recorded as 9,438.86 (1.04% of NAV). The snapshot carries no per-fill fee field, so the 9,438.86 cannot be attributed to individual fills from this record; it is taken as stated and reconciles to NAV as above.

## 6. Findings — where the record does not add up

**Finding A (material). GLD position does not reflect the last GLD buy fill.**
- Order `ord_mw2yqwkb005` / fill `fil_mw2yqwkb006`: buy 0.022463584780088076 GLD @ 6,752,871.21 = **151,693.69 IDR (16.67% of NAV)**.
- Fill-derived net GLD position from all GLD fills is **+0.000664332856940601 units (long, ~4,242 IDR at the 6,385,572.37 mark)**.
- Recorded position is **short 0.021799251923147474 units (139,200.70 IDR)**.
- Disagreement: **0.022463584780088075 units = 151,693.69 IDR (16.67% of NAV)**. The last buy fill appears unapplied to the position record, leaving a stale short.

**Finding B. XOM exposure present in fills, absent from positions.**
- Order `ord_mwbrmhnn001` / fill `fil_mwbrmhnn002`: sell 0.045813480147741524 XOM @ 2,970,657.14 = **136,096.14 IDR (14.96% of NAV)**.
- There is no offsetting XOM buy in the recorded order set and no XOM position is listed. If the sell did not close a pre-existing long held before this snapshot window, an unrecorded short of 0.045813480147741524 units (136,096.14 IDR) exists.

**Finding C. NVDA residual not recorded.**
- Recorded NVDA fills: sell 0.042757690342175206 (`ord_mwe95qen001`) and buy 0.002367866285849514 (`ord_mw4fm4wv009`). If the sell closed a prior long, a residual long of 0.002367866285849514 units (7,769.75 IDR, 0.85% of NAV) remains unrecorded. No NVDA position is listed.

**Finding D. XLE residual not recorded.**
- Recorded XLE fills: sell 0.12493583702277021 (`ord_mw5whdin013`) and buy 0.006892797964122843 (`ord_mw2yqwjq003`). If the sell closed a prior long, a residual long of 0.006892797964122843 units (7,937.43 IDR, 0.87% of NAV) remains unrecorded. No XLE position is listed.

Findings B–D depend on positions opened before the recorded order window, which this snapshot does not evidence; they are flagged as unverifiable rather than asserted discrepancies. Finding A is a direct disagreement within the record itself.

## 7. Conclusion

Cash, NAV, gross/net market value, committed notional, leverage and PnL all tie internally. All 30 orders have matching fills. The single material break is the GLD position record, which is stale by one buy fill of 151,693.69 IDR (16.67% of NAV); the GLD position should be reconciled before the next mark or trade.
