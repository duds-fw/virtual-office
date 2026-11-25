# Standing reconciliation — 2026-11-25 05:52

Source: `/home/stocks/state/business-snapshot.json` (generatedAt `1795585929837`, date 2026-11-25). All amounts IDR. Independent arithmetic from snapshot fields only; no state read beyond that file.

## NAV bridge

| Component | Value |
|---|---:|
| capital | +1,000,000.0000000000 |
| realised P&L | −63,738.22499143033 |
| fees paid | −6,919.480564493683 |
| unrealised P&L (AAPL −201.20054166931698; GLD +4,255.091505926049) | +4,053.890964256732 |
| computed NAV | 933,396.1854083327 |
| stated `account.nav` | 933,396.1854083331 |
| difference | −0.00000000038 (floating point) |

Realised cross-check from closed round trips by symbol (GLD −4,262.26734956157; XOM −22,252.02441506131; AAPL +6,081.28561456558; NVDA −22,760.51648021275; IWM −1,950.96036286907; XLE −18,593.74199829125) = −63,738.22499143037 vs stated −63,738.22499143033: difference −0.00000000000004.

## Cash bridge from fills

| Component | Value |
|---|---:|
| sell proceeds (13 fills, units × priceIdr) | +1,700,035.5227603776 |
| buy cost (15 fills, units × priceIdr) | −1,759,704.7594864645 |
| net fill flow | −59,669.23672608687 |
| fees | −6,919.480564493683 |
| computed cash = capital + flow − fees | 933,411.2827094194 |
| stated `account.cash` | 933,411.2827094197 |
| difference | −0.00000000025 (floating point) |

Open-leg check: AAPL buy cost 140,847.37950795362; GLD short legs 139,846.23175833176 + 5,070.136014965214 = 144,916.36777329697. Their net +4,068.98826534 reconciles cash flow to realised P&L.

## Positions, counts, labels

- Gross: 140,646.17896628432 (AAPL) + 140,661.27626737094 (GLD) = 281,307.45523365526 vs stated `gross` 281,307.4552336553; difference −0.00000000000004.
- Net: +140,646.17896628432 − 140,661.27626737094 = −15.09730108661462 vs stated `net` −15.097301086614607; difference −0.00000000000001.
- `cash + net` = 933,396.1854083328 vs stated NAV 933,396.1854083331; difference −0.0000000000003. Leverage gross/NAV = 0.3013805494722390 vs stated 0.30138054947223897.
- Position count: `account.openPositions` 2 = `positions` array length 2 (AAPL buy, GLD sell). No extra or missing position.
- Fills vs orders: 28 fills, 28 orders, all `status: filled`; 28 distinct `orderId` values map 1:1 to the 28 order IDs. No duplicate, orphan or unmatched fill.
- Defect (non-numeric): all 28 fills carry `"currency": "USD"` beside IDR-denominated `priceIdr`, while matching order `notionalIdr` and every account field are IDR. The label is wrong; no numeric value is misstated, and all bridges above reconcile in IDR.

Verdict: RECONCILED — every bridge agrees to floating-point tolerance (≤1e-9); one labelling defect to fix in the fill writer, not a book break.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
