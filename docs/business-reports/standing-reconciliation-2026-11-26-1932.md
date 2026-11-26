# Standing settlement patrol — 2026-11-26 19:32 (office clock)

**Verdict: CLEAN — no cash or position mismatch found between scheduled intakes.**

- Basis: `state/business-snapshot.json` only; `generatedAt` 1795692729950 = 2026-11-26 19:32:09.950 office clock (UTC+8). Every figure below comes from that file; no other state was read.

- **NAV bridge:** cash 933,411.282709 + signed positions (−281.413909) = NAV 933,129.868801 IDR; residual 0.000000. Signed values: AAPL buy +142,113.815109, GLD sell −142,395.229017; gross 284,509.044126 matches the reported gross.

- **Cash vs ledger:** capital 1,000,000 + realized (−63,738.224991) − fees (6,919.480564) + (short proceeds − long cost basis 4,068.988265) = 933,411.282709 = reported cash; residual ~3e-10 (floating-point rounding). No unexplained cash movement.

- **Positions priced:** 2 open (AAPL equities, GLD etfs); both carry non-zero `priceIdr` and `valueIdr` = units × price, with unrealised +1,266.435601 / +2,521.138756. No unpriced or missing position.

- **Orders ↔ fills:** 28 orders, all `status: filled`; 28 fills, each `orderId` matching a distinct order ID exactly once — no pending, partial, duplicate or orphan. Latest execution `at` 1795487567779 (2026-11-24 10:32:47 office clock); no new fills in this interval. `tradesToday: 0`.

- **PnL and fees:** realized −63,738.224991, unrealised +3,787.574357, fees paid 6,919.480564 → net −66,870.131199 = NAV − capital. Fees explain the whole gap between trading PnL (−59,950.650635) and the NAV change.

- **Drawdown vs peak:** 6.687013% of implied peak 1,000,000 (initial capital), 18.313 pp below the 25% cap. Leverage 0.3049x, gross 30.49% of NAV, largest single order 16.33% of NAV, position weights 15.23% / 15.26% — all inside the enforced limits (one instrument 20%, whole book 100%, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% of NAV).

- **Change since 19:22:** none visible in this snapshot — still 2 positions, 28 orders ↔ 28 fills, drawdown 6.687%, cash bridge at zero residual. The 19:22 figures are from the patrol brief; this snapshot is the only evidence available, so no independent side-by-side with the earlier report was possible.

- **Boundaries:** live trading OFF, real capital OFF, external publishing OFF — unchanged.

- **Not measurable from this file:** market-data feed timestamp/staleness (no feed field exists in the snapshot); quote freshness cannot be stated.

- **Next actions:** none for settlement; keep the next patrol at the following intake and recheck the cash bridge, order/fill pairing and drawdown if NAV or position count moves. Escalate immediately if any order appears with a status other than `filled` or if a fill has no matching order.
