# Standing intelligence refresh — 2026-11-25 23:35

**Sources:** `/home/stocks/state/business-market.json` (date 2026-11-25, gaps: none) and `/home/stocks/state/business-snapshot.json` (book date 2026-11-24). A `market-data.js refresh` run in this tick refreshed 27/29 instruments and reported USD/IDR 18,222; it is an observation only, no state change.

## Markets that moved most (1-day return)

| Symbol | Market | 1d | 5d | Tradable |
|---|---|---:|---:|---|
| NVDA | equities | +31.48% | +5.71% | **no** — 31.5% move beyond a stock's plausible range |
| XLK | etfs | +8.97% | −1.44% | yes |
| QQQ | etfs | +7.00% | −1.62% | yes |
| NDX | indices | +6.86% | −1.66% | yes |
| META | equities | +6.55% | −4.60% | yes |
| COMP | indices | +6.51% | −1.71% | yes |
| GOOGL | equities | +6.34% | −0.57% | yes |
| SPY | etfs | +4.71% | −2.39% | yes |

Risk-on breadth is visible across ETFs, indices and large-cap equities, but the five-day returns are mostly negative: the one-day jump is a rebound, not a confirmed trend. NVDA's +31.48% print is a data-integrity flag, not an opportunity.

## Standing positions (unchanged)

| Symbol | Side | Units | Value IDR | % of NAV |
|---|---|---:|---:|---:|
| AAPL | buy | 0.02179093985297899 | 138,610.77 | 14.93% |
| GLD | sell | 0.023709775007278763 | 143,877.80 | 15.50% |

NAV 928,144.25 IDR · cash 933,411.28 · gross 282,488.57 (30.44% of NAV) · net −5,267.03 · 2 open positions · 0 trades today · drawdown 7.19% · kill switch off. Both positions sit inside the 20% single-instrument cap.

## One thing that changed since the last report

The cached market file now carries three non-tradable verdicts — NVDA (implausible 31.5% move on 2026-11-23), CL (30.9% of expected sessions missing) and GC (no cached series). The live refresh in this tick additionally reported an Alpha Vantage rate-limit message in CL's series and an invalid API call for GC: the CL/GC problem is a feed defect, not a market event. No new risk may be opened on those symbols until a clean series is cached; the data-integrity patrol owns the finding. There is no promotion, order, retirement or owner decision here.

Read-only refresh of intelligence: no state changed, no order placed; simulated book only, live trading and real capital off.
