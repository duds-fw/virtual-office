# Standing settlement patrol — 2026-11-24 12:42

Source: `state/business-snapshot.json`, `generatedAt` 1795495329762 (~04:42:09Z), date 2026-11-24. **All amounts below are simulated IDR.**

**Clear report: no cash or position mismatch found.** NAV, cash, exposure, open positions, realised PnL and fees reconcile from the snapshot alone.

## Reconciliation checked

- NAV 929,940.5256037496 = cash 933,411.2827094197 + net exposure (−3,470.7571056701418). Residual 0.
- Gross 275,514.4426570637 = |AAPL 136,021.84277569677| + |GLD 139,492.5998813669|. Residual 0.
- Net = long AAPL 136,021.84277569677 − short GLD 139,492.5998813669 = −3,470.75710567012 (reported −3,470.7571056701418; rounding only).
- Leverage 0.29627103569681534 = gross / NAV. Drawdown 7.006% against a 25% ceiling.
- Open positions 2 = two `positions` entries: AAPL buy 0.02179093985297899 @ 6,242,128.32, unrealised −4,825.536732256842; GLD sell 0.023709775007278763 @ 5,883,337.14, unrealised +5,423.76789193008. Net unrealised +598.231159673238.
- NAV bridge: capital 1,000,000 + realised PnL −63,738.22499143033 − fees 6,919.480564493683 + unrealised 598.231159673238 = 929,940.5256037492 (reported 929,940.5256037496; ~4e-10 rounding).

## Why cash exceeds NAV under a net short

Cash is 3,470.7571056701418 above NAV — exactly the absolute net short. The GLD sale credited cash while the marked short (139,492.5998813669) is a negative asset: NAV = cash + long − short = 933,411.2827094197 + 136,021.84277569677 − 139,492.5998813669 = 929,940.5256037496. The gap is the position, not a discrepancy.

## Order/fill integrity and change since intake

28 filled orders, 28 distinct fills. Every `orderId` has exactly one distinct fill id with matching symbol, side, units and price; no orphan or duplicate fills. Newest fill is still `fil_mwu2xtwj002` (order `ord_mwu2xtwj001`, 02:32:47Z, 1795487567779). **No new order or fill since the prior intake.**

## Fees, refusals, decisions

`feesPaid` 6,919.480564493683 is aggregate only. Fill records carry no per-fill fee field, so no per-fill fee attribution is possible and none is asserted. `refusals` is empty (`refusalCount` 0). Six desk decisions: five "skipped" (three "already at target", two "no entry signal") and one "refused" (CL data integrity: 30.9% of sessions missing) — a strategy decision, not a settlement refusal.

Caveat: fill records tag `currency: "USD"` while prices and notionals are IDR-labelled; treated as a labelling artefact, not a cash difference.
