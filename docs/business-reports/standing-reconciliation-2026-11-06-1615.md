# Standing Reconciliation — 2026-11-06 16:15

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1793952894712, date 2026-11-06)

## Identity check: cash + net exposure = NAV

| Line | Value (IDR) |
|---|---|
| Cash | 523,032.5625054954 |
| Net exposure (signed position values) | 412,018.6881300496 |
| Cash + net exposure | 935,051.2506355450 |
| NAV (account) | 935,051.2506355450 |
| Difference | 0.00 |

**Result: NO MISMATCH** (match within floating-point precision, ~0 IDR).

## Per-position signed contribution (long +, short −)

| Symbol | Side | valueIdr (IDR) | Signed contribution (IDR) |
|---|---|---|---|
| XLE | buy | 139,127.60734170413 | +139,127.60734170413 |
| XOM | buy | 136,835.96364211122 | +136,835.96364211122 |
| NVDA | buy | 140,302.10915356590 | +140,302.10915356590 |
| GLD | sell | 144,549.10116089752 | −144,549.10116089752 |
| IWM | buy | 140,302.10915356590 | +140,302.10915356590 |
| **Sum (net exposure)** | | | **412,018.68813004963** |

## Cross-checks
- Sum of long values: 556,567.7892909472
- Sum of short (absolute) values: 144,549.1011608975
- Gross exposure (long + short): 701,116.8904518448 (matches account.gross)
- Leverage = gross / NAV = 0.7498165367676933 (matches account.leverage)
- Open positions: 5 (matches account.openPositions)

Verdict: reconciliation clean, no mismatch.
