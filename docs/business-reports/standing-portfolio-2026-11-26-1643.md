# Standing Portfolio Patrol - 2026-11-26 16:43 (UTC+8)

Source: `state/business-snapshot.json` (generatedAt **1795682592319 = 2026-11-26T08:43:12Z** = 16:43:12 UTC+8) and `state/business-market.json` (generatedAt 1795682592305). Every figure below is from that 08:43Z run. Simulated paper office: live trading OFF, real capital OFF, external publishing OFF; no real broker, no real-money credentials, not a licensed broker, adviser or fund manager.

## 1. Capital

| Item | Value | Limit | Headroom |
| --- | --- | --- | --- |
| Simulated capital (start) | 1,000,000 IDR | - | - |
| NAV | 933,129.87 IDR | - | - |
| Cash | 933,411.28 IDR | - | - |
| Gross exposure | 284,509.04 IDR (30.49% NAV) | 100% NAV = 933,129.87 | 648,620.83 IDR |
| Net exposure | -281.41 IDR (-0.03% NAV) | leverage 2.0x | 0.305x used |
| Leverage | 0.305x | 2.0x | 1.695x |
| Realised P&L | -63,738.22 IDR | - | -6.37% of start capital |
| Fees paid | 6,919.48 IDR | - | 247 IDR per fill over 28 fills |
| Unrealised P&L | +3,787.57 IDR | - | +0.41% NAV |
| Drawdown | 6.69% (-66,870.13 IDR) | 25% (NAV floor 750,000) | 183,129.87 IDR |
| Open positions | 2 | 6 | 4 free |
| Trades today | 0 | 20 | 20 |

One order is capped at 20% of NAV = 186,625.97 IDR; the desk's own target weight of 15% of NAV = 139,969.48 IDR. A day may not lose 5% (46,656.49 IDR). Kill switch off.

28 orders and 28 fills on file; the last order (`ord_mwu2xtwj001`, GLD) was created 54.2 h before this snapshot, so neither 2026-11-25 nor 2026-11-26 has traded. `refusals` is empty and `refusalCount` is 0: all five promoted strategies ran and every decision was a skip.

## 2. Exposure

| Symbol | Family | Side | Units | Value (IDR) | % of NAV | % of 20% cap | Cap headroom (IDR) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AAPL | equities | long | 0.021791 | 142,113.82 | 15.23% | 76.1% | 44,512.15 |
| GLD | etfs | short | 0.023710 | 142,395.23 | 15.26% | 76.3% | 44,230.74 |
| **Gross** | | | | **284,509.04** | **30.49%** | | |

| Family | Value (IDR) | % of NAV |
| --- | --- | --- |
| Equities | 142,113.82 | 15.23% |
| ETFs | 142,395.23 | 15.26% |
| Indices / FX / Crypto / XMR / Futures | 0 | 0.00% |

Idle: cash minus gross = **648,902.24 IDR (69.54% of NAV)** uninvested; NAV minus gross is 648,620.83 IDR, the 281.41 IDR difference being net short exposure. **4 of 6 position slots are free.**

## 3. One risk

**The entire book is one USD spread.** All 284,509.04 IDR of gross exposure (30.49% of NAV) sits in two legs of a single long-AAPL / short-GLD idea while net exposure is -281.41 IDR (0.03% of NAV) - the desk reads market-neutral but carries 30.49% of NAV in one trade. GLD's worst recorded session, 10.27% on 2026-01-30, is 14,630 IDR on the 142,395.23 IDR short leg: 1.57% of NAV and 31% of the 46,656.49 IDR daily-loss budget. Both legs are USD-priced and the FX family is empty, so a 5% IDR depreciation costs 14,225.45 IDR (1.52% NAV) against 3,787.57 IDR of unrealised profit.

## 4. One opportunity

**648,902.24 IDR idle (69.54% of NAV), 4 of 6 slots free, and a promoted tradable strategy one signal away.** Gross is 30.49% of a 100%-NAV cap and leverage 0.305x against a 2.0x limit, so the book can roughly triple inside every limit.

Vehicle **IWM** via `IWM-mean_reversion-entry1-5-period10` (status `promoted`, re-promoted 2026-11-26T08:42:09Z by quality_assurance): sharpe 1.52 (floor 1), held-out sharpe 0.81 over 22 held-out trades, 70 trades, max drawdown 4.37% - the shallowest of the five promoted strategies. IWM is tradable: +0.65% on the day, -0.46% over 5 sessions, -4.42% over 20 - a 20-session slide that has stalled. The tick decision is "skipped: no entry signal", live and not yet triggered. The other four promoted vehicles (GLD momentum threshold 0 and +2%, AAPL 10/20 trend, XMRUSD mean reversion) are either already at target or carry a 23.6% drawdown against the 25% ceiling.

## 5. One action

**Next tick: one IWM long of 139,969.48 IDR (15.00% of NAV, the strategy's target weight), a single whole fill, placed only on the 1.5-sigma / 10-bar trigger of `IWM-mean_reversion-entry1-5-period10`.** Post-fill gross 424,478.52 IDR (45.48% NAV), 3 of 6 slots, net +139,688.07 IDR (14.97% NAV), cash 793,441.80 IDR, IWM at 15.00% of NAV under the 20% cap - every limit intact and the factor split over a third sleeve. One fill costs 247 IDR of fees. No trigger, no fill; the deterministic risk engine approves before any order leaves the desk.

## 6. Data integrity

**3 of 29 instruments are untradable; 26 of 29 are tradable.**

| Symbol | Verdict | Reason recorded by the market file |
| --- | --- | --- |
| NVDA | untradable | move of 31.5% on 2026-11-23 is beyond what a stocks can do (limit 30%) |
| CL | untradable | 30.5% of expected sessions missing (51 missing, longest hole 3) |
| GC | untradable | no cached series (0 bars) |

**Reporting gap, still open:** the `gaps` array in `business-market.json` is empty while these three instruments remain untradable, so the gap list does not carry the untradable set - the verdict has to be read off each instrument's `tradable` and `reasons` fields. Separately, COMP and NDX are two sessions stale (last bar 2026-11-24, ageDays 2) against 2026-11-25 for the rest, and both are still marked tradable.

---

Simulated capital only. Live trading OFF. Real capital OFF. External publishing OFF.
