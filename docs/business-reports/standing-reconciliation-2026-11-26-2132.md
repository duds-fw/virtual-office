# Standing settlement patrol — 2026-11-26 21:32 (office clock)

CLEAR — no cash/position mismatch; all reconstructable bridges close at zero residual and nothing changed vs the verified baseline.

Source: `state/business-snapshot.json` (read-only, data only). Unattended tick — file tools only; no shell, tests or git. Boundaries: live trading OFF, real capital OFF, external publishing OFF.

**NAV = cash + signed position value.** cash 933,411.282709 + net −281.413909 = NAV 933,129.868801 IDR (reported 933,129.868801). Residual 0.000000.
Net = AAPL long +142,113.815109 − GLD short 142,395.229017 = −281.413909 IDR, matching `account.net` exactly.

**Cash vs ledger bridge.** cash 933,411.282709 − 281.413909 = 933,129.868801 IDR (residual 0.000000).
Capital → NAV: 1,000,000 + realized (−63,738.224991) − fees (6,919.480564) + unrealised (+3,787.574357) = 933,129.868801 IDR (residual <0.000001).
Separate opening-cash and day-loss fields: absent from snapshot — not reconstructable, not asserted (nothing hidden).

**Positions priced (2).** AAPL buy 0.021790939853 @ 6,521,692.78 = 142,113.815109 IDR (unrealised +1,266.435601).
GLD sell 0.023709775007 @ 6,005,760.45 = 142,395.229017 IDR (unrealised +2,521.138756).
Gross = 142,113.815109 + 142,395.229017 = 284,509.044126 IDR, matching `account.gross` exactly.

**Orders vs fills.** 28 orders, 28 fills — unchanged from baseline. All 28 `status: filled`, one fill per order; all `orderId`, symbol, side, units and price match. Residual 0.

**PnL and fees.** Realized −63,738.224991 IDR; fees 6,919.480564 IDR; unrealised +3,787.574357 IDR; net −66,870.131199 IDR = 1,000,000 − 933,129.868801 (residual <0.000001).

**Drawdown vs peak.** Peak 1,000,000 IDR (capital; also highest NAV in order risk records) → 933,129.868801 IDR = 6.687%, matching `account.drawdownPct` 0.06687013 (residual 0.000pp). Ceiling 25% — clear.

**Code-enforced limits only (no looser reading).** One instrument ≤20% NAV: AAPL 15.23%, GLD 15.26% — clear; whole book ≤100% NAV: 30.49% — clear.
Leverage ≤2x: 0.305x — clear; positions ≤6: 2 — clear; trades/day ≤20: `tradesToday` 0 — clear; one order ≤20% NAV: max observed 15.01% — clear.
Max day loss ≤5%: no day-loss field — not reconstructable, not asserted.

**Change check / next actions.** Baseline (28 orders, 28 fills, 2 positions, NAV 933,129.87 IDR, drawdown 6.687%) matches this snapshot exactly: nothing changed.
Next: keep the per-tick settlement check; alert on any non-zero bridge residual, count divergence, or drawdown approaching 25%. No corrective action required.
