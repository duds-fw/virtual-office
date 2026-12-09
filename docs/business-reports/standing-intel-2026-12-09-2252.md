# Standing intelligence — 2026-12-09 22:52

Sources: `state/business-market.json` and `state/business-snapshot.json`, both dated 2026-12-09 (bars end 2026-12-08). Previous intel: `standing-intel-2026-12-02-0207.md`.

## Top movers (ret1d)

| Symbol | Market | ret1d |
| --- | --- | --- |
| XMRUSD | xmr | +9.46% |
| MSFT | equities | +3.99% |
| AMZN | equities | +1.63% |
| META | equities | +1.54% |
| XLK | etfs | +1.48% |
| GOOGL | equities | -1.11% |
| JPM | equities | -1.03% |
| ETHUSDT | crypto | -0.95% |
| NVDA | equities | -0.77% |
| GLD | etfs | -0.51% |

NVDA's 31.48% outlier (2026-11-23) is corroborated by 6.58x median volume; CL is untradable (31.1% sessions missing) and GC has no series.

## Open positions (2)

| Symbol | Market | Side | Units | Value IDR | Unrealised IDR |
| --- | --- | --- | --- | --- | --- |
| GLD | etfs | sell | 0.021799 | 138,210.20 | +990.51 |
| AAPL | equities | buy | 0.020979 | 136,652.88 | 0.00 |

NAV 910,745.92 IDR; cash 912,303.23; gross 274,863.08 (0.30x leverage); drawdown 8.93%; realised PnL -80,532.42; 1 trade today.

## Promoted strategies (4)

| ID | Market | Symbol | Sharpe | OOS Sharpe | Max DD |
| --- | --- | --- | --- | --- | --- |
| GLD-momentum-lookback30-threshold0 | etfs | GLD | 1.24 | 0.70 | 13.9% |
| IWM-mean_reversion-entry1-5-period10 | etfs | IWM | 1.50 | 0.74 | 4.4% |
| AAPL-trend-fast10-slow20 | equities | AAPL | 1.07 | 1.39 | 12.4% |
| XMRUSD-mean_reversion-entry2-period30 | xmr | XMRUSD | 1.09 | 1.18 | 23.6% |

## Observation

XMRUSD bounced +9.46% in one session inside a -31.3% 20-day slide; the promoted XMRUSD mean-reversion strategy is long-flat with no entry signal today, so the book carries no XMRUSD exposure to capture the bounce. With only 2 of a 6-position cap open and 4 promoted strategies, capacity exists — but the next XMRUSD entry should be gated on the strategy's own signal, not the single-day move, given the 23.6% drawdown ceiling on that book.