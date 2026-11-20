# Standing Reconciliation — 2026-11-20

Source (sole authority): `/home/stocks/state/business-snapshot.json`. `generatedAt`: **1795156030711** (~2026-11-20T06:27:10Z); `date`: 2026-11-20; capital currency: IDR.

**Verdict: CLEAR — all settlement/cash-integrity checks reconcile; no cash or position mismatch found.**

| Check | Computed from source | Reported | Δ |
|---|---|---|---|
| cash + net = NAV | 792789.663604439 + 138959.1631907396 = 931748.8267951786 | `nav` 931748.8267951786 | 0 |
| gross = Σ position values | 138959.1631907396 + 139846.23175833176 + 139846.23175833176 = 418651.62670740312 | `gross` 418651.6267074031 | ~2e-11 (float noise) |
| net = long − short | (AAPL 138959.1631907396 + IWM 139846.23175833176) − GLD 139846.23175833176 = 138959.1631907396 | `net` 138959.1631907396 | 0 |

Positions: 3 entries (AAPL buy, GLD sell, IWM buy) = `account.openPositions` 3.

Orders vs fills: 26 orders (`id` `ord_*`), 26 fills (`id` `fil_*`), 26 `orderId` refs. All IDs unique; every order has exactly one fill and every fill points to a distinct order — no duplicates, no orphans.

Unsettled orders: **0** — all 26 order `status` values are `"filled"`. (Other `status` values in the file belong to strategies, not orders.)
