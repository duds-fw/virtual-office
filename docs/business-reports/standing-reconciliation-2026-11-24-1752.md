# Standing settlement patrol — 2026-11-24 17:52

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795513929816 (2026-11-24T09:52:09Z). Snapshot-only reconciliation; no other state consulted. All amounts below are **simulated IDR**.

**CLEAR — no cash or position mismatch found.** What was checked:

- **NAV bridge:** capital 1,000,000 + realised P&L −63,738.22 − fees 6,919.48 + unrealised (−2,236.61 AAPL, +1,038.57 GLD = −1,198.04) = NAV 928,144.25. Closes to full precision. Drawdown 7.19% is consistent with a 1,000,000 peak.
- **Cash vs NAV:** cash 933,411.28 exceeds NAV 928,144.25 by exactly 5,267.03, which equals −net exposure. The book is net short (GLD short 143,877.80 vs AAPL long 138,610.77): short-sale proceeds are credited to cash while the short leg is carried as a negative mark, so NAV = cash + net (−5,267.03). Cash above NAV is expected here, not a mismatch.
- **Exposure:** gross 282,488.57 = 138,610.77 + 143,877.80; net −5,267.03; leverage 0.3044x = gross / NAV. Position weights 14.93% AAPL and 15.50% GLD; `openPositions: 2` matches the two position records. Unrealised P&L signs agree with side and entry prices.
- **Order/fill matching:** 28 orders, all `type: market`, and 28 fills. Every filled order has exactly one fill with a distinct fill id and a distinct `orderId`; symbol, side, units, `priceIdr` and `at` agree with its order. No orphan, duplicate, partial or missing fill.
- **New activity since prior intake:** none. The newest fill is still `fil_mwu2xtwj002` at 02:32:47Z; there is no newer order or fill.
- **Fees:** fills carry no fee field. The 6,919.48 `feesPaid` is an aggregate only, so no per-fill fee attribution is possible; none is invented here.
- **Decisions:** seven — three skipped "no entry signal", three skipped "already at target", one refused CL "data integrity: 30.9% of expected sessions missing". Observation only: `refusals` is empty and `refusalCount` is 0 despite that refused decision; no cash or position effect.
- **Currency label:** fills say `currency: "USD"` while their amounts are `*Idr` and `capital.currency` is `IDR` (`account` has no currency field). Treated as simulated IDR throughout, no FX conversion applied; not a mismatch.

Not measurable from this snapshot: per-fill fees, and any cash movement between intakes — this is a point-in-time reconciliation only.
