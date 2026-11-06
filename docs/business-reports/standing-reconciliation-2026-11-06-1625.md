# Standing Reconciliation — 2026-11-06 16:25

## Source
`/home/stocks/state/business-snapshot.json` (generatedAt 1793953494728, date 2026-11-06)

## Identity check: cash + net exposure = NAV

| Component | Value (IDR) |
|---|---:|
| Cash | 523,032.5625054954 |
| Net exposure (sum of signed position values) | 412,018.6881300496 |
| **Cash + net** | **935,051.2506355450** |
| Reported NAV | 935,051.250635545 |
| **Difference (cash+net − NAV)** | **≈ 0.00 (rounding)** |

## Net exposure build-up (signed, by position)

| Symbol | Side | Value (IDR) | Signed contribution (IDR) |
|---|---|---:|---:|
| XLE | buy | 139,127.60734170413 | +139,127.60734170413 |
| XOM | buy | 136,835.96364211122 | +136,835.96364211122 |
| NVDA | buy | 140,302.1091535659 | +140,302.1091535659 |
| GLD | sell (short) | 144,549.10116089752 | −144,549.10116089752 |
| IWM | buy | 140,302.1091535659 | +140,302.1091535659 |
| **Total net** | | gross 701,116.8904518448 | **412,018.6881300496** |

- Gross exposure: 701,116.8904518448 IDR (5 open positions)
- Reported gross: 701,116.8904518448 — matches.
- Reported net: 412,018.6881300496 — matches.

## Result

**PASS.** Cash + net exposure reconciles to NAV within rounding (difference ≈ 0 IDR).

## Context (non-reconciliation)
- Capital: 1,000,000 IDR; realized PnL −6,731.662233414183; fees paid 2,713.3339217214993.
- Drawdown: 6.4948749364455%; leverage 0.7498165367676933; trades today 2.