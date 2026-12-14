# Standing portfolio patrol — 2026-12-14

Owner: PO (patrol) · Evidence: `node portfolio.js account`, `node risk-engine.js report`, `node business-report.js digest` (2026-12-14).

## Snapshot
- NAV 908,845 IDR (start 1,000,000; peak 1,000,000). Drawdown 9.1% (limit 25%). Day -273 IDR (-0.03%).
- Cash 1,047,469 IDR · Gross exposure 684,050 IDR (75.3% of NAV, limit 100%) · Leverage 0.76x (limit 2x).
- Realised -83,471 IDR · Fees 11,644 IDR · Unrealised +3,959 IDR. Net -91,156 IDR incl. fees.
- Open positions 5/6 · Trades today 0/20 · Kill switch off.

## Positions (all backed by promoted strategies)
| Symbol | Market | Side | Value (IDR) | uPnL (IDR) |
|---|---|---:|---:|---:|
| GLD | etfs | sell | 137,873 | +4,430 |
| IWM | etfs | buy | 136,345 | -389 |
| MXNUSD | fx | sell | 136,758 | -67 |
| CAT | equities | sell | 136,706 | -15 |
| EEM | etfs | buy | 136,368 | 0 |

## Notes / flags
- Gross at 75.3% leaves thin headroom before 100% cap; no breach.
- All hard limits PASS. Daily-loss 5% cap not computable from snapshot (no dailyPnlIdr field) — control gap, 0 trades today so no breach.
- Digest reports 2 strategies demoted on remeasurement (XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02) but registry/snapshot still list them as promoted — handed to data-integrity/risk patrol for confirmation.
- No owner action required; limits intact, book within mandate.

Verdict: HOLD. No position changes warranted by this patrol.
