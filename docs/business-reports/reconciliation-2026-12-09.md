# Reconciliation report — 2026-12-09

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1796811737903). Capital IDR 1,000,000.

## Cash
- Stated cash: **IDR 912,303.230287328**
- Fill-derived cash (capital + sum sell notionals − sum buy notionals − feesPaid): **IDR 1,230,662.151006587**
  - Buys: IDR 1,851,339.373210839 (14 orders)
  - Sells: IDR 2,091,713.692413241 (16 orders)
  - Net trade cash: IDR 240,374.319202402
  - Fees paid: IDR 9,712.168195815466
- **Disagreement:** stated cash is IDR 318,358.920719259 **lower** than fill-derived cash. (Assumes starting cash = capital and no other flows; if fees are embedded in notionals, discrepancy remains ~IDR 318k.)

## Positions (stated)
| Symbol | Side | Units | Avg price IDR | Last price IDR | Value IDR |
|---|---|---|---|---|---|
| GLD | sell | 0.021799251923147474 | 6,385,572.37 | 6,340,134.78 | 138,210.19529592918 |
| AAPL | buy | 0.020978942247826416 | 6,513,811.90 | 6,513,811.90 | 136,652.88366330447 |

## Market value
- Stated gross: **IDR 274,863.07895923365** (= GLD + AAPL values; arithmetic checks).
- Net position value: **IDR -1,557.311632624711**.
- Market value of XOM/NVDA/XLE residuals below cannot be computed from snapshot (no prices provided).

## Net asset value
- Stated NAV: **IDR 910,745.9186547033**.
- Check: cash + net position value = 912,303.230287328 − 1,557.311632624711 = 910,745.9186547033 (internally consistent).
- Drawdown vs capital: 8.925408134529669% = (1,000,000 − NAV)/1,000,000 (consistent).
- NAV vs fill-derived cash: if cash were 1,230,662.151006587, NAV would be ~1,229,104.839373962 (using stated net −1,557.311632624711) — a difference of IDR 318,358.920719259.

## Fees paid
- Stated feesPaid: **IDR 9,712.168195815466**.
- No per-trade fee field exists in orders or fills; fees cannot be independently verified from the snapshot.

## Order / fill matching
- Orders: **30**, all status `filled`.
- Fills: **30**.
- Every order has exactly one matching fill by `orderId`; symbol, side, units and price agree on all 30. No unmatched orders or fills.

## Fill-derived net positions (buy − sell)
| Symbol | Net units | Stated position | Disagreement |
|---|---|---|---|
| AAPL | +0.020978942247826416 | buy 0.020978942247826416 | none |
| GLD | +0.000664332856940601 | sell 0.021799251923147474 | opposite sign; 0.022463584780088075 units apart |
| XMRUSD | 0 | (none) | none |
| IWM | 0 | (none) | none |
| XOM | −0.045813480147741524 | (none) | unrecorded open short |
| NVDA | −0.040389824056325692 | (none) | unrecorded open short |
| XLE | −0.12493583702277021 | (none) | unrecorded open short |

## Findings (numbers that do not add up)
1. **Cash:** stated 912,303.230287328 vs fill-derived 1,230,662.151006587 → **IDR 318,358.920719259** apart (stated lower).
2. **GLD position:** stated short 0.021799251923147474 units vs fill-derived long 0.000664332856940601 units → **0.022463584780088075 units** apart, opposite sign. The final GLD buy fill (0.022463584780088076 units) does not close the open short (0.021799251923147474 units); residual 0.000664332856940602 units.
3. **Missing positions:** XOM (−0.045813480147741524), NVDA (−0.040389824056325692) and XLE (−0.12493583702277021) have non-zero fill residuals but no entry in `positions`. Stated `openPositions` = 2; fills imply 5 non-zero residuals (GLD, AAPL, XOM, NVDA, XLE) → **3 positions unrecorded**.
4. **Gross market value:** IDR 274,863.07895923365 excludes the XOM/NVDA/XLE residual values, which cannot be verified from the snapshot (no prices).
5. **Fees:** IDR 9,712.168195815466 recorded but no per-trade fee field to verify against.
