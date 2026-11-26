# Standing Settlement Patrol — 2026-11-27 02:40

## Verdict
**CLEAR** — Snapshot reconciles; no refusals, kill switch off, no settlement/cash integrity flags observed.

## Snapshot Facts (from `/home/stocks/state/business-snapshot.json`)
- **generatedAt:** 1795715529980 (2026-11-27, snapshot date field: 2026-11-27)
- **NAV:** 933,129.8688008938 IDR
- **Cash:** 933,411.2827094197 IDR
- **Net:** -281.41390852595214 IDR
- **Gross:** 284,509.0441257006 IDR (30.49% NAV)
- **Leverage:** 0.30489758568258585x
- **Drawdown:** 6.687013119910623%
- **Realized PnL:** -63,738.22499143033 IDR
- **Fees paid:** 6,919.480564493683 IDR
- **Orders/Fills:** 28 / 28
- **Positions:** 2 (account.openPositions=2)
- **Trades today:** 0
- **Kill switch:** false
- **Refusals:** 0 (refusals=[])

## NAV Identity Check
`cash + signed position value = NAV`
- AAPL buy: +142,113.81510858733
- GLD sell: -142,395.22901711328
- Signed net: -281.41390852595
- 933,411.2827094197 + (-281.41390852595214) = **933,129.86880089375** ≈ NAV (**PASS**)

## Capital Bridge
`1,000,000 + realizedPnl - feesPaid + unrealized = NAV`
- Unrealized (from positions): 1,266.4356006336873 + 2,521.138756183727 = **3,787.5743568174143**
- 1,000,000 + (-63,738.22499143033) - 6,919.480564493683 + 3,787.5743568174143 = **933,129.8688008934** ≈ NAV (**PASS**)

## Integrity / Missing Fields
- **Settlement/cash integrity issues:** None observed in snapshot fields.
- **Refusals:** None (count 0).
- **opening-cash:** NOT RECONSTRUCTABLE (field not present in snapshot).
- **cash-ledger:** NOT RECONSTRUCTABLE (field not present in snapshot).
- **peak:** NOT RECONSTRUCTABLE (field not present in snapshot; drawdown% present but peak value not asserted).
- **day-loss:** NOT ASSERTED (field not present; tradesToday=0, but daily loss metric not explicit).

## Baseline Comparison
Prior baseline (gen 1795714929991): NAV 933,129.8688, cash 933,411.2827, net -281.4139, gross 284,509.0441 (30.49%), lev 0.3049x, dd 6.687%, realized -63,738.225, fees 6,919.4806, tradesToday 0, killSwitch false, 28/28 orders/fills, 2 positions, 0 refusals.

**Material change:** None. All monitored financial/risk/count fields unchanged; only `generatedAt` advanced by 599,989 ms (~10 min).