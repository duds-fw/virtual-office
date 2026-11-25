# Standing Portfolio Patrol — 2026-11-25 14:42

**Source:** `/home/stocks/state/business-snapshot.json` (generated 2026-11-25, 1795621329869), `/home/stocks/state/business-market.json` (generated 2026-11-25, 1795621329851)

## Capital / NAV / Exposure Snapshot

| Metric | Value (IDR) |
|---|---:|
| Starting capital | 1,000,000 |
| NAV | 933,396.19 |
| Cash | 933,411.28 |
| Gross exposure | 281,307.46 |
| Net exposure | -15.10 |
| Leverage (gross/NAV) | 0.3014 (30.14%) |
| Realized PnL | -63,738.22 |
| Fees paid | 6,919.48 |
| Drawdown | 6.66% (limit 25.00%) |
| Open positions | 2 / max 6 |
| Trades today | 0 / max 20 |
| Kill switch | false |

## Open Positions

| Symbol | Market | Side | Units | Price (IDR) | Value (IDR) | Unrealized PnL (IDR) |
|---|---|---|---:|---:|---:|---:|
| AAPL | equities | buy | 0.02179094 | 6,454,342.03 | 140,646.18 | -201.20 |
| GLD | etfs | sell | 0.02370978 | 5,932,628.05 | 140,661.28 | +4,255.09 |

**Total unrealized PnL:** +4,053.89 IDR.

## Market Context (selected)

- **AAPL:** last 354.07 USD, 1d +1.43%, 5d +0.61%, 20d +2.01%; tradable.
- **GLD:** last 325.45 USD, 1d -2.27%, 5d -7.67%, 20d -12.58%; tradable.
- **NVDA:** last 155.38 USD, 1d -5.86%, 20d -28.71%; **not tradable** (31.5% move on 2026-11-23 exceeds 30% stocks limit).
- **CL:** 115 bars, 30.7% expected sessions missing; **not tradable**. **GC:** no cached series.

## Risk

**Concentration with adverse drift:** Portfolio holds only 2 positions (30.14% gross) while carrying a 6.66% drawdown and -63,738.22 IDR realized PnL. AAPL long is slightly underwater (-201.20 IDR) despite positive recent returns; a reversal in either name has outsized impact given low diversification.

## Opportunity

**GLD short momentum:** The GLD short is unrealized +4,255.09 IDR, aligned with GLD’s negative momentum (1d -2.27%, 5d -7.67%, 20d -12.58%). The promoted `GLD-momentum-lookback30-threshold0` strategy supports maintaining the position while trend persists.

## Action

**Monitor GLD trend and AAPL downside; no new trades today.** Keep GLD short while momentum remains negative, but set a review trigger if GLD 1d/5d returns flip positive. Reassess AAPL long against its small unrealized loss; consider adding only validated, tradable instruments to reduce concentration within risk limits (max position 20%, max gross 100%, max open positions 6).