# Standing Reconciliation — 2026-12-09 23:24

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1796829738587, date 2026-12-09)

## Cash
- Cash: IDR 912,303.23
- Realized PnL: -80,532.42
- Fees paid: 9,712.17
- Starting capital: IDR 1,000,000.00

## Positions (2 open)
| Symbol | Market | Side | Units | Avg price IDR | Mark IDR | Value IDR | Unrealised PnL |
|---|---|---|---|---|---|---|---|
| GLD | etfs | sell (short) | 0.02179925 | 6,385,572.37 | 6,340,134.78 | 138,210.20 | +990.51 |
| AAPL | equities | buy (long) | 0.02097894 | 6,513,811.90 | 6,513,811.90 | 136,652.88 | 0.00 |

Gross exposure: IDR 274,863.08 | Net exposure: -1,557.31 | Committed notional: IDR 275,853.58

## Orders / Fills
- Orders: 30, all status `filled`
- Fills: 30, one-to-one with orders (no unmatched)
- Latest fills: AAPL buy (ord_mxfxk0h9001) and XMRUSD sell (ord_mxbb9tmy001) exits; current book = GLD short + AAPL long

## NAV check
- NAV (stated): IDR 910,745.92
- Recomputed: cash 912,303.23 + long 136,652.88 − short 138,210.20 = 910,745.91
- Difference: ~0.00 (rounding) — **PASS**
- Gross = sum |position values| 274,863.08 — **PASS**
- Net = long − short −1,557.31 — **PASS**
- Committed notional = 139,200.70 + 136,652.88 = 275,853.58 — **PASS**

## Fees
- Fees paid to date: IDR 9,712.17 (included in realized PnL)

## Risk state
- Kill switch: off
- Drawdown: 8.93% (limit 25%) — within
- Leverage: 0.303 (limit 2.0) — within
- Open positions: 2 (limit 6) — within
- Trades today: 1 (limit 20) — within
- Refusals: 0

## Reconciliation verdict
**RECONCILED — no discrepancies.** Cash, positions, orders/fills, NAV, gross/net/committed notional all tie out. No pending or unsettled items.

## Caveats
- GLD short carries unrealised gain of +990.51 (mark below entry); AAPL long flat.
- Historical realized PnL -80,532.42 reflects closed XMRUSD/IWM/XOM/NVDA/GLD round-trips and fees.
- Snapshot is a point-in-time simulated (paper) book; no live broker settlement.
- Strategy promotions/demotions are out of scope of this reconciliation.
