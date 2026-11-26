# Standing Settlement Patrol — 2026-11-27 03:40

## Verdict
**CLEAR** — Snapshot reconciles internally; no refusals, kill switch off, no material change vs baseline.

## Snapshot Facts
- `generatedAt`: 1795719129978 (2026-11-27)
- NAV: 933,129.8688008938 IDR | Cash: 933,411.2827094197 IDR
- Net: -281.41390852595214 | Gross: 284,509.0441257006 | Gross%NAV: 30.489758568258585% | Leverage: 0.30489758568258585x
- Drawdown: 6.687013119910623%
- Realized PnL: -63,738.22499143033 | Fees paid: 6,919.480564493683
- Orders: 28 | Fills: 28 | Positions: 2 | tradesToday: 0
- killSwitch: false | Refusals: 0 (count 0, array empty)

## NAV Identity Check
`cash + signed position value = NAV`
- AAPL buy: +142,113.81510858733
- GLD sell: -142,395.22901711328
- Signed total: -281.41390852595
- 933,411.2827094197 + (-281.41390852595) = **933,129.86880089375** ≈ NAV 933,129.8688008938 (**PASS**)

## Capital Bridge
`1,000,000 + realizedPnl - feesPaid + unrealized = NAV`
- Unrealized (from positions): AAPL 1,266.4356006336873 + GLD 2,521.138756183727 = **3,787.5743568174143**
- 1,000,000 + (-63,738.22499143033) + (-6,919.480564493683) + 3,787.5743568174143 = **933,129.8688008934** ≈ NAV (**PASS**)

## Integrity / Missing Fields
- Settlement/cash integrity issues: **none observed** in available fields.
- Refusals: **none**.
- Missing/not asserted: `opening-cash` **NOT ASSERTED**; `cash-ledger` **NOT RECONSTRUCTABLE** from snapshot; `peak` **NOT ASSERTED**; `day-loss`/daily loss fields **NOT ASSERTED** (only `drawdownPct` present). Snapshot contains no explicit settlement ledger.

## Baseline Comparison (gen 1795718529951)
| Field | Baseline | Current | Delta |
|---|---:|---:|---:|
| generatedAt | 1,795,718,529,951 | 1,795,719,129,978 | +600,027 ms |
| NAV | 933,129.8688 | 933,129.8688008938 | 0 |
| Cash | 933,411.2827 | 933,411.2827094197 | 0 |
| Net | -281.4139 | -281.41390852595214 | 0 |
| Gross | 284,509.0441 (30.49%) | 284,509.0441257006 (30.4898%) | 0 |
| Leverage | 0.3049x | 0.30489758568258585x | 0 |
| Drawdown | 6.687% | 6.687013119910623% | 0 |
| Realized | -63,738.225 | -63,738.22499143033 | 0 |
| Fees | 6,919.4806 | 6,919.480564493683 | 0 |
| tradesToday | 0 | 0 | 0 |
| killSwitch | false | false | no change |
| Orders/Fills | 28/28 | 28/28 | 0 |
| Positions | 2 | 2 | 0 |
| Refusals | 0 | 0 | 0 |

**Material change:** none; snapshot refresh only.