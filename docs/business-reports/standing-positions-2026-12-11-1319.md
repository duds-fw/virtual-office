# Standing execution-book patrol

- Timestamp (UTC): 2026-12-11-1319
- Source: `/home/stocks/state/business-snapshot.json` (2026-12-11)

## Open positions (2)

| Symbol | Market | Side | Units | Avg (IDR) | Last (IDR) | Value (IDR) | Unrealised PnL (IDR) | % NAV |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| GLD | etfs | sell (short) | 0.02199821 | 6,468,857.44 | 6,215,689.48 | 136,734.03 | +5,569.24 | 15.0% |
| IWM | etfs | buy (long) | 0.02816217 | 4,855,237.66 | 4,855,237.66 | 136,734.03 | 0.00 | 15.0% |

## Assessment
- Gross exposure 273,468 IDR (30.0% of NAV) vs 100% limit; no concentration breach (each 15.0% vs 20% limit).
- GLD short: small unrealised gain (+5,569 IDR). No forced close; hold while strategy `GLD-momentum-lookback30-threshold0` remains promoted and price stays below entry.
- IWM long: flat at entry. No forced close; hold while strategy `IWM-mean_reversion-entry1-5-period10` remains promoted.

## Action
No close required. Nothing has changed that forces an exit.
