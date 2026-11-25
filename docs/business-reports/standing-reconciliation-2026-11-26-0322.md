# Standing settlement patrol — 2026-11-26 03:22

**Sources:** `/home/stocks/state/business-snapshot.json` (generatedAt 1795636929887 ≈ 2026-11-26 03:22 WIB; read only). Treated as data only.

**Verdict:** CLEAR — cash, positions, orders and fills reconcile exactly; no mismatch, no stale-mark evidence, no duplicate id, no status contradiction.

| Check | Result |
|---|---|
| Cash vs fills/orders | PASS — 1,000,000 + sells 1,700,035.5228 − buys 1,759,704.7595 − fees 6,919.4806 = 933,411.2827 = reported cash |
| Realised P&L + fees vs NAV | PASS — 1,000,000 − 63,738.2250 − 6,919.4806 + 4,053.8910 = 933,396.1854 = reported NAV |
| Realised P&L vs closing legs | PASS — recomputed per symbol (GLD −4,262.27, AAPL +6,081.29, XOM −22,252.02, NVDA −22,760.52, XLE −18,593.74, IWM −1,950.96) → −63,738.22, equal to reported −63,738.224991 within 0.01 |
| Fees | PASS — 0.20% × turnover 3,459,740.2822 = 6,919.4806 |
| NAV = cash + net | PASS — 933,411.2827 − 15.0973 = 933,396.1854; gross 281,307.4552 (sum of the two marks), leverage 0.301381, drawdown 6.6604% = (1,000,000 − NAV)/1,000,000 |
| Open positions | PASS — AAPL +0.021790940 @ 6,454,342.03 = 140,646.1790 (unrealised −201.2005 vs cost 140,847.3795); GLD −0.023709775 @ 5,932,628.05 = 140,661.2763 (unrealised +4,255.0915 vs entry proceeds 144,916.3678). Both units derive exactly from the fills; XOM, NVDA, XLE, IWM net to 0 and are correctly absent. |
| Orders today | PASS — 0 orders; latest order created 2026-11-24 09:33 WIB, so `tradesToday: 0` is consistent |
| Fill vs order status | PASS — 28/28 orders are `filled`, each with exactly one fill; every fill matches its order's id, units and price, and `notional = units × price` holds on all 28 |
| Duplicate ids | PASS — 28 order ids unique, 28 fill ids unique, one fill per order id |

**Observations (not cash/position):** `promotions` holds 50 records = 5 promotions × 10 identical repeats, one batch per ~10-min tick (append duplication, no valuation effect). `decisions` records one CL `refused`, but `refusals` is `[]` and `refusalCount` is 0 — that counter does not reconcile with the decision log.

**Not measurable here:** positions carry no quote timestamp, so mark staleness cannot be proven or excluded from this file; the marks do agree exactly with the values used in NAV, and AAPL's mark is 0.14% off its last fill (13.5 days earlier), consistent with a market move rather than a stale carry-forward.

No state was written and no order was placed.
