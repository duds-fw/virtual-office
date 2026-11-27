# Standing settlement reconciliation — 2026-11-27 08:25

**Source:** `/home/stocks/state/business-snapshot.json` (date 2026-11-27, generatedAt 1,795,738,930,001).

**VERDICT: CLEAR — no cash or position mismatch found. All 5 checks PASS.**

Method: single point-in-time snapshot, arithmetic on recorded values.

## 1. NAV = cash + position values — PASS

Sign convention: cash + long values − short values. GLD is recorded as a sell (short) with positive units magnitude, so its valueIdr is subtracted. Computed NAV = 933,411.2827094197 − 142,113.81510858733 + 142,395.22901711328 = wait correction: cash + net where net = AAPL valueIdr − GLD valueIdr = −281.41390852595214. cash + net = 933,411.2827094197 − 281.41390852595214 = 933,129.8688008937 ≈ account.nav 933,129.8688008938. Difference 0 (|Δ| < 1e-9). Under the unsigned convention NAV would be 1,217,920.3268351203, +284,790.4580342265 above the recorded NAV.

## 2. Orders vs fills — PASS

28 orders, all status `filled`; 28 fills. 1:1 pairing with no unmatched orders or fills. Every pair agrees on symbol, side, units, priceIdr, and fill.at === order.createdAt.

## 3. Fee rate — PASS (computed)

Σ notionalIdr over 28 orders = 3,459,740.282246842 IDR. account.feesPaid = 6,919.480564493683. Computed rate = 6,919.480564493683 ÷ 3,459,740.282246842 = 0.002 exactly = **20.00 bps**. 0.002 × 3,459,740.282246842 = 6,919.480564493684 (|Δ| = 1e-12 IDR).

## 4. Cash movement vs orders — PASS (derived cross-check)

cash = 1,000,000 + Σsell notionals − Σbuy notionals − feesPaid = 1,000,000 + 1,700,035.5227603775 − 1,759,704.7594864645 − 6,919.480564493683 = 933,411.2827094193 vs account.cash 933,411.2827094197 (|Δ| ≈ 4e-13 IDR). Cash fully explained by the trade log under zero external-flow assumption.

## 5. Position valuations and account internals — PASS

Units × price vs valueIdr: AAPL diff < 1e-6 IDR, GLD diff < 1e-6 IDR. Position units rebuilt from fills reproduce recorded positions exactly. Account block: gross = 284,509.0441257006, net = −281.41390852595214, leverage = 0.30489758568258585, drawdownPct = 0.06687013119910623, openPositions = 2, all matching recorded values.

**Mismatch detail:** No unmatched orders, no unmatched fills, no position valuation mismatch, and no arithmetic mismatch in the account fields. All reconciliations hold to floating-point noise.

**Caveats:** (1) No cash ledger exists; cash reconciles under zero external-flow assumption only. (2) Fill currency label: all 28 fills carry "currency": "USD" while price fields are `priceIdr`. (3) Fee rate is inferred (no fee-rate field in file). (4) Single point in time — no trend history available.

---
Written by the Financial Controller's delegate for standing patrol. No file other than the snapshot was read; this report was written to the standing-reconciliation path.