# Standing Thesis Refresh — 2026-12-11 12:10

Scope: routine thesis-lane refresh (file-read only). Source: `/home/stocks/state/business-candidates.json` (date 2026-12-11, 1148 evaluated, 40 candidates, criteria: Sharpe>=1, OOS Sharpe>=0.5, trades>=30, OOS trades>=10, maxDD<=25%).

## Strongest candidate now
The strongest candidate on the current measured shortlist is **XMRUSD-mean_reversion-entry2-period30** (XMRUSD, Kraken, mean reversion, period=30/entry=2; 739 bars 2024-12-02→2026-12-10). It passes every promotion check (sharpe 1.09, OOS sharpe 1.18, 84 trades / 31 OOS, maxDD 23.6% < 25%, total return 124.1%, OOS return 37.9%, profit factor 3.59). It edges AAPL-trend-fast10-slow20 (sharpe 1.04, OOS 1.29 but smaller absolute return 24.2%, DD 12.4%, 43 trades) on in-sample risk-adjusted return and sample size, while remaining inside the hard drawdown cap — making it the highest-conviction deployable edge in the current candidate set given the office's crypto-native mandate.

## Fact that would change the call
If XMRUSD out-of-sample Sharpe rolls below 0.5 or max drawdown breaches 25% on a refreshed evaluation (or the book's Monero exposure would violate the 20% NAV per-instrument / 100% gross limits at sizing time), this candidate loses promotion eligibility and AAPL-trend-fast10-slow20 (lower DD, stronger OOS Sharpe) becomes the preferred pick.

## Context
- 5 promoted strategies currently active (GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02); 0 validated, 17 research, 0 retired.
- No live-capital action implied; any promotion remains simulated and gated by risk-engine + independent validation.

**Verdict: HOLD thesis — XMRUSD MR(30,2) remains strongest passing candidate; monitor OOS Sharpe/DD drift.**
