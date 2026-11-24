# Standing Settlement Reconciliation — 2026-11-24 15:22

**Source:** `state/business-snapshot.json` only (generatedAt 2026-11-24T07:22:09Z). No other file or remembered figure was used. **All amounts below are simulated IDR.**

## Result

**CLEAR — no cash or position mismatch found. Every identity between cash, NAV, gross/net exposure, open positions, realised PnL and fees closes to floating-point precision.**

## What was checked

| Item | Snapshot value (IDR) |
|---|---|
| Capital | 1,000,000.00 |
| NAV | 929,940.5256037496 |
| Cash | 933,411.2827094197 |
| Gross exposure | 275,514.4426570637 |
| Net exposure | −3,470.7571056701418 |
| Leverage | 0.29627103569681534 |
| Realised PnL | −63,738.22499143033 |
| Fees paid | 6,919.480564493683 |
| Drawdown | 7.005947% |
| Open positions | 2 |

Positions: AAPL buy 0.02179093985297899 @ 6,242,128.32 = 136,021.8427757 (unrealised −4,825.54); GLD sell 0.023709775007278763 @ 5,883,337.14 = 139,492.5998814 (unrealised +5,423.77).

Identities tested:
- **Gross** = |AAPL| + |GLD| = 136,021.84 + 139,492.60 = 275,514.44 — matches.
- **Net** = +136,021.84 − 139,492.60 = −3,470.76 — matches (net short).
- **Cash ↔ NAV**: NAV = cash + net = 933,411.28 − 3,470.76 = 929,940.53 — matches exactly.
- **NAV bridge**: capital + realised PnL − fees + unrealised (+598.23) = 1,000,000 − 63,738.22 − 6,919.48 + 598.23 = 929,940.53 — matches.
- **Leverage** = gross / NAV = 0.29627 — matches. **Open positions** = 2 position records — matches. **Drawdown** = (1,000,000 − NAV)/1,000,000 = 7.006% — matches.

**Why cash exceeds NAV:** the book is net short. The GLD short notional (139,492.60) slightly exceeds the AAPL long (136,021.84), so short-sale proceeds sit in cash while the position is carried as a mark-to-market liability. NAV = cash + net exposure; with net = −3,470.76, NAV sits exactly 3,470.76 below cash. This is consistent, not a break.

## Orders, fills and fees

28 orders, all status `filled`; 28 fills. Each filled order maps to exactly one distinct fill by `orderId`, with matching symbol, side, units and price — a clean one-to-one set, no duplicates or orphans. No new order or fill since the prior intake: the newest fill is still `fil_mwu2xtwj002` (GLD sell, 02:32:47Z, order `ord_mwu2xtwj001`) against a 07:22:09Z snapshot.

**Per-fill fees are not recorded.** Fill records carry no fee field; the only fee figure is the aggregate `feesPaid` of 6,919.48 at account level. No per-fill fee attribution is made or inferred.

## Desk decisions

Six decisions: five `skipped` (three "already at target", two "no entry signal") and one `refused` (CL data integrity: 30.9% of expected sessions missing). `refusals` array is empty (count 0); the CL item is a desk decision, not a risk refusal.
