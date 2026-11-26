# Standing Settlement Patrol — 2026-11-27 02:00

**Verdict: CLEAR** — Snapshot reconciles; no refusals, kill switch off, no settlement/cash integrity issue evident from available fields.

## Snapshot (fact)
- `generatedAt`: 1795713129964 (2026-11-27)
- NAV: 933,129.8688008938 IDR | Cash: 933,411.2827094197 | Net: -281.41390852595214 | Gross: 284,509.0441257006 (30.49% NAV) | Leverage: 0.30489758568258585x
- Drawdown: 6.687013119910623% | Realized PnL: -63,738.22499143033 | Fees paid: 6,919.480564493683
- Orders: 28 | Fills: 28 | Positions: 2 | tradesToday: 0 | killSwitch: false | refusalCount: 0

## NAV identity check (computed)
`cash + signed position value = nav`
- AAPL buy: +142,113.81510858733
- GLD sell: -142,395.22901711328
- 933,411.2827094197 + 142,113.81510858733 - 142,395.22901711328 = **933,129.86880089372** ≈ NAV (match).

## Capital bridge (computed)
`1,000,000 + realizedPnl - feesPaid + unrealized = NAV`
- Unrealized: AAPL 1,266.4356006336873 + GLD 2,521.138756183727 = **3,787.5743568174143**
- 1,000,000 + (-63,738.22499143033) - 6,919.480564493683 + 3,787.5743568174143 = **933,129.8688008934** ≈ NAV (match).

## Missing / not reconstructable
- `opening-cash`: **NOT ASSERTED** (not present in snapshot).
- `cash-ledger`: **NOT ASSERTED** (no ledger entries/rollup field present).
- `peak`: **NOT ASSERTED** (drawdown% present; peak NAV value not present).
- `day-loss`: **NOT ASSERTED** (no explicit day-loss field; tradesToday=0, risk limits include maxDailyLossPct but no realized day-loss metric).

## Baseline comparison (gen 1795712530099)
Prior: NAV 933,129.8688, cash 933,411.2827, net -281.4139, gross 284,509.0441 (30.49%), lev 0.3049x, dd 6.687%, realized -63,738.225, fees 6,919.4806, tradesToday 0, killSwitch false, 28 orders/28 fills, 2 positions.
**Change:** generatedAt advanced by 599,865 ms (~10 min); all compared balances/exposure/risk/count fields unchanged. **No material change.**
