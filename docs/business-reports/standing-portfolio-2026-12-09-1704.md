# Standing Portfolio Patrol — 2026-12-09 17:04 UTC

Source: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json` (2026-12-10)

## Capital & exposure
- NAV: **910,746 IDR** (start 1,000,000; -8.93% drawdown). Cash: 912,303 IDR. Gross exposure: 274,863 IDR (30.2% of NAV). Net: -1,557 IDR. Leverage: 0.30x.
- Realised P&L: -80,532 IDR. Fees: 9,712 IDR. Trades today: 0. Kill switch: off.
- Open positions (2/6): GLD short 0.0218 (138,210 IDR, +990 uPnL) backed by GLD-momentum-lookback30-threshold0; AAPL long 0.0210 (136,653 IDR, flat) backed by AAPL-trend-fast10-slow20.

## One risk
**Drawdown at 8.93% with negative realised P&L (-80.5k IDR) while the book is only 30% deployed.** The two promoted strategies in play are on-target but the portfolio is carrying a realised loss hole; a further losing sequence on concentrated 15%-per-name positions can push drawdown toward the 25% hard stop. GLD strategy standing is also under watch (digest flagged a GLD variant demotion on remeasurement; the live GLD backing id differs, but needs confirmation).

## One opportunity
**4 promoted strategies are ready but only 2 are deployed (IWM mean-reversion and XMRUSD mean-reversion show no entry signal today).** IWM (sharpe 1.50, 10-bar MR 1.5σ) and XMRUSD (sharpe 1.09, period30 2σ) are validated/promoted and within risk budget (4 position slots free, 69.8% gross headroom) — next genuine entry signal can be taken within limits without concentration breach.

## One action
**Confirm GLD backing strategy identity at next desk run.** If `GLD-momentum-lookback30-threshold0` (live backing) is the one demoted by remeasurement (digest names it in demoted list), schedule an orderly risk-reducing exit of the GLD short; if the demoted id is only the `-02` variant, no action. Do not add to GLD until clarified (15.2% already near 20% cap).

## Market integrity
Market snapshot covers 29 instruments (equities/ETFs/FX/crypto/futures/monero as configured). No gaps flagged in snapshot (`gaps` empty). Data integrity: not re-verified this patrol (file-tool read only); desk refresh is the source of truth.
