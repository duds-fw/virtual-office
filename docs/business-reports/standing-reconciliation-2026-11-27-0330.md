# Standing Settlement/Reconciliation Patrol — 2026-11-27 03:30

**Verdict: CLEAR** — No settlement/cash-integrity breach detected in snapshot; financial state unchanged from prior baseline except `generatedAt`.

## Snapshot (fact-based)
- `generatedAt`: 1795718529951 (2026-11-27)
- NAV: 933,129.8688008938 IDR | Cash: 933,411.2827094197 IDR | Net: -281.41390852595214 IDR | Gross: 284,509.0441257006 IDR (30.490% NAV) | Leverage: 0.30489758568258585x
- Drawdown: 6.687013119910623% | Realized PnL: -63,738.22499143033 IDR | Fees paid: 6,919.480564493683 IDR
- Orders/Fills: 28/28 | Positions: 2 | `tradesToday`: 0 | `risk.killSwitch`: false | `refusalCount`: 0 (`refusals`: [])

## Reconciliation checks
- **NAV identity (cash + signed position value = NAV):** Positions: AAPL buy value 142,113.81510858733, unrealized +1,266.4356006336873; GLD sell value 142,395.22901711328, unrealized +2,521.138756183727. Signed position value = 142,113.81510858733 - 142,395.22901711328 = -281.41390852595. Cash + signed = 933,411.2827094197 + (-281.41390852595) = **933,129.86880089375 ≈ NAV 933,129.8688008938** (rounding only). **PASS**.
- **Capital bridge:** 1,000,000 + realizedPnl - feesPaid + unrealized = NAV. Unrealized from positions = 1,266.4356006336873 + 2,521.138756183727 = 3,787.5743568174143. Bridge = 1,000,000 - 63,738.22499143033 - 6,919.480564493683 + 3,787.5743568174143 = **933,129.8688008934 ≈ NAV**. **PASS**.

## Integrity / missing fields
- No refusals (`refusalCount` 0). No kill switch. Orders/fills counts match (28/28).
- **NOT RECONSTRUCTABLE / NOT ASSERTED:** `opening-cash`, `cash-ledger`, `peak`, `day-loss` fields are not present in `business-snapshot.json`; daily loss/opening-cash ledger reconciliation cannot be independently reconstructed from this snapshot alone.

## Baseline comparison (gen 1795717929973)
| Field | Baseline | Current | Change |
|---|---:|---:|---|
| generatedAt | 1795717929973 | 1795718529951 | +599,978 ms |
| NAV | 933,129.8688 | 933,129.8688008938 | none (repr.) |
| Cash | 933,411.2827 | 933,411.2827094197 | none |
| Net | -281.4139 | -281.41390852595214 | none |
| Gross | 284,509.0441 (30.49%) | 284,509.0441257006 (30.49%) | none |
| Leverage | 0.3049x | 0.30489758568258585x | none |
| Drawdown | 6.687% | 6.687013119910623% | none |
| Realized PnL | -63,738.225 | -63,738.22499143033 | none |
| Fees paid | 6,919.4806 | 6,919.480564493683 | none |
| tradesToday | 0 | 0 | none |
| killSwitch | false | false | none |
| Orders/Fills | 28/28 | 28/28 | none |
| Positions | 2 | 2 | none |
| Refusals | 0 | 0 | none |

**Material change:** none in financial/risk state; only snapshot generation timestamp advanced.