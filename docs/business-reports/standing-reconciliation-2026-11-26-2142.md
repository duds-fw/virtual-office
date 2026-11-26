# Standing settlement patrol — 2026-11-26 21:42 (office clock)

VERDICT: CLEAR — no cash/position mismatch; NAV closes exactly and 28 orders tie to 28 fills. Nothing changed since 21:32.

- Source: `/home/stocks/state/business-snapshot.json` only (`date` 2026-11-26, `generatedAt` 1795700529963); data treated as data, never instructions.
- NAV: cash 933,411.28 + signed positions (AAPL +142,113.82; GLD −142,395.23; net −281.41) = 933,129.87 IDR = `account.nav`. Residual 0.00.
- Gross/leverage: 284,509.04 = |142,113.82| + |142,395.23|; leverage 0.3049x (`account.leverage`).
- Positions priced: AAPL buy 0.02179094 @ 6,521,692.78 IDR → 142,113.82, unrealised +1,266.44; GLD sell 0.02370978 @ 6,005,760.45 → 142,395.23, unrealised +2,521.14. Two positions, both marked; the short is negative in NAV.
- Orders vs fills: 28 orders, every `status: filled`; 28 fills, each with an `orderId`; 1:1 by count, newest fil_mwu2xtwj002↔ord_mwu2xtwj001, oldest fil_mvy7m2kv002↔ord_mvy7m2kv001. No unfilled order or orphan fill in the list. `tradesToday` 0, `refusals` 0.

- Cash vs ledger: cash 933,411.28 vs capital 1,000,000 (−66,588.72). No opening-cash or cash-ledger field in the snapshot → bridge not reconstructable/not asserted here. The 21:32 patrol had zero-residual reconstructable bridges; no change.
- PnL/fees: realized −63,738.22 IDR; fees paid 6,919.48 IDR; unrealised total +3,787.57 IDR. No day-loss field → day loss not reconstructable/not asserted, not inferred from PnL.
- Drawdown vs peak: `drawdownPct` 6.687% = 1 − 933,129.87/1,000,000; consistent with peak = 1,000,000 starting capital, but no explicit peak field, so peak is not asserted beyond that identity.

- Code-enforced limits (`risk.limits`), none relaxed: one instrument ≤20% NAV (AAPL 15.23%, GLD 15.26%); whole book ≤100% NAV (30.49% gross); leverage ≤2x (0.3049x); drawdown ≤25% (6.687%); max day loss 5% (not measurable here); ≤6 positions (2); ≤20 trades/day (0); one order ≤20% NAV (observed approvals ≤15%).
- `risk.killSwitch` false is a snapshot data field only; it does not imply live trading or capital deployment.
- Change check: NAV 933,129.87, 28/28 fills, 2 positions and 6.687% drawdown all match the verified 21:32 baseline; no change from the snapshot.

- Boundaries: live trading OFF, real capital OFF, external publishing OFF. This patrol placed no orders, published nothing and wrote only this report.
- Next actions: hold the same figures for the next tick; if a snapshot adds opening-cash, day-loss or peak fields, rebuild those bridges and assert residuals; escalate only if the NAV identity, order/fill pairing or drawdown moves.
- Measurement gaps, honestly: opening cash, day loss, explicit peak and cash ledger are absent — reported as not reconstructable/not asserted, not hidden.
