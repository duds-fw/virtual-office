# Standing reconciliation — 2026-11-24 23:35

**Source:** `/home/stocks/state/business-snapshot.json` (`generatedAt` 1795534329825, book date 2026-11-24). Simulated IDR only; no FX conversion applied. Read-only patrol: no state file was changed, no live trading.

## Finding

One label discrepancy, no cash or position mismatch. All **28/28 fills** carry `"currency": "USD"` next to an IDR-priced field (`priceIdr`), while `capital.currency`, every order `notionalIdr`, every position `valueIdr`/`unrealisedPnlIdr` and the account NAV/cash are IDR. The book reconciles only if those fill prices are read as IDR; taken literally as USD, no IDR reconciliation is possible without an FX rate, and none exists in the snapshot. Treat as a labelling defect (fill writer should emit `IDR`), not a numeric break.

## NAV bridge (IDR)

| Component | Amount |
|---|---:|
| Capital | 1,000,000.0000000000 |
| Realised P&L | −63,738.2249914303 |
| Fees paid | −6,919.4805644937 |
| Unrealised P&L | −1,198.0441910541 |
| **Bridge NAV** | **928,144.2502530219** |
| Stated `account.nav` | 928,144.2502530223 |

Difference 4×10⁻¹⁰ — floating-point, not a break. Unrealised = AAPL −2,236.6109531304432 + GLD +1,038.5667620763525 = −1,198.0441910540907.

Independent cash check from the ledger: fills sell proceeds 1,700,035.5227603775 − buy cost 1,759,704.7594864645 = net trade cash −59,669.2367260870. Capital + net trade cash − fees = **933,411.2827094193** vs stated cash **933,411.2827094197** (Δ ≈ 4×10⁻¹⁰). Realised P&L recomputed by pairing each buy/sell fill per symbol = −63,738.2249914304 vs stated −63,738.2249914303 (Δ ≈ 4×10⁻¹¹).

## Cash and exposure

* Cash = NAV − net: 928,144.2502530223 − (−5,267.032456397457) = 933,411.2827094198 vs stated 933,411.2827094197 (Δ ≈ 1×10⁻¹⁰).
* Gross = 138,610.76855482318 (AAPL long) + 143,877.80101122064 (GLD short) = 282,488.5695660438 — matches `account.gross`.
* Net = 138,610.76855482318 − 143,877.80101122064 = −5,267.032456397457 — matches `account.net`.
* `openPositions` 2 matches the positions array (AAPL buy 0.02179093985297899 units; GLD sell 0.023709775007278763 units). Leverage 0.3043584760548097 = gross/NAV; drawdown 7.18557497469777% = (1,000,000 − NAV)/capital.

## Order / fill ledger

* 28 orders, all `status: filled`; 28 fills. Every `fill.orderId` maps to exactly one order and every order to exactly one fill, with symbol, market, side, units, `priceIdr` and `at == createdAt` matching on all 28 pairs. No orphan, duplicate or missing fill; no unfilled order.
* Net units derived from fills: AAPL +0.02179093985297899 (long), GLD −0.023709775007278763 (short); IWM, XOM, NVDA and XLE net zero (NVDA/XLE closes leave ~10⁻¹⁸ float dust) — exactly the two open positions.
* Open-position cash at trade prices = AAPL buy 140,847.37950795362 − GLD short proceeds (139,846.23175833176 + 5,070.136014965214) = +4,068.98826534335. Net trade cash −59,669.23672608702 − 4,068.98826534335 = realised −63,738.22499143037, tying the ledger to the stated realised P&L.

## Not measurable from the snapshot

* Per-fill fees: `feesPaid` is a single aggregate (6,919.480564493683); no fee field on orders or fills, so it cannot be attributed line by line.
* Deposits/withdrawals: no such ledger exists in the snapshot. The cash bridge closes to sub-float-noise, so any such flow would be immaterial at this precision.
