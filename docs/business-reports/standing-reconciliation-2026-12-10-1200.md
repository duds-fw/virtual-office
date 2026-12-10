# Standing settlement patrol — 2026-12-10 12:00

## Book summary (from snapshot)
- NAV: 905,991 IDR
- Cash: 1,042,014 IDR
- Gross exposure: 136,023 IDR (15.0% of NAV)
- Open positions: 1
- Realised P&L: -83,471 IDR
- Fees: 10,538 IDR
- Trades today: 3 / 20 (limit)
- Kill switch: off

## Settlement / cash integrity check
- Snapshot (2026-12-10, generatedAt 1796897357303) shows cash 1,042,014 IDR and one open position (GLD, short 0.0210, notional 136,023 IDR). Cash minus position notional aligns with the reported NAV/gross exposure figures (1,042,014 - 136,023 = 905,991 = NAV).
- No negative-cash, missing-position, or reconciliation-flag field observed in the snapshot summary.

**Verdict:** No cash or position mismatch observed; book reconciles on snapshot.

## Anomalies
- None.

Source: `/home/stocks/state/business-snapshot.json` (2026-12-10).
