# Standing settlement patrol — 2026-11-27 00:23 (office clock)
VERDICT: CLEAR — no cash/position mismatch; NAV identity residual is zero and 28 orders pair 1:1 with 28 fills; the three unbuildable bridges are declared below, not hidden.

Basis: one file only, `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795710130025 (`date` 2026-11-26), read as data. Orchestrator-verified baseline for this tick is not contradicted anywhere below.

## NAV and positions
NAV 933,129.8688 IDR = cash 933,411.2827 + signed position value −281.4139 (AAPL +142,113.8151 − GLD 142,395.2290); residual 0.0000 IDR — zero-residual identity holds.
Gross 284,509.0441 IDR = 30.49% NAV; net −281.4139; leverage 0.3049x (2x limit); 2 open positions (6 limit).
Positions priced explicitly: AAPL buy 0.021790939853 @ 6,521,692.78 IDR = 142,113.8151, unrealised +1,266.4356; GLD sell 0.023709775007 @ 6,005,760.45 IDR = 142,395.2290 (signed −142,395.2290), unrealised +2,521.1388. No missing or stale price field.

## Settlement
Orders 28, fills 28; every order is `status: filled`, every fill carries an `orderId`, pairing 1:1 with no orphan order and no orphan fill.
All 28 fills label `currency: "USD"` while their price field is `priceIdr`; amounts reconcile in IDR, so this is a labeling inconsistency only — not a settlement mismatch.

## Cash, capital, PnL
Capital bridge from explicit fields: 1,000,000 + realised −63,738.2250 − fees 6,919.4806 + unrealised +3,787.5744 = NAV 933,129.8688 IDR (zero residual).
Cash/capital gap: cash 933,411.2827 − (capital + realised (−63,738.2250) − fees 6,919.4806 = 929,342.2944) = +4,068.99 IDR.
That gap = unrealised +3,787.57 − signed position value (−281.41) = +4,068.99 (subtracting a negative); consistent with net open-position entry cash flow, unconfirmed by any explicit field.
Realised −63,738.2250, fees 6,919.4806, unrealised +3,787.5744 → net capital change −66,870.1312 = NAV − capital; `tradesToday` 0 against a 20/day limit.

## Drawdown and unbuildable bridges
Drawdown 6.687% against the code-enforced 25% ceiling — 18.313 pp headroom, inside limit.
Cash vs ledger bridge: NOT RECONSTRUCTABLE / NOT ASSERTED — no opening-cash, cash-ledger or ledger-balance field exists in the snapshot.
Drawdown vs peak: NOT RECONSTRUCTABLE / NOT ASSERTED — `drawdownPct` exists but no peak NAV/equity field. Day loss: NOT RECONSTRUCTABLE / NOT ASSERTED — no day-loss field; only `tradesToday` 0 and `killSwitch` false are explicit.

## Limits and boundaries
Code-enforced limits only: one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV (plus 5,000 IDR min notional). No looser limit is implied.
Boundaries: live trading OFF, real capital OFF, external publishing OFF.

Next actions: keep the 1:1 fill pairing and zero-residual identity as the baseline; request explicit opening cash, cash ledger, peak NAV and day-loss P&L fields if a true settlement bridge is required; correct the fill `currency` label to IDR; re-run this patrol on the next snapshot and diff `generatedAt`.
Failures: none in the reconciliation itself; the three missing-field bridges are reported unbuildable above. Change since last tick: NOT ASSERTED — the snapshot has no diff field.
