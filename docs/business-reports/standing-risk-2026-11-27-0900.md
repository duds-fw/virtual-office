# Standing Risk Patrol — 2026-11-27

**Verdict: ALL 8 HARD LIMITS CLEAR** — no bindings, no near-breaches

## Exposure by Family

| Family | Positions | Gross % NAV | Notes |
|---|---|---|---|
| Equities (AAPL) | 1 | ~14.66% | Buy side; within 20% individual limit |
| ETFs (GLD) | 1 | ~14.49% | Sell side; within 20% individual limit |
| FX | 0 | 0% | No positions |
| Crypto (XMRUSD) | 0 | 0% | No positions (instrument tradable but no active exposure) |
| Futures (CL) | 0 | 0% | Instrument non-tradable (30.2% missing sessions) |

**Total gross exposure: 29.15% of NAV** (limit: 100%) — **CLEAR**

## Hard Limits Status

| Limit | Threshold | Current | Status |
|---|---|---|---|
| maxPositionPct | ≤20% | AAPL 14.66%, GLD 14.49% | **CLEAR** |
| maxGrossExposurePct | ≤100% | 29.15% | **CLEAR** |
| maxLeverage | ≤2x | 0.2915x | **CLEAR** |
| maxDrawdownPct | ≤25% | 7.00% | **CLEAR** |
| maxDailyLossPct | ≤5% | 0 trades today | **CLEAR** |
| maxOpenPositions | ≤6 | 2 positions | **CLEAR** |
| maxDailyTrades | ≤20 | 0 trades | **CLEAR** |
| maxOrderNotionalPct | ≤20% NAV | 16.38% (largest order) | **CLEAR** |

## Risk State from Snapshot

- **NAV:** 929,954 IDR
- **Cash:** 928,351 IDR (≈70% reserve)
- **Open positions:** 2 / 6 (limit: 6)
- **Trades today:** 0 / 20 (limit: 20)
- **Drawdown:** 7.00% (limit: 25%)
- **Leverage:** 0.29× (limit: 2x)
- **Kill switch:** OFF

## Exposure Concentration

Evenly split between Equities (AAPL) and ETFs (GLD), each ~14.5-14.7% of NAV. No positions in FX, crypto, futures, or XMR. CL is excluded from the book (non-tradable: 30.2% missing sessions).

## Orphan Exit Orders (monitored, no active positions)

- IWM-mean_reversion-entry1-5-period10
- XOM-trend-fast30-slow40
- GLD-momentum-lookback30-threshold0
- NVDA-mean_reversion-entry1-period20

These executed as filled orders referencing non-promoted strategies but hold no current book exposure.

## Token Optimisation

No token-saving opportunities identified this tick. Instrument universe stable at 26 tradable / 28 total; CL and GC non-tradable for data integrity reasons only.

---

*Report generated from `/home/stocks/state/business-snapshot.json` and `/home/stocks/state/business-market.json`.*