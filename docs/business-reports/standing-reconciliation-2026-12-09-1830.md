# Standing Settlement & Cash-Integrity Patrol

**Date:** 2026-12-09 18:30 UTC
**Source:** `/home/stocks/state/business-snapshot.json`

## Account (snapshot)

| Field | Value (IDR) |
|---|---:|
| NAV | 910,745.92 |
| Cash | 912,303.23 |
| Gross exposure | 274,863.08 |
| Net (account) | -1,557.31 |
| Committed notional | 275,853.58 |
| Realised P&L | -80,532.42 |
| Fees paid | 9,712.17 |
| Drawdown | 8.93% |
| Open positions | 2 |
| Trades today | 0 |
| Kill switch | OFF |

## Positions

| Symbol | Side | Units | Avg price | Current price | Value (IDR) | Unrealised P&L (IDR) |
|---|---|---:|---:|---:|---:|---:|
| GLD | sell (short) | 0.02179925 | 6,385,572.37 | 6,340,134.78 | 138,210.20 | +990.51 |
| AAPL | buy (long) | 0.02097894 | 6,513,811.90 | 6,513,811.90 | 136,652.88 | 0.00 |
| **Total** |  |  |  |  | **274,863.08** | **+990.51** |

## Integrity checks

- Position value sum (274,863.08) = gross exposure (274,863.08): **MATCH**.
- Cash + unrealised P&L (912,303.23 + 990.51 = 913,293.74) vs NAV (910,745.92): **MISMATCH (-2,547.82 IDR, ~0.28% of NAV)**.
- Account net field (-1,557.31) vs unrealised sum (+990.51): **MISMATCH (delta -2,547.82 IDR)** — same magnitude as NAV delta; suggests a cash/NAV accounting offset not explained by position unrealised P&L alone.

**Report:** Position/gross reconcile clean. Cash+unrealised does not equal NAV (and net field does not equal unrealised sum) by -2,547.82 IDR; small (~0.28% NAV) but not zero — flag for finance/desk reconciliation (no trade action taken). No new trades today, kill switch off.
