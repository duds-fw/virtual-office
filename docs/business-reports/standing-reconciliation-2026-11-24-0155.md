# Standing Settlement Reconciliation — 2026-11-24 01:55

**Source:** `/home/stocks/state/business-snapshot.json` (date 2026-11-24, `generatedAt` 1795485129798). Simulated capital. File-only patrol between scheduled intakes; no account state was modified.

**Result: NO MISMATCH FOUND.** All three integrity checks pass to floating-point precision.

## Figures examined

| Item | IDR |
|---|---:|
| Capital (simulated) | 1,000,000.00 |
| NAV (reported) | 929,954.2645222113 |
| Cash (reported) | 928,351.2869664844 |
| Gross exposure | 271,052.8137528617 |
| NET exposure | 1,602.9775557269168 |
| Realised P&L | -63,738.22499143033 |
| Fees paid | 6,909.340292463753 |
| Open positions | 2 (AAPL long, GLD short) |

## Check 1 — Cash against the ledger

The snapshot has no separate ledger object, so ledger cash was rebuilt from capital and the 27 fills:

- Buy notional (cash out): 1,759,704.7594864646
- Sell notional (cash in): 1,694,965.3867454123
- Net trade cash flow: **-64,739.3727410523**
- Less fees paid: -6,909.340292463753
- Rebuilt cash: **928,351.2869664840** vs reported **928,351.2869664844** — difference **0.0000000004 IDR** (floating-point noise). **Pass.**

Note, not a discrepancy: realised P&L (-63,738.22499143033) differs from net trade cash flow by 1,001.14774962 IDR. That is exactly the net entry cost still tied up in the two open positions — AAPL long 140,847.37950795362 less GLD short proceeds 139,846.23175833176 — not missing cash.

## Check 2 — NAV against cash plus NET (shorts netted)

- AAPL long value: +136,327.8956542943
- GLD short value: -134,724.91809856737
- NET: **1,602.97755572693** vs reported 1,602.9775557269168 (rounding only)
- Cash + NET: **929,954.2645222112** vs NAV **929,954.2645222113** — difference 0.0000000001 IDR
- Gross (sum of absolute values): 271,052.81375286167 vs reported 271,052.8137528617. **Pass.**

## Check 3 — Filled orders matched to fills

27 orders carry status `filled`; 27 fill records exist. Each `orderId` appears exactly once in `fills`, with matching symbol, side, units and `priceIdr`. No orphan fills, no missing fills, no unit or price drift. Latest pair: `ord_mwq1q9c9009` (IWM sell, 0.02898414701193864 @ 4,686,468.43) → `fil_mwq1q9c9010`. **Pass.**

**Conclusion: No cash or position mismatch; the book is internally consistent between scheduled intakes.**

**Limits:** snapshot only — no external broker/bank statement and no independent price feed, so the ledger is reconstructed from fills and open positions cannot be independently re-marked. Figures apply to simulated capital.
