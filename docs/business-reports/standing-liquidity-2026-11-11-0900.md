# Standing Liquidity Patrol Report
**Date:** 2026-11-11 09:00 UTC

## Executive Summary

No instruments changed tradability status. All equities and ETFs remain tradable. Two traditional futures instruments remain untradable due to pre-existing data gaps. No new liquidity or spread anomalies detected.

---

## 1. Spread & Liquidity Changes Meriting Notice

No spread or liquidity changes merit notice this cycle. All instruments within normal parameters:

| Symbol | Market | Tradable | maxMovePct | maxMoveLimitPct |
|--------|--------|----------|------------|-----------------|
| AAPL | equities | ✅ true | 7.35% | 30% |
| MSFT | equities | ✅ true | 15.51% | 30% |
| NVDA | equities | ✅ true | 9.26% | 30% |
| AMZN | equities | ✅ true | 15.32% | 30% |
| GOOGL | equities | ✅ true | 12.64% | 30% |
| META | equities | ✅ true | 11.34% | 30% |
| JPM | equities | ✅ true | 4.66% | 30% |
| XOM | equities | ✅ true | 5.23% | 30% |
| SPY | etfs | ✅ true | 4.41% | 30% |
| QQQ | etfs | ✅ true | 6.49% | 30% |
| IWM | etfs | ✅ true | 4.59% | 30% |
| XLK | etfs | ✅ true | 8.00% | 30% |
| XLE | etfs | ✅ true | 4.74% | 30% |
| GLD | etfs | ✅ true | 10.27% | 30% |
| COMP | indices | ✅ true | 5.52% | 30% |
| NDX | indices | ✅ true | 6.36% | 30% |
| EURUSD | fx | ✅ true | 1.29% | 5% |
| JPYUSD | fx | ✅ true | 2.56% | 5% |
| GBPUSD | fx | ✅ true | 1.71% | 5% |
| SGDUSD | fx | ✅ true | 0.93% | 5% |
| AUDUSD | fx | ✅ true | 1.85% | 5% |
| BTCUSDT | crypto | ✅ true | 14.02% | 50% |
| ETHUSDT | crypto | ✅ true | 21.88% | 50% |
| SOLUSDT | crypto | ✅ true | 24.40% | 50% |
| BTCUSDT-PERP | crypto | ✅ true | 14.04% | 50% |
| ETHUSDT-PERP | crypto | ✅ true | 21.90% | 50% |

---

## 2. Instrument Status

### ✅ Tradable (57 instruments)
All equities, ETFs, FX pairs, and crypto instruments are **tradable** with `tradable: true` and empty `reasons` arrays.

### ❌ Untradable (2 instruments)
| Symbol | Market | Reason |
|--------|--------|--------|
| **CL** | futures | `31.1% of expected sessions missing` — traditional futures feed requires ALPHAVANTAGE_API_KEY |
| **GC** | futures | `no cached series` — no data available for gold futures |

### ⚠️ Suspicious (0 instruments)
No instruments flagged as suspicious. All `reasons` arrays are empty for tradable instruments.

---

## 3. Gap Analysis (from business-market.json)

**Gap: Traditional Futures — ALPHAVANTAGE_API_KEY**
- **Scope:** Futures — traditional contracts
- **Requires:** ALPHAVANTAGE_API_KEY provider key
- **Affected symbols:** CL, GC
- **Note:** "Traditional futures feed needs one provider key; crypto perpetuals are trading today."
- **Status:** Both CL and GC remain untradable due to this gap. The gap is pre-existing and has not narrowed or widened in this cycle.

**Data Quality Observations:**
- Equities: `missingSessions: 10` across all symbols; `longestHole: 1`; `longestFlatRun: 0–1`
- FX: `missingSessions: 6`; `longestHole: 2`; `longestFlatRun: 1`
- Crypto: `missingSessions: 0`; `longestHole: 0`; `longestFlatRun: 0–1`
- No integrity issues found among the core instruments (AAPL, MSFT, NVDA, AMZN, GOOGL)

---

## 4. Instruments That Became Untradable or Suspicious

**No instruments changed status** since the previous patrol.

- **CL:** Was already untradable (`31.1% of expected sessions missing`) — no change.
- **GC:** Was already untradable (`no cached series`) — no change.
- All other instruments (AAPL through ETHUSDT-PERP) remain tradable with no new flags.

**No instruments became suspicious.** All `reasons` arrays are either empty (tradable) or contain the pre-existing untradable flags for CL and GC.

---

## 5. One-Line Clear Report

> **No changes: all 59 instruments retain their previous tradability status; CL and GC remain untradable due to pre-existing data gaps; no spread, liquidity, or integrity anomalies detected.**

---
*Report generated automatically by the standing market-making patrol script on 2026-11-11 at 09:00 UTC.*