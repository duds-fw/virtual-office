# Standing reconciliation — 2026-11-26 01:12

**Source:** `/home/stocks/state/business-snapshot.json` (`generatedAt` 1795626729859, book date 2026-11-26). Simulated IDR only. Read-only patrol.

## Finding

No cash or position mismatch; the book ties to floating-point noise on every independent check. One pre-existing labelling defect remains: all 28 fills carry `"currency": "USD"` next to an IDR-priced field (`priceIdr`), while capital, notionals, position values and account NAV/cash are IDR. The book reconciles only if those fill prices are read as IDR; taken literally as USD, no IDR reconciliation is possible without an FX rate, and none exists in the snapshot. Treat as a fill-writer labelling defect, not a numeric break.

## NAV bridge (IDR)

| Component | Amount |
|---|---:|
| Capital | 1,000,000.0000000000 |
| Realised P&L | −63,738.2249914303 |
| Fees paid | −6,919.4805644937 |
| Unrealised P&L | +4,053.8909642567 |
| **Bridge NAV** | **933,396.1854083327** |
| Stated `account.nav` | 933,396.1854083331 |

Difference 3.5×10⁻¹⁰ — floating-point. Unrealised = AAPL −201.2005416693 + GLD +4,255.0915059260.

## Cash check (IDR)

Fills: sell proceeds 1,700,035.5227603775 − buy cost 1,759,704.7594864646 = net trade cash −59,669.2367260871. Capital + net trade cash − fees = **933,411.2827094193** vs stated cash **933,411.2827094197** (Δ ≈ 4.7×10⁻¹⁰). Realised P&L recomputed by pairing buy/sell fills per symbol = −63,738.2249914303 vs stated (Δ ≈ 7×10⁻¹²). Cash = NAV − net ties to ~1×10⁻¹⁰.

## Cash and exposure

* Gross = 140,646.1789662843 (AAPL long) + 140,661.2762673709 (GLD short) = 281,307.4552336553 — matches `account.gross`.
* Net = −15.0973010866 — matches `account.net`. Leverage 0.30138054947223897 = gross/NAV; drawdown 6.660381459166692%.

## Order / fill ledger

* 28 orders, all `status: filled`; 28 fills. Every `fill.orderId` maps to exactly one order and every order to exactly one fill, with symbol, market, side, units, `priceIdr` and `at == createdAt` matching on all 28 pairs. No orphan, duplicate or missing fill.
* Net units from fills: AAPL +0.02179093985297899 (long), GLD −0.023709775007278763 (short); IWM, XOM, NVDA, XLE net zero (~10⁻¹⁸ dust). Exactly the two open positions.
* `openPositions` 2 matches the positions array. Position `units × priceIdr` equals `valueIdr` on both to the last digit.

## Not measurable from the snapshot

* Per-fill fees: `feesPaid` is a single aggregate (6,919.480564493683); no fee field on orders or fills.
* Deposits/withdrawals: no such ledger. The cash bridge closes to sub-float-noise.
* FX: no rate stored; the `USD` label on fills cannot be reconciled as currency and must be treated as IDR to close.
