# Standing Reconciliation — 2026-11-06 17:05

Source: `/home/stocks/state/business-snapshot.json` (generatedAt `1793955894728`).

## NAV identity check: cash + net exposure = NAV

| Component | IDR |
|---|---|
| Cash | 523,032.5625054954 |
| Net exposure (signed) | 412,018.6881300496 |
| **Cash + net exposure** | **935,051.2506355450** |
| Reported NAV | 935,051.250635545 |
| **Difference** | **0.0000000000 (PASS)** |

## Per-position net contribution (buy = +, sell = −)

| Symbol | Side | Market | valueIdr | Signed contribution |
|---|---|---|---|---|
| XLE | buy | etfs | 139,127.60734170413 | +139,127.60734170413 |
| XOM | buy | equities | 136,835.96364211122 | +136,835.96364211122 |
| NVDA | buy | equities | 140,302.10915356590 | +140,302.10915356590 |
| GLD | sell | etfs | 144,549.10116089752 | −144,549.10116089752 |
| IWM | buy | etfs | 140,302.10915356590 | +140,302.10915356590 |
| **Net exposure** | | | | **412,018.68813004963** |

## Cross-checks

- Gross exposure (sum of |valueIdr|): 701,116.8904518447 vs reported 701,116.8904518448 — diff ≈ 1e-10 (floating point, negligible).
- Leverage = gross / NAV = 0.7498165367676933 — matches reported.
- Open positions: 5 (matches positions array).
- Realized PnL: −6,731.662233414183; fees paid: 2,713.3339217214993; drawdown: 6.4948749364455%.

## Verdict

**CONSISTENT — PASS.** cash + net exposure reconciles to NAV within floating-point precision (difference 0). No discrepancy requiring investigation.
