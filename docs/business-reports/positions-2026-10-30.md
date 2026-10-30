# Positions — 2026-10-30

Source `/home/stocks/state/business-snapshot.json`: date 2026-10-30, NAV IDR 1,600,784.43, cash IDR 427,604.64, gross IDR 1,173,179.79 (73.3% of NAV), realised PnL IDR -36,762.22, fees IDR 4,466.75, drawdown 0.00%, 5 open positions.

- **JPM** (equities, buy, 0.0375 units) — WHY OPEN: harness seed buy 0.05 @ IDR 1.60M (ord_mvsew86v015, source office, reason "harness"), then reduce-only trim 0.0125 @ IDR 6.10M (ord_mvsg6886001, `near_max_position` warning). PROMOTED STRATEGY: **none** — no snapshot strategy lists JPM or produced a JPM fill. **Finding.** UNREALISED: +IDR 170,847.00 (value 230,847.00 vs cost basis 60,000.00; +284.7%). CLOSE WHEN: no automated trigger; trim to the 20% `maxPositionPct` cap or adopt a promoted JPM strategy.

- **XLE** (etfs, buy, 0.189698 units) — WHY OPEN: desk target-weight 1.00 buys under `XLE-trend-fast10-slow20` (0.136625 @ 1.2419M, 0.040852 @ 1.2419M, 0.012220 @ 1.2419M, 0.139303 @ 1.2419M) plus earlier `desk_promoted` buys; net 0.189698. PROMOTED STRATEGY: `XLE-trend-fast10-slow20` (promoted; validation pass). `XLE-trend-fast10-slow30` is research only. UNREALISED: IDR 0.00 (value 235,583.20). CLOSE WHEN: trend target changes sign / fast (10-bar) SMA crosses below slow (20-bar) SMA, or risk limits (25% kill, 20% name cap).

- **XOM** (equities, buy, 0.071337 units) — WHY OPEN: trend buys net of a changed-sign sell: 0.052635 @ 3.2702M, 0.003125 @ 2.9123M, 0.052386 @ 3.3024M, 0.014356 @ 3.3024M, 0.004595 @ 3.3024M minus 0.055759 @ 3.3024M = 0.071337. PROMOTED STRATEGY: `XOM-trend-fast10-slow30` (promoted; validation pass; backtest max DD 22.66%). UNREALISED: IDR 0.00 (value 235,583.20). CLOSE WHEN: fast (10-bar) SMA crosses below slow (30-bar) SMA / target sign flip, or drawdown toward 22.66% backtest max / 25% kill.

- **NVDA** (equities, buy, 0.060288 units) — WHY OPEN: mean-reversion accumulation at target weight 1.00: 0.043408 @ 3.9076M, 0.012996 @ 3.9076M, 0.003884 @ 3.9076M = 0.060288. PROMOTED STRATEGY: `NVDA-mean_reversion-entry1-period30` (promoted; backtest max DD 18.28%). UNREALISED: IDR 0.00 (value 235,583.20). CLOSE WHEN: mean-reversion target moves to 0 / exit signal, or risk limits.

- **GLD** (etfs, sell, 0.034764 units) — WHY OPEN: momentum target weight -1.00 sells 0.025031 @ 6.7766M, 0.007494 @ 6.7766M, 0.002239 @ 6.7766M = 0.034764. PROMOTED STRATEGY: `GLD-momentum-lookback30-threshold0` (promoted; backtest max DD 13.87%). UNREALISED: ~IDR 0.00 (value 235,583.20). CLOSE WHEN: momentum target flips to 0 or +1.00, or risk limits.

Finding: JPM is the only position with no promoted strategy behind it.