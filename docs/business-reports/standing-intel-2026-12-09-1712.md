# Standing Intelligence Refresh — 2026-12-09 17:12 UTC

Source: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json` (2026-12-10, 29 instruments, no gaps).

## Markets that moved most (1d, by abs return)
| Symbol | Market | Last | Ret 1d | Ret 5d | Note |
|---|---|---:|---:|---:|---|
| XMRUSD | xmr | 346.58 USD | +9.46% | -3.01% | largest 1d move; 5d still negative (vol spike) |
| MSFT | equities | 476.88 USD | +3.99% | +0.30% | strong single-day rebound |
| AMZN | equities | 259.43 USD | +1.63% | -1.16% | up 1d, down 5d |
| META | equities | 660.62 USD | +1.54% | +1.95% | positive 1d/5d |
| XLK | etfs | 159.55 USD | +1.48% | -3.62% | 1d bounce vs weak 5d |

Data integrity: no gaps reported; equity/ETF series show 11 missing sessions with longest hole 1 (holiday/weekend cadence) — consistent, not suspicious. XMRUSD 737 bars, 0 missing, max move 23.3% < 50% limit.

## Standing positions
- GLD (etfs, sell) 0.0218 @ 6,385,572 IDR, value 138,210 IDR, uPnL +991 IDR.
- AAPL (equities, buy) 0.0210 @ 6,513,812 IDR, value 136,653 IDR, uPnL 0 IDR.
Book: NAV 910,746 IDR | cash 912,303 IDR | gross 274,863 IDR (30.2%) | realised -80,532 IDR | fees 9,712 IDR | 2/6 positions.

## One thing that changed since last
No new trades/fills today (0/20). Desk skipped all 4 promoted signals (GLD/AAPL already at target; IWM/XMRUSD no entry). Digest flagged 2 demotions on remeasurement: `XMRUSD-mean_reversion-entry2-period30` (sharpe 0.93 < 1) and `GLD-momentum-lookback30-threshold0-02` (OOS sharpe 0.36 < 0.5). Live GLD backing id (`GLD-momentum-lookback30-threshold0`) differs from demoted `-02`; XMRUSD has no open position but its promoted strategy was demoted on remeasurement — watch.

**Verdict:** XMRUSD volatility spike is the notable move; book unchanged/within limits; XMRUSD strategy-standing demotion is the actionable watch.
