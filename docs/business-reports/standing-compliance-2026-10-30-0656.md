# Standing Compliance — 2026-10-30 06:56 UTC

- Snapshot 2026-10-30: NAV IDR 1,600,784.43, cash 427,604.64, leverage 0.733, realized PnL -36,762.22, fees 4,466.75, drawdown 0%, 5 open positions, 16 trades today.
- Limits check (20%, 100% gross, 2x lev, 25% DD, 5% daily loss, 6 positions, 20 trades, 20% order): all within.
- Kill switch false. All orders status=filled; no rejections/refusals in snapshot.
- Near-limit warning 1: ord_mvu0iw87003 GLD sell 169,622 IDR (15.0% NAV) — near_max_gross (post-gross 80.7% NAV).
- Near-limit warning 2: ord_mvsg6886001 JPM sell 76,296 IDR — near_max_position (JPM ~20.0% pre-trade, reduceOnly; post 19.96%).
- GLD held short among 5 positions; JPM carries unrealised +170,846.99 IDR.
- Promoted strategies: XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, NVDA-mean_reversion-entry1-period30, GLD-momentum-lookback30-threshold0 (all validated). XLE-trend-fast10-slow30 still research, no validation.
- Decisions: all four strategies skipped (already at target). promotions=[].
- Conclusion: no refusal to report; two near-limit warnings noted above.