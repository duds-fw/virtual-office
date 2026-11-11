# Standing reconciliation — 2026-11-11 12:26
Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-11, generatedAt 1794371137301).
Clear — cash, fills and positions tie out; no mismatch found.
Cash: capital 1000000 − fills buys 1056773.521112728 + fills sells 722488.093089564 − feesPaid 3558.5232284045846 = 662156.0487484314 vs recorded cash 662156.0487484315 (float-level, Δ≈1e-10).
Positions: 15 orders (all `filled`) ↔ 15 fills, orderId/units/price 1:1; net fill units per symbol match all 4 recorded positions exactly (XOM 0.045813480147741524 buy, NVDA 0.042757690342175206 buy, GLD 0.021305066894913596 sell, AAPL 0.022803830513232964 buy); IWM and XLE net flat, correctly absent.
Gross: Σ position valueIdr = 564787.1528564785 = recorded gross; net long−short 272691.6663731327 = recorded net; openPositions 4 = positions array length 4.
NAV: cash 662156.0487484315 + long 418739.4096148056 − short 146047.74324167287 = 934847.7151215642 = recorded nav.
PnL: realizedPnl −23689.53655960046 + feesPaid 3558.5232284045846 + Σ unrealisedPnl −37904.22509043079 = −65152.28487843583 = capital − nav; drawdownPct 0.06515228487843577 × 1000000 agrees.
Note (non-numeric, as recorded): fills carry `"currency": "USD"` while capital is `"currency": "IDR"` — label only, no amount discrepancy.
