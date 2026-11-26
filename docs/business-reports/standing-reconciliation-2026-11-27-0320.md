# Standing Reconciliation — 2026-11-27 03:20 (task_yw396s)

## Verdict
**CLEAR** — Snapshot balances reconcile exactly; no refusals, kill switch off, no settlement/cash integrity anomaly observed in available fields.

## Snapshot (fact-based)
- `generatedAt`: 1795717929973 (2026-11-27 snapshot; +599,985 ms vs baseline)
- NAV: 933,129.8688008938 IDR
- Cash: 933,411.2827094197 IDR
- Net: -281.41390852595214 IDR
- Gross: 284,509.0441257006 IDR (30.489758568258585% NAV)
- Leverage: 0.30489758568258585x
- Drawdown: 6.687013119910623%
- Realized PnL: -63,738.22499143033 IDR
- Fees paid: 6,919.480564493683 IDR
- Orders/Fills: 28 / 28
- Positions: 2 (openPositions=2)
- tradesToday: 0
- killSwitch: false
- Refusals: 0 (`refusals=[]`)

## Identity Checks

**NAV identity (cash + signed position value = NAV):**
- AAPL buy: +142,113.81510858733
- GLD sell: -142,395.22901711328
- Signed sum: -281.41390852595 (= net, matches)
- Cash + signed sum: 933,411.2827094197 + (-281.41390852595) = **933,129.86880089375** vs NAV 933,129.8688008938 — **MATCH** (float epsilon).

**Capital bridge (1,000,000 + realizedPnl - feesPaid + unrealized = NAV):**
- Unrealized from positions: 1,266.4356006336873 (AAPL) + 2,521.138756183727 (GLD) = **3,787.5743568174143**
- Bridge: 1,000,000 + (-63,738.22499143033) - 6,919.480564493683 + 3,787.5743568174143 = **933,129.8688008934** vs NAV 933,129.8688008938 — **MATCH**.

## Integrity / Missing Fields
- Settlement/cash integrity issues: **None observed** in available snapshot fields; identities reconcile.
- Refusals: **None** (count 0).
- Missing/not asserted: `opening-cash` **NOT RECONSTRUCTABLE** (field absent); `cash-ledger` **NOT RECONSTRUCTABLE** (field absent); `peak` **NOT ASSERTED** (field absent; drawdown% present but peak NAV not explicit); `day-loss` **NOT ASSERTED** (field absent; tradesToday=0, no daily loss field).

## Baseline Comparison (gen 1795717329988)
| Metric | Baseline | Current | Delta |
|---|---:|---:|---:|
| generatedAt | 1,795,717,329,988 | 1,795,717,929,973 | +599,985 ms |
| NAV | 933,129.8688 | 933,129.8688008938 | 0 (repr) |
| Cash | 933,411.2827 | 933,411.2827094197 | 0 (repr) |
| Net | -281.4139 | -281.41390852595214 | 0 (repr) |
| Gross | 284,509.0441 (30.49%) | 284,509.0441257006 (30.49%) | 0 (repr) |
| Leverage | 0.3049x | 0.30489758568258585x | 0 (repr) |
| Drawdown | 6.687% | 6.687013119910623% | 0 (repr) |
| Realized PnL | -63,738.225 | -63,738.22499143033 | 0 (repr) |
| Fees paid | 6,919.4806 | 6,919.480564493683 | 0 (repr) |
| Orders/Fills | 28/28 | 28/28 | 0 |
| Positions | 2 | 2 | 0 |
| tradesToday | 0 | 0 | 0 |
| killSwitch | false | false | 0 |
| Refusals | 0 | 0 | 0 |

**Material change:** None. All financial/operational metrics unchanged from baseline; only snapshot timestamp advanced.
