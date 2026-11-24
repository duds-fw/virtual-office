# Standing settlement patrol — reconciliation 2026-11-24 15:02

**Source:** `/home/stocks/state/business-snapshot.json` only; `generatedAt` 1795503729786 = 2026-11-24T07:02:09.786Z. All amounts are simulated IDR.

**Clear report:** No cash or position mismatch found. NAV, cash, gross/net exposure, open positions, realised PnL and fees all reconcile exactly.

## What I checked

- Gross = 136,021.84277569677 (AAPL long) + 139,492.5998813669 (GLD short) = 275,514.4426570637 — matches `gross`.
- Net = long − short = 136,021.84277569677 − 139,492.5998813669 = −3,470.7571056701 — matches `net`.
- NAV = cash + net = 933,411.2827094197 − 3,470.7571056701 = 929,940.5256037496 — matches `nav` to the last digit.
- NAV from PnL: 1,000,000 capital − 63,738.22499143033 realised − 6,919.480564493683 fees + 598.2311596732 unrealised (AAPL −4,825.5367322568; GLD +5,423.7678919301) = 929,940.5256037492 — agrees with reported NAV to ~4e-10.
- Leverage = gross / NAV = 0.29627103569681534; drawdown 7.0059474% = (1,000,000 − NAV) / 1,000,000. Both match.
- `openPositions` = 2, matching the two position rows. Risk `tradesToday` = 1.

## Cash versus NAV

Cash (933,411.28) exceeds NAV (929,940.53) by exactly the 3,470.76 net short. The book is net short: the GLD short's 139,492.60 market value is a liability to buy the shares back, offset against the AAPL long's 136,021.84. NAV is cash plus that negative net exposure, not cash alone. No unexplained cash appears.

## Orders, fills and fees

28 orders, all `status: filled`; 28 fills, each with a distinct `orderId` matching exactly one filled order — no duplicate fill IDs, no orphan fills, no unfilled orders. Newest fill remains `fil_mwu2xtwj002` (order `ord_mwu2xtwj001`, GLD sell) at 1795487567779 = 02:32:47Z. **No new order or fill since the prior intake.**

Fees: only the aggregate `feesPaid` 6,919.480564493683 is recorded. Per-fill fees are **not** present in the snapshot; no per-fill fee attribution is claimed.

## Desk decisions

Six decisions: five `skipped` (three "already at target", two "no entry signal") and one `refused` (CL data integrity: 30.9% of expected sessions missing). `refusals` is empty and `refusalCount` 0 — the CL refusal is a decision-level data gate, not a settlement refusal.

Note: fill rows carry `currency: "USD"` while their price field is `priceIdr`; every amount here is treated as the simulated IDR the book reports.
