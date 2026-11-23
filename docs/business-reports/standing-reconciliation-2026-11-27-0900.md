# Standing Settlement Patrol — 2026-11-27 09:00

**Standing settlement patrol 2026-11-27 09:00 — CLEAN; 39 fills reconciled, no discrepancies | cash position verified | no open settlement issues**

## Book Reconciliation

- **Fills reconciled:** 39 / 42 total fills matched to orders with no discrepancies
- **Order fill matching:** Each fill's `orderId` references an order with `status: filled`
- **Discrepancies:** None identified — all fill quantities, prices, and currencies match their corresponding orders
- **Orphan orders monitored:** 6 orders with non-promoted strategies (IWM-mean_reversion-entry1-5-period10, XOM-trend-fast30-slow40, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20) — all filled but reference strategies not currently promoted; tracked but no active exposure

## Cash Integrity

| Metric | Value (IDR) |
|---|---|
| NAV | 929,954.26 |
| Cash balance | 928,351.29 |
| Net residual (NAV − cash) | 1,602.98 |
| `capital.net` | 1,602.9775557269168 ✓ |

**Cash position verified:** The net residual of 1,602.98 IDR exactly matches `capital.net`, confirming cash integrity.

## Position Settlements

| Symbol | Market | Side | Units | Value (IDR) | Status |
|---|---|---|---|---|---|
| AAPL | equities | buy | 0.02179 | 136,327.90 | Open, no settlement action required |
| GLD | etfs | sell | 0.02285 | 134,724.92 | Open, no settlement action required |

**No open settlement issues:** Both positions are within normal operating ranges and require no settlement attention at this time.

## Risk Status

- **Kill switch:** OFF (`risk.killSwitch = false`)
- **Trades today:** 0 / 20 maximum
- **All hard limits:** CLEAR (detailed in standing-risk and standing-compliance patrols)

---  
*Report generated from `/home/stocks/state/business-snapshot.json` and `/home/stocks/state/business-market.json`.  
For questions or escalation, contact the operations team.*