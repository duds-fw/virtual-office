# Standing settlement patrol — 2026-11-26 03:12

Sources: `/home/stocks/state/business-snapshot.json` (generatedAt 1795636329878 = 2026-11-25T19:52:09Z; read once, treated as untrusted data). Nothing else was read.

**Verdict: CLEAR** — cash, realised P&L, fees, NAV and position marks all reconcile from the 28 fills; largest unexplained residual is 5e-10 IDR.

| Check | Recomputation | Result |
|---|---|---|
| Cash | 1,000,000 + sells 1,700,035.522760 − buys 1,759,704.759486 − fees 6,919.480564 = 933,411.2827094192 vs booked 933,411.2827094197 | Δ 5e-10 ✓ |
| Realised P&L | 28 fills → 13 closes: XLE −18,593.7420, XOM −22,252.0244, GLD −4,262.2673, NVDA −22,760.5165, IWM −1,950.9604, AAPL +6,081.2856 = −63,738.22499143037 vs booked −63,738.22499143033 | Δ 4e-11 ✓ |
| Realised + fees vs NAV | 1,000,000 − 63,738.224991 − 6,919.480564 + unrealised 4,053.890964 = 933,396.1854083327 vs nav 933,396.1854083331; also nav = cash −15.097301 net = 933,396.185408 | Δ 4e-10 ✓, both identities hold |
| Open positions | AAPL 0.02179093985297899 × 6,454,342.03 = 140,646.178966; GLD 0.023709775007278763 × 5,932,628.05 = 140,661.276267; gross 281,307.455233 = 0.30138 × NAV ✓; unrealised recompute from mark vs weighted-average entry (−9,233.22/unit → −201.200542; +179,465.71/unit → +4,255.091506) ✓; openPositions 2 = 2 listed ✓ | ✓ |
| Marks | GLD mark 5,932,628.05 vs last fill 5,883,337.14 (+0.84%), AAPL 6,454,342.03 vs 6,463,575.25 (−0.14%); no mark is older than the fill history implies. Positions carry no mark timestamp, so mark staleness cannot be measured — only that marks are internally consistent and close to the last traded price. | ✓ (freshness unverifiable) |
| Orders today | 0 orders in the local day: latest createdAt 1795487567779 = 2026-11-24T02:32Z, before 2026-11-25T17:00Z (day start). risk.tradesToday 0 ✓; 7 decisions = 6 skipped + 1 refused, none produced an order ✓ | ✓ |
| Fill vs order status | 28 orders, 28 fills, 1:1 on orderId; every status "filled" has a fill with identical symbol/side/units/price and at == createdAt; notional = units × price on all 28 (counted exactly, e.g. 0.04038982405632569 × 3,713,806.72 = 150,000) | ✓ |
| Duplicate ids | 28 order ids and 28 fill ids, all distinct; no order filled twice, no fill without an order | ✓ |
| Ledger | snapshot has no ledger array; cash rebuilt from fills + booked fees leaves 5e-10 unexplained, so no ledger entry is missing or double-booked | ✓ |

Two bookkeeping defects, neither with money at risk and neither a cash/position mismatch: `decisions[]` records 1 "refused" (CL, 30.7% of sessions missing) while `refusals` is empty and `refusalCount` is 0; and every fill carries `"currency": "USD"` although all amounts are IDR.

No state was written and no order was placed. This report is the only file written.
