# Standing Reconciliation — 2026-11-27 03:10

**Verdict: WATCH** — Snapshot metrics unchanged from prior baseline; reconciliation identity holds, but opening-cash/cash-ledger/peak/day-loss fields are not present in snapshot (not reconstructable from this artifact alone).

## Snapshot (fact-based)
- **generatedAt:** 1795717329988 (2026-11-27)
- **NAV:** 933,129.8688008938 IDR
- **Cash:** 933,411.2827094197 IDR
- **Net:** -281.41390852595214 IDR
- **Gross:** 284,509.0441257006 IDR (30.489758568258585% NAV)
- **Leverage:** 0.30489758568258585x
- **Drawdown:** 6.687013119910623%
- **Realized PnL:** -63,738.22499143033 IDR
- **Fees paid:** 6,919.480564493683 IDR
- **Orders/Fills:** 28 / 28
- **Positions:** 2 (openPositions=2)
- **Trades today:** 0
- **Kill switch:** false
- **Refusals:** 0 observed in snapshot (no refusal records/fields present)

## Positions
| Symbol | Market | Side | Units | Price (IDR) | Value (IDR) | Unrealized PnL (IDR) |
|---|---|---:|---:|---:|---:|---:|
| AAPL | equities | buy | 0.02179093985297899 | 6,521,692.78 | 142,113.81510858733 | 1,266.4356006336873 |
| GLD | etfs | sell | 0.023709775007278763 | 6,005,760.45 | 142,395.22901711328 | 2,521.138756183727 |

## NAV Identity Check
Formula: `cash + signed_position_value = NAV` (buy +, sell -).
- Signed position value = +142,113.81510858733 - 142,395.22901711328 = **-281.41390852595197**
- Cash + signed = 933,411.2827094197 + (-281.41390852595197) = **933,129.8688008937**
- Snapshot NAV = **933,129.8688008938**
- **Result: PASS** (rounding delta 1e-10).

## Capital Bridge
Formula: `1,000,000 + realizedPnl - feesPaid + unrealized = NAV`.
- Unrealized = 1,266.4356006336873 + 2,521.138756183727 = **3,787.5743568174143**
- Bridge = 1,000,000 + (-63,738.22499143033) - 6,919.480564493683 + 3,787.5743568174143 = **933,129.8688008934**
- Snapshot NAV = **933,129.8688008938**
- **Result: PASS** (rounding delta 4e-10).

## Integrity / Missing Fields
- **Settlement/cash integrity issues:** None detected from available fields; NAV identity and capital bridge reconcile.
- **Refusals:** NOT ASSERTED beyond absence of refusal fields/records in snapshot.
- **opening-cash:** NOT RECONSTRUCTABLE (field absent).
- **cash-ledger:** NOT RECONSTRUCTABLE (field absent).
- **peak NAV:** NOT RECONSTRUCTABLE (field absent; drawdown% present but peak not stated).
- **day-loss:** NOT RECONSTRUCTABLE (field absent; `risk.limits.maxDailyLossPct` present, no realized day-loss value).

## Baseline Comparison (gen 1795716729960)
| Metric | Baseline | Current | Delta |
|---|---:|---:|---:|
| generatedAt | 1,795,716,729,960 | 1,795,717,329,988 | +600,028 ms |
| NAV | 933,129.8688 | 933,129.8688008938 | 0 (rounding display) |
| Cash | 933,411.2827 | 933,411.2827094197 | 0 |
| Net | -281.4139 | -281.41390852595214 | 0 |
| Gross | 284,509.0441 | 284,509.0441257006 | 0 |
| Gross%NAV | 30.49% | 30.489758568258585% | 0 |
| Leverage | 0.3049x | 0.30489758568258585x | 0 |
| Drawdown | 6.687% | 6.687013119910623% | 0 |
| Realized PnL | -63,738.225 | -63,738.22499143033 | 0 |
| Fees paid | 6,919.4806 | 6,919.480564493683 | 0 |
| Orders/Fills | 28/28 | 28/28 | 0 |
| Positions | 2 | 2 | 0 |
| Trades today | 0 | 0 | 0 |
| Kill switch | false | false | 0 |
| Refusals | 0 | 0 observed | 0 |

**Material change:** None in financial/risk/position metrics; only snapshot timestamp refreshed.