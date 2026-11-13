# Standing Settlement Reconciliation

**Date:** 2026-11-13 12:10

Source: `/home/stocks/state/business-snapshot.json` (2026-11-13)

## Settlement numbers

| Metric | Value |
|---|---|
| Settled cash | 797,005.85 IDR (85.0% of NAV) |
| Pending settlements | 1 orphan GLD reduceOnly buy fill 141,400.98 IDR (ord_mwe95qfj003); strategy "GLD-momentum-lookback30-threshold0" not promoted; no open GLD position to reduce; escalated to desk reconciliation, no auto-correction applied |
| Open position cost basis | 1 AAPL long; basis 140,847.38 IDR; market value 141,153.53 IDR; unrealised +306.15 IDR |
| Fees | 4,960.02 IDR |
| Realised P&L | -57,186.75 IDR |
| NAV | 938,159.38 IDR |
| Gross exposure / leverage | 141,153.53 IDR gross (15.05% of NAV); leverage 0.1505x (limit 2x) |

## Reconciliation

- Settled cash 797,005.85 IDR + gross exposure 141,153.53 IDR = NAV 938,159.38 IDR — ties out.
- Open positions: 1. No cash or position mismatch detected.
- Risk: drawdown 6.18% (limit 25%), kill switch OFF, trades today 2 of 20.

**One-line clear report:** No cash or position mismatch — flagged pending orphan GLD settlement only; no auto-correction applied.
