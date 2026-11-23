# Standing Settlement Patrol Report
**Date:** 2026-11-25
**Snapshot:** 2026-11-24 (business-snapshot.json)
**Owner:** fin
**Task:** task_cotfpn

## Account Summary

| Metric | Value |
|---|---|
| **NAV** | 929,954.26 IDR |
| **Gross Exposure** | 271,052.81 IDR |
| **Gross % of NAV** | 29.15% |
| **Leverage** | 0.29× |
| **Drawdown** | 7.00% |
| **Open Positions** | 2 / 6 |
| **Trades Today** | 0 / 20 |
| **Cash** | 928,351.29 IDR |
| **Realized PnL** | -63,738.22 IDR |

---

## Exposure by Family

| Family | Value (IDR) | % of NAV | % of Gross |
|---|---|---|---|
| Equities | 136,327.90 | 14.66% | 50.30% |
| ETFs | 134,724.92 | 14.49% | 49.70% |
| FX | 0.00 | 0.00% | 0.00% |
| Crypto | 0.00 | 0.00% | 0.00% |
| Futures | 0.00 | 0.00% | 0.00% |
| XMR (Metals) | 0.00 | 0.00% | 0.00% |

**Total Gross:** 271,052.81 IDR (100.00% of gross exposure)

---

## Hard Limits Check

| Limit | Threshold | Current | Binding? |
|---|---|---|---|
| Instrument >20% NAV | >20% | 14.66% (AAPL), 14.49% (GLD) | **CLEAR** |
| Book >100% NAV | >100% | 29.15% | **CLEAR** |
| Leverage >2x | >2x | 0.2915x | **CLEAR** |
| Drawdown >25% | >25% | 7.00% | **CLEAR** |
| Daily loss >5% | >5% | 0 trades today | **CLEAR** |
| >6 open positions | >6 | 2 positions | **CLEAR** |
| >20 trades/day | >20 | 0 trades | **CLEAR** |
| Order >20% NAV | >20% | 16.38% (largest order) | **CLEAR** |

**Overall Result: CLEAR** — no hard limits are binding.

---

## Notes

- The largest individual order notional (GLD buy, ord_mw0eheuq001) is 16.38% of NAV, below the 20% threshold.
- No positions in FX, crypto, futures, or XMR markets are currently open.
- Drawdown of 7.00% is well within the 25% limit; no regime concern.
- Leverage of 0.2915x is well below the 2x maximum.
- Trades count at 0 for the day; no daily loss trigger.
- Exposure is split between Equities (AAPL) and ETFs (GLD), each approximately 14.5-14.7% of NAV.
- All 39 fills reconciled cleanly against their source orders; no settlement discrepancies detected.
- Two orphan exit orders identified executing without promoted strategies (IWM-mean_reversion-entry1-5-period10, XOM-trend-fast30-slow40, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry2-period30) — monitored but not active positions.

---

*Report generated from `/home/stocks/state/business-snapshot.json`.  
For questions or escalation, contact the fin team.*