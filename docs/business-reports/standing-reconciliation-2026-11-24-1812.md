# Standing Reconciliation — 2026-11-24 18:12

**Scope.** Inter-intake settlement and cash-integrity patrol of the book, reconciled solely from `state/business-snapshot.json` (generatedAt `1795515129832`). All amounts below are **simulated IDR**. No FX conversion was applied.

**Clear report.** No cash or position mismatch found; the book reconciles exactly.

## Account reconciliation
- NAV 928,144.25; cash 933,411.28; gross 282,488.57; net -5,267.03; leverage 0.3044x; drawdown 7.19%.
- Realised P&L -63,738.22; fees 6,919.48.
- NAV bridge: capital 1,000,000 + realised -63,738.22 - fees 6,919.48 + unrealised -1,198.04 (AAPL -2,236.61 + GLD +1,038.57) = 928,144.25. The bridge closes to the cent.

## Cash versus NAV
Cash (933,411.28) exceeds NAV (928,144.25) by exactly 5,267.03 — the magnitude of the net short. Net exposure is long minus short = 138,610.77 - 143,877.80 = -5,267.03. Short-sale proceeds are held as cash while the short leg is booked as a negative position, so cash = NAV - net = NAV + 5,267.03. That is the expected cash shape of a net-short book, not a discrepancy.

## Open positions (2, matching account.openPositions)
- AAPL long 138,610.77 (14.93% of NAV), unrealised -2,236.61.
- GLD short 143,877.80 (15.50% of NAV), unrealised +1,038.57.
- Gross = 138,610.77 + 143,877.80 = 282,488.57 (checks); net = -5,267.03 (checks).

## Orders and fills
28 orders, all `type: market` and `status: filled`; 28 fills. Every filled order has exactly one distinct matching fill: fill IDs are unique and each `orderId` is referenced once, a clean one-to-one map with no orphan or duplicate fills. The newest fill remains `fil_mwu2xtwj002` at 02:32:47Z (`orderId ord_mwu2xtwj001`). **No new order or fill has occurred since the prior intake.**

Per-fill fees are **not recorded** — fill objects carry no fee field. Only the aggregate `feesPaid` of 6,919.48 exists, so no per-fill fee attribution is asserted here.

## Decisions (7)
6 skipped — "no entry signal" ×3 (XOM, IWM, XMRUSD) and "already at target" ×3 (GLD, GLD momentum +2%, AAPL); 1 refused — CL "data integrity: 30.9% of expected sessions missing". The top-level `refusals` array is empty (`refusalCount` 0), separate from this decisions-level refusal.

## Currency note
Fills carry `currency: "USD"` while every amount field is `*Idr` and `capital.currency` is `IDR` (the `account` object has no currency field). This is treated as a labelling artefact: all amounts are simulated IDR. It is not counted as a mismatch.
