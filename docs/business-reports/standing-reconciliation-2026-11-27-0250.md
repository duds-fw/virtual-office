# Standing Reconciliation — 2026-11-27 02:50

## Verdict
**CLEAR** — Snapshot reconciles: NAV identity and capital bridge match exactly; no refusals, killSwitch false, no settlement/cash integrity anomalies observed in available fields.

## Snapshot Facts (source: `/home/stocks/state/business-snapshot.json`)
| Field | Value |
|---|---:|
| generatedAt | 1795716129985 (2026-11-27) |
| NAV | 933,129.8688008938 IDR |
| Cash | 933,411.2827094197 IDR |
| Net | -281.41390852595214 IDR |
| Gross | 284,509.0441257006 IDR (30.490% NAV) |
| Leverage | 0.30489758568258585x |
| Drawdown | 6.687013119910623% |
| Realized PnL | -63,738.22499143033 IDR |
| Fees Paid | 6,919.480564493683 IDR |
| Orders / Fills | 28 / 28 |
| Positions | 2 (openPositions=2) |
| Trades Today | 0 |
| Kill Switch | false |
| Refusal Count | 0 (refusals=[]) |

## Reconciliation Checks
- **NAV identity**: `cash + signed position value = NAV`  
  `933,411.2827094197 + (142,113.81510858733 AAPL long - 142,395.22901711328 GLD short) = 933,129.86880089374` ✓ matches NAV.
- **Capital bridge**: `1,000,000 + realizedPnl - feesPaid + unrealized = NAV`  
  Unrealized (computed from positions): `1,266.4356006336873 + 2,521.138756183727 = 3,787.5743568174143`.  
  `1,000,000 - 63,738.22499143033 - 6,919.480564493683 + 3,787.5743568174143 = 933,129.8688008934` ✓ matches NAV.

## Integrity / Missing Fields
- **Settlement/cash integrity issues:** None observed in available snapshot fields; identities reconcile exactly.
- **Refusals:** None (`refusalCount=0`, `refusals=[]`).
- **Missing/not asserted:** `opening-cash`/`openingCash` **NOT RECONSTRUCTABLE** (field absent); `cash-ledger`/`cashLedger` **NOT RECONSTRUCTABLE** (field absent); `peak` **NOT ASSERTED** (field absent); `day-loss`/`dailyLoss` **NOT ASSERTED** (field absent). Only `risk.tradesToday` and drawdown% present.

## Baseline Comparison (prior gen 1795715529980)
| Metric | Baseline | Current | Delta |
|---|---:|---:|---|
| generatedAt | 1,795,715,529,980 | 1,795,716,129,985 | +600,005 ms |
| NAV | 933,129.8688 | 933,129.8688008938 | 0 |
| Cash | 933,411.2827 | 933,411.2827094197 | 0 |
| Net/Gross | -281.4139 / 284,509.0441 | -281.4139085 / 284,509.0441257006 | 0 |
| Lev/DD% | 0.3049x / 6.687% | 0.3048976x / 6.6870131% | 0 |
| Realized/Fees | -63,738.225 / 6,919.4806 | -63,738.2249914 / 6,919.4805645 | 0 |
| Orders/Fills/Pos/TradesToday | 28/28/2/0 | 28/28/2/0 | 0 |
| KillSwitch/Refusals | false / 0 | false / 0 | 0 |

**Material change:** None in financial/state metrics; only snapshot timestamp advanced.