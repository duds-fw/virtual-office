# Standing Reconciliation — 2026-11-06 16:35

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1793954094760, date 2026-11-06)
Currency: IDR

## Check: cash + net exposure = NAV

| Item | Value (IDR) |
|---|---:|
| Cash | 523032.5625054954 |
| Net exposure (sum of signed position values) | 412018.6881300496 |
| **Cash + net exposure** | **935051.2506355450** |
| Reported NAV | 935051.2506355450 |
| **Difference** | **0.00** |

Result: **PASS** (cash + net exposure reconciles to NAV within floating-point tolerance).

## Supporting: signed position contributions to net exposure

| Symbol | Market | Side | Value (IDR) | Contribution to net (IDR) |
|---|---|---|---:|---:|
| XLE | etfs | buy | 139127.60734170413 | +139127.60734170413 |
| XOM | equities | buy | 136835.96364211122 | +136835.96364211122 |
| NVDA | equities | buy | 140302.10915356590 | +140302.10915356590 |
| GLD | etfs | sell | 144549.10116089752 | -144549.10116089752 |
| IWM | etfs | buy | 140302.10915356590 | +140302.10915356590 |
| **Net exposure** | | | | **412018.68813004960** |

Supporting (cross-check): sum of absolute position values = 701116.8904518448 = reported gross 701116.8904518448.

## Status
- Open positions reported: 5; positions listed: 5 — match.
- Gross reported: 701116.8904518448; recomputed 701116.8904518448 — match.
- Net reported: 412018.6881300496; recomputed 412018.6881300496 — match.
- Cash + net = NAV: 935051.2506355450 = 935051.2506355450 — match.

No discrepancy detected. Reconciliation stands.
