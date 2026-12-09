# Standing Reconciliation — 2026-12-09 20:42

- Snapshot: `/home/stocks/state/business-snapshot.json` (generatedAt 1796820138116; simulated capital 1,000,000 IDR).
- Cash/NAV: 912,303.230287328 + (−1,557.311632624711) = 910,745.9186547033 = NAV. Internally consistent with reported positions.
- Orders/fills: 30 filled orders ↔ 30 fills (1:1); all fill orderIds map to filled orders.
- AAPL: reported buy 0.020978942247826416 reconciles to net fills 0.020978942247826416.
- XMRUSD: no open position; net fills 0.
- **GLD mismatch:** reported short 0.021799251923147474 units vs net of 9 recorded GLD fills = long 0.000664332856940601 units. Position does not settle to fills (0.022463584780088075 units apart).

Action: hold GLD for review before next intake; do not mark settled.