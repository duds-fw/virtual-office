# Standing Risk Patrol — 2026-11-25

Source: `state/business-snapshot.json` (date 2026-11-23) only. No order placed, nothing promoted, no trade named.

## Book
- NAV 929,954.26 IDR; cash 928,351.29; gross = 271,052.81 IDR.
- Exact counts: 25 orders (all `filled`), 25 fills, 2 open positions.
- Open-position unrealised P&L: -4,519.48 IDR (AAPL) + 5,121.31 IDR (GLD) = +601.83 IDR net.

## Exposure by instrument family (open positions)
- equities: AAPL 136,327.90 IDR — 14.66% of NAV.
- etfs: GLD 134,724.92 IDR — 14.49% of NAV.
- fx: 0 IDR.
- crypto: 0 IDR.
- futures: 0 IDR.
- xmr: 0 IDR.

## Eight hard limits — current utilisation
1. One instrument ≤20% NAV: max position 14.66% NAV (AAPL) = **73.3% util**. GLD at 14.49% = 72.5% util. Both below 20% cap → **CLEAR**.
2. Whole book ≤100% NAV: gross 29.15% = **29.2% util** → **CLEAR**.
3. Leverage ≤2x: 0.29x = **14.5% util** → **CLEAR**.
4. Drawdown ≤25%: 7.00% = **28.0% util** → **CLEAR**.
5. Daily loss ≤5%: no current daily-P&L field in snapshot; tradesToday = 0 (util n/a) → **CLEAR**.
6. ≤6 open positions: 2 = **33.3% util** → **CLEAR**.
7. ≤20 trades/day: 0 = **0% util** → **CLEAR**.
8. One order ≤20% NAV: no resting orders (all filled); largest historical order 152,374.02 IDR = 16.32% NAV (historical/filled, not live exposure) → **CLEAR**.

## Verdict
**CLEAR** — no limit breached or near breach. No binding limits. The closest-to-cap observation is the single-equity concentration at ~14.7% NAV (73.3% of the 20% position limit), but this is within normal operational ranges.

Kill switch: false.