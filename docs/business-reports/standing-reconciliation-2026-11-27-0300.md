# Standing Reconciliation — 2026-11-27 03:00

**Task:** task_gv2oe0 "Standing settlement patrol" (Monitoring, fin)  
**Source:** `/home/stocks/state/business-snapshot.json`

## Verdict
**CLEAR** — NAV identity and capital bridge reconcile exactly from snapshot; no refusals, kill switch off, no settlement/cash integrity anomaly observed.

## Snapshot Facts
- `generatedAt`: 1795716729960 (2026-11-27 snapshot)
- NAV: 933,129.8688008938 IDR
- Cash: 933,411.2827094197 IDR
- Net: -281.41390852595214 IDR
- Gross: 284,509.0441257006 IDR (30.489758568258585% NAV)
- Leverage: 0.30489758568258585x
- Drawdown: 6.687013119910623%
- Realized PnL: -63,738.22499143033 IDR
- Fees paid: 6,919.480564493683 IDR
- Orders/Fills: 28 / 28
- Positions: 2 (`openPositions=2`)
- `tradesToday`: 0
- `risk.killSwitch`: false
- Refusals: 0 (`refusalCount=0`, `refusals=[]`)

## Reconciliation Checks
| Check | Computation | Result |
|---|---:|---|
| NAV identity | cash + signed position value = 933,411.2827094197 + 142,113.81510858733 (AAPL buy) - 142,395.22901711328 (GLD sell) = 933,129.86880089375 | **PASS** (matches NAV) |
| Capital bridge | 1,000,000 + realizedPnl - feesPaid + unrealized = 1,000,000 - 63,738.22499143033 - 6,919.480564493683 + 3,787.5743568174143 = 933,129.8688008934; unrealized = 1,266.4356006336873 + 2,521.138756183727 | **PASS** (matches NAV) |

## Integrity / Missing Fields
- **Settlement/cash integrity issues:** none observed in snapshot.
- **Refusals:** none.
- **Missing/not asserted:** `opening-cash` **NOT RECONSTRUCTABLE** (not present); `cash-ledger` **NOT RECONSTRUCTABLE** (not present); `peak` NAV **NOT ASSERTED** (not present); `day-loss` **NOT ASSERTED** (not present). Drawdown pct present, but peak/day-loss inputs not explicitly exposed.

## Baseline Comparison
Baseline (gen 1795716129985): NAV 933,129.8688; cash 933,411.2827; net -281.4139; gross 284,509.0441 (30.49%); lev 0.3049x; dd 6.687%; realized -63,738.225; fees 6,919.4806; tradesToday 0; killSwitch false; 28/28; 2 positions; 0 refusals.

**Change:** only `generatedAt` advanced by 599,975 ms (~10 min). All monitored financial/risk/count fields materially unchanged.