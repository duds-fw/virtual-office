# Portfolio Construction and Strategy Review — 2026-11-24

**Scope.** Construction note for the office's paper book only. No live trading and no licensed investment advice. All figures come from `state/business-snapshot.json` and `state/business-candidates.json`.

**What runs and why.** Five strategies are promoted: `XOM-trend-fast10-slow30`, `GLD-momentum-lookback30-threshold0`, `AAPL-trend-fast10-slow20`, `CL-mean_reversion-entry1-period10` and `XMRUSD-mean_reversion-entry2-period30`. Each clears the five office criteria on the desk's re-measurement (Sharpe ≥ 1, held-out Sharpe ≥ 0.5, ≥ 30 trades, ≥ 10 held-out trades, drawdown ≤ 25%). Only two are actually held: AAPL long (~IDR 136k, 14.7% of NAV) and GLD short (~IDR 135k, 14.5%). The desk marked both "already at target", skipped XOM and XMRUSD on no entry signal, and refused CL: 30.2% of expected sessions are missing from its 113-bar sample.

**Book next.** Hold the two existing positions. Add XOM or XMRUSD only on a fresh signal, one at a time, near 15% NAV each. NAV is IDR 929,954 with IDR 928,351 cash, gross exposure 29%, leverage 0.29, drawdown 7.0% and two open positions — all hard limits (20% single instrument, 100% book, 2x leverage, 25% drawdown, 5% daily loss, six positions, 20 trades/day, 20% per order) have wide headroom. Place no CL order until its data is repaired.

**Retirements.** None warranted. Every promoted rule still holds on the desk's measurements and no promoted strategy breaches a risk ceiling; CL's defect is data integrity, not a failed rule or oversized risk. Already-demoted research strategies are out of the book, so no retirement verdict file was written.

**Research next week.** (1) Repair CL's missing sessions and extend its 11-trade held-out sample before re-testing. (2) Test `GLD-momentum-lookback30-threshold0-02` (shortlist: Sharpe 1.46, held-out 1.25, 91/22 trades, 13.9% drawdown) as a threshold robustness check. (3) Study `XMRUSD-trend-fast5-slow40` (held-out Sharpe 1.84) only if its 40.8% drawdown can be brought under 25%; otherwise reject it on risk.
