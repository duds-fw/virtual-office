# Standing reconciliation — 2026-11-27 03:45 (WIB)

**Source:** `/home/stocks/state/business-snapshot.json` (only file read)

- `date`: **2026-11-27**
- `generatedAt`: **1795722195796** (= 2026-11-26T19:43:15.796Z = 2026-11-27 02:43 WIB)
- `capital`: 1,000,000 IDR

**VERDICT: CLEAR — no cash or position mismatch found. 4 of 5 checks PASS; 1 check NOT RUN (no cash ledger in the file).**

Method: single point-in-time snapshot, arithmetic only on recorded values. No prior snapshot was available, so no trend or limit-history comparison is possible.

## 1. NAV = cash + position values — PASS

Sign convention used: **cash + long values − short values**. The file records the GLD position as `"side": "sell"` with a positive `units` magnitude (0.023709775007278763), i.e. a short, so its `valueIdr` is subtracted.

| item | IDR |
|---|---|
| `account.cash` | 933,411.2827094197 |
| AAPL (`side` buy) `valueIdr` | +142,113.81510858733 |
| GLD (`side` sell) `valueIdr` | −142,395.22901711328 |
| **computed NAV** | **933,129.8688008938** |
| `account.nav` | 933,129.8688008938 |
| difference | 0 (\|Δ\| < 1e-9) |

Under the opposite convention (short added) NAV would be 1,217,920.3268351203, i.e. +284,790.4580342265 above the recorded NAV — the recorded NAV balances only under the signed convention.

## 2. Orders vs fills — PASS

- `orders`: **28**, every one `"status": "filled"`; no other order status occurs anywhere in the file.
- `fills`: **28**; every `fill.orderId` resolves to one of the same 28 order ids.
- Orders without a fill: **0**. Fills without an order: **0**. Mapping is 1:1 with no duplicates.
- All 28 pairs agree on `symbol`, `side`, `units`, `priceIdr` — identical to the last digit on units and price. `fill.at` == `order.createdAt` on all 28.
- Example: `ord_mwu2xtwj001` / `fil_mwu2xtwj002` — GLD sell 0.0008617789350357057 @ 5,883,337.14.

## 3. Fee rate — PASS (computed)

- Σ `notionalIdr` over the 28 orders = **3,459,740.282246842**
- `account.feesPaid` = 6,919.480564493683
- **Computed rate = 6,919.480564493683 ÷ 3,459,740.282246842 = 0.002000000000 = 20.00 bps** (0.20% of notional). I computed this rate from the file; the file states no fee rate anywhere.
- 0.002 × 3,459,740.282246842 = 6,919.480564493684 → \|Δ\| = 1e-12 IDR.
- Corroboration: the cash balance in check 4 closes only if fees are charged at exactly 0.2% of every notional.

## 4. Cash movement vs orders — NOT RUN (no cash ledger)

**NOT RUN — no cash ledger exists in the file.** Top-level keys are exactly: `date, generatedAt, capital, account, positions, orders, fills, risk, strategies, decisions, refusals, refusalCount, promotions, demotions`. There is no ledger, cash-entry, deposit or withdrawal array; the only cash datum is `account.cash`. The file is **silent** on cash movements — silence is not clean.

Derived cross-check (built from the order/fill log, not from a ledger):
- Σ sell notionals = 1,700,035.5227603775; Σ buy notionals = 1,759,704.7594864645
- cash = 1,000,000 + 1,700,035.5227603775 − 1,759,704.7594864645 − 6,919.480564493683 = 933,411.2827094193
- vs `account.cash` 933,411.2827094197 → \|Δ\| ≈ 4e-13 IDR.

So recorded cash is fully explained by the recorded trades **under the assumption of zero external flows**. This check cannot detect a deposit or withdrawal: the file holds no independent record of one.

## 5. Position valuations and account internals — PASS

Units × price vs `valueIdr`:
- AAPL: 0.02179093985297899 × 6,521,692.78 = 142,113.815109 vs recorded 142,113.81510858733 → \|Δ\| < 1e-6
- GLD: 0.023709775007278763 × 6,005,760.45 = 142,395.229017 vs recorded 142,395.22901711328 → \|Δ\| < 1e-6

Position units rebuilt from the fills reproduce the recorded positions:
- AAPL: +0.022803830513232964 − 0.022803830513232964 + 0.02179093985297899 = 0.02179093985297899 (long) ✓
- GLD: −0.02323169822611302 + 0.02323169822611302 − 0.022463584780088076 + 0.022463584780088076 − 0.021305066894913596 + 0.021305066894913596 − 0.022847996072243058 − 0.0008617789350357057 = −0.023709775007278763 (short) ✓

Unrealised PnL:
- AAPL: 0.02179093985297899 × (6,521,692.78 − 6,463,575.25 entry) = 1,266.4356 vs recorded 1,266.4356006336873 ✓
- GLD short: entry = weighted average of the two live sell legs, (139,846.23175833176 + 5,070.136014965214) ÷ 0.023709775007278763 = 6,112,093.76; 0.023709775007278763 × (6,112,093.76 − 6,005,760.45) = 2,521.1388 vs recorded 2,521.138756183727 ✓

Account block:

| field | recorded | recomputed from file | verdict |
|---|---|---|---|
| `gross` | 284,509.0441257006 | 142,113.81510858733 + 142,395.22901711328 = 284,509.0441257006 | PASS |
| `net` | −281.41390852595214 | 142,113.81510858733 − 142,395.22901711328 = −281.41390852595 | PASS |
| `leverage` | 0.30489758568258585 | 284,509.0441257006 ÷ 933,129.8688008938 = 0.30489758568 | PASS |
| `drawdownPct` | 0.06687013119910623 | (1,000,000 − 933,129.8688008938) ÷ 1,000,000 = 0.0668701311991062 | PASS (identity only — caveat 2) |
| `openPositions` | 2 | len(`positions`) = 2 | PASS |
| `realizedPnl` | −63,738.22499143033 | rebuilt from the 28 fills (long: sell − buy; short: sell − buy) = −63,738.2249914304 | PASS (\|Δ\| ≈ 4e-11) |

Equity roll-forward: 1,000,000 + (−63,738.22499143033) − 6,919.480564493683 + (1,266.4356006336873 + 2,521.138756183727) = 933,129.8688008934 vs `account.nav` 933,129.8688008938 → \|Δ\| ≤ 5e-10.

Risk limits, all within: largest position 142,395.23 ÷ 933,129.87 = 15.26% of NAV (cap 20%); gross 30.49% of NAV (cap 100%); leverage 0.305 (cap 2); drawdown 6.69% (cap 25%); open positions 2 (cap 6); smallest order notional 5,070.14 (floor 5,000); `risk.tradesToday` = 0.

## Mismatch detail

**Cash or position mismatches found: none.** Checks 1, 2, 3 and 5 reconcile to floating-point noise (worst case \|Δ\| = 1e-6 IDR against 3,459,740 IDR of turnover).

Caveats — what this file cannot show:

1. **No cash ledger (check 4 NOT RUN).** Cash reconciles only under a zero-external-flow assumption; any deposit or withdrawal would be invisible here.
2. **`drawdownPct` is not a max drawdown.** It equals (capital − NAV) ÷ capital exactly. The file holds no NAV series, so peak-to-trough drawdown is **NOT RUN**. The highest NAV visible anywhere in the file is 1,000,000.000 (capital; also `ord_mvy7m2kv001.riskApproval.measured.nav`) and the lowest is the current 933,129.87, so on the sampled points the two definitions coincide.
3. **Fill currency label.** All 28 fills carry `"currency": "USD"` while every price field is `priceIdr`. Labelling inconsistency only; all arithmetic above is IDR.
4. **Fee rate is inferred, not read.** No fee-rate field exists in the file; 20.00 bps is derived from `feesPaid` ÷ Σ notionals and corroborated by the cash reconstruction.
5. **Completeness of the order/fill arrays is inferred, not stated.** No retention cap is declared. The earliest recorded order carries `riskApproval.measured.nav` = 1,000,000.000 = capital (consistent with inception), and cash closes on the 28 fills to 4e-13 — a dropped trade would break that by its notional. Not proof, but strong.
6. **No PnL-basis field.** `realizedPnl` reproduces to 4e-11 under round-trip matching with average cost on the open short; the file does not state its cost basis, so an equal-today but different basis cannot be excluded.
7. **Strategy validation notes contradict their own metrics** (outside cash/position scope, flagged): `XLE-trend-fast10-slow20` carries `validation.result = "pass"` with notes claiming "61 in-sample trades and 14 out-of-sample trades" and out-of-sample Sharpe +2.2573, while the same object's metrics record 47 in-sample trades, 15 out-of-sample trades and out-of-sample Sharpe −1.1366 — and the same object's `validation.refused` block records "out-of-sample sharpe -1.14 is below 0.5".
8. **Promotion-log churn:** `promotions` holds 50 entries for 3 distinct strategy ids, re-promoted on a fixed ~600 s cadence with identical reasons. No effect on cash or positions; flagged as governance noise.
9. **Single point in time.** No prior snapshot was read, so no trend, limit history or drawdown path is available.

---
Written by the Financial Controller's delegate for board task `task_ddz4xm` (owner `fin`, phase Monitoring). No file other than the snapshot was read; no file other than this report was written.
