# Standing settlement reconciliation — 2026-12-09 22:22

Source: `/home/stocks/state/business-snapshot.json` (date 2026-12-09, generatedAt 1796826138499).

**Verdict: CLEAR** — no cash or position mismatch.

- Orders/fills: 30 orders, all `status: "filled"`; 30 fills; 1:1 by `orderId`; 0 orphans.
- Positions: 2 (GLD sell 0.021799251923147474, AAPL buy 0.020978942247826416); `account.openPositions` = 2.
- Account identities: NAV 910,745.9186547033 = cash 912,303.230287328 + net -1,557.311632624711 (diff 0); gross 274,863.07895923365 = sum of position values (diff 0); leverage and drawdown reconcile to committedNotional and capital.
- GLD retained-window net is +0.0006643328569406 against a position of -0.021799251923147474 (gap = 0.022463584780088075, units of `ord_mw2yqwkb005`), implying a pre-window short basis — not a mismatch. AAPL nets to its position exactly.
- `risk.killSwitch` false; `risk.tradesToday` 1 / 20; `refusals` [].

No order, promotion, or capital movement performed.