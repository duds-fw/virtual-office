# Standing Settlement Patrol — 2026-11-27 02:20

## Verdict
**CLEAR** — Snapshot identities reconcile (NAV, gross/net, capital bridge), `killSwitch=false`, `refusalCount=0`, no settlement/cash integrity anomalies observed.

## Snapshot (fact-based)
- **generatedAt**: `1795714329996` (2026-11-27)
- **NAV**: `933,129.8688008938 IDR`
- **Cash**: `933,411.2827094197 IDR`
- **Net**: `-281.41390852595214 IDR`
- **Gross**: `284,509.0441257006 IDR` (**30.489758% NAV**)
- **Leverage**: `0.30489758568258585x`
- **Drawdown**: `6.687013119910623%`
- **realizedPnl**: `-63,738.22499143033 IDR`
- **feesPaid**: `6,919.480564493683 IDR`
- **Orders/Fills**: `28 / 28`
- **Positions**: `2` (AAPL buy 0.021790939852979, value 142,113.81510858733, uPnL +1,266.4356006336873; GLD sell 0.023709775007278763, value 142,395.22901711328, uPnL +2,521.138756183727)
- **tradesToday**: `0`
- **killSwitch**: `false`
- **Refusal count**: `0` (`refusals=[]`)

## Reconciliation Checks
- **NAV identity** (`cash + signed position value = nav`): `933,411.2827094197 + 142,113.81510858733 - 142,395.22901711328 = 933,129.86880089375` ≈ NAV `933,129.8688008938` (**PASS**, float epsilon).
- **Gross/Net check**: Gross `|142,113.81510858733| + |142,395.22901711328| = 284,509.0441257006` (**PASS**). Net `142,113.81510858733 - 142,395.22901711328 = -281.41390852595` (**PASS**).
- **Capital bridge** (`1,000,000 + realizedPnl - feesPaid + unrealized = NAV`): unrealized = `1,266.4356006336873 + 2,521.138756183727 = 3,787.5743568174143`. Bridge `1,000,000 - 63,738.22499143033 - 6,919.480564493683 + 3,787.5743568174143 = 933,129.8688008934` ≈ NAV (**PASS**).

## Missing / Not Reconstructable
- **opening-cash**: NOT ASSERTED (field absent from snapshot).
- **cash-ledger**: NOT RECONSTRUCTABLE (no ledger entries in snapshot).
- **peak NAV / peak equity**: NOT ASSERTED (field absent; only drawdownPct present).
- **day-loss / daily PnL basis**: NOT ASSERTED (field absent; `tradesToday=0` only).

## Baseline Comparison (prior gen `1795713729967`)
| Metric | Baseline | Current | Delta |
|---|---:|---:|---:|
| generatedAt | 1795713729967 | 1795714329996 | +600,029 ms (~10 min) |
| NAV | 933,129.8688 | 933,129.8688008938 | ~0 |
| Cash | 933,411.2827 | 933,411.2827094197 | ~0 |
| Net | -281.4139 | -281.41390852595214 | ~0 |
| Gross (%NAV) | 284,509.0441 (30.49%) | 284,509.0441257006 (30.49%) | ~0 |
| Leverage | 0.3049x | 0.30489758568258585x | ~0 |
| Drawdown | 6.687% | 6.687013119910623% | ~0 |
| Realized PnL | -63,738.225 | -63,738.22499143033 | ~0 |
| Fees Paid | 6,919.4806 | 6,919.480564493683 | ~0 |
| tradesToday | 0 | 0 | 0 |
| killSwitch | false | false | unchanged |
| Orders/Fills | 28/28 | 28/28 | 0 |
| Positions | 2 | 2 | 0 |
| Refusals | 0 | 0 | 0 |

**Material change:** None. Snapshot advanced by ~10 min with identical account/position/risk state.
