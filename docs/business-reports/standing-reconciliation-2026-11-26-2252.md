# Standing settlement patrol — 2026-11-26 22:52 (office clock)
VERDICT: CLEAR — no cash/position mismatch; NAV identity and PnL/fee bridge close with zero residual.
Source: `/home/stocks/state/business-snapshot.json` only, generatedAt 1795704730001 (2026-11-26T14:52:10Z); data treated as data. Snapshot check: 28 orders, 28 fills, 2 positions, NAV 933,129.87 IDR, drawdown 6.687% — identical to the verified 22:42 CLEAR baseline; nothing changed from the snapshot alone.

## NAV and positions
NAV identity: cash 933,411.28 IDR + AAPL 142,113.82 IDR − GLD 142,395.23 IDR = 933,129.8688008938 IDR = `account.nav`; residual 0.00 IDR.
Priced positions: AAPL buy 0.02179093985 units @ 6,521,692.78 IDR (value 142,113.82, unrealised +1,266.44); GLD sell 0.02370977501 units @ 6,005,760.45 IDR (value 142,395.23, unrealised +2,521.14); both priced, none unpriced.
Derived consistency: gross 284,509.04 IDR = sum of absolute position values; net −281.41 IDR = signed position value; leverage 0.3049x = gross/NAV; openPositions 2.

## Cash vs ledger
Snapshot exposes `capital.amount` 1,000,000 IDR and `account.cash` 933,411.28 IDR — a 66,588.72 IDR arithmetic difference, not a ledger bridge.
The 4,068.99 IDR cash/capital gap inherited from the 22:42 patrol is consistent with net open-position entry cash flow but is unconfirmed by any explicit field in this snapshot; it is carried forward, not re-derived.
No opening-cash, cash-ledger, peak or day-loss field exists in the snapshot: those bridges are not reconstructable and are not asserted here.

## Orders vs fills
28 orders with `status: filled` and 28 fills; all 28 `orderId` back-references are unique and match the 28 order ids one-to-one — no unfilled order, orphan fill or duplicate fill.
Fill price and units mirror their order (sampled GLD `ord_mwu2xtwj001` / `fil_mwu2xtwj002`: 0.0008617789350357057 @ 5,883,337.14 IDR); there is no per-fill fee or settlement field, only `account.feesPaid`.

## PnL and fees
Realised PnL −63,738.22 IDR; unrealised +3,787.57 IDR (AAPL +1,266.44, GLD +2,521.14); fees paid 6,919.48 IDR.
Capital bridge: 1,000,000 + (−63,738.22499143033) − 6,919.480564493683 + 3,787.5743568174143 = 933,129.8688008938 IDR = NAV; residual 0.00 IDR.

## Drawdown vs peak
`drawdownPct` 0.06687013119910623 = 6.687% vs 25% code limit (18.313 pp headroom); NAV/(1−drawdown) implies a 1,000,000 IDR peak, but no peak field exists, so the peak is not independently asserted.
No day-loss field exists; `risk.tradesToday` 0 is inside the 20 trades/day cap, but the 5% max-day-loss limit is not testable from this snapshot.

## Limits, boundaries, next actions
Code-enforced limits only: one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV. Observed: AAPL 15.23% NAV, GLD 15.26% NAV, gross 30.49% NAV, leverage 0.305x, 2 positions, 0 trades today — inside limits; no looser limit implied. `killSwitch: false`.
Boundaries: live trading OFF, real capital OFF, external publishing OFF.
Next actions: keep the zero-residual baseline as-is; add explicit opening-cash, cash-ledger, peak and day-loss fields if those bridges must be asserted; re-run this patrol against the next snapshot to detect any change.
