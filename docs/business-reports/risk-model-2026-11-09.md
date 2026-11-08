# Risk model review — 2026-11-09

Book (2026-11-09 snapshot): NAV 942,086.59 IDR (drawdown 5.79% from 1,000,000 peak), gross 425,638.53 IDR (45.18%), 3 open positions, 13 filled orders, kill switch disengaged, 8 promoted strategies.

Limits vs book behavior: every exposure cap sits 1.3–4.5x above observed peaks (maxPositionPct 20% vs 15.01% held; maxOrderNotionalPct 20% vs 15.01% per order; maxGrossExposurePct 100% vs 74.96%; maxLeverage 2.0x vs 0.75x; maxOpenPositions 6 vs 5 seen; maxDailyTrades 20 vs 3 seen). The limits behave as emergency rails, not as active constraints on how the desk trades.

Rules that have fired: none. Every recorded order carries warnings: [] and status "filled"; no violation (kill_switch, approved_strategy, max_drawdown, max_daily_loss, max_order_notional, min_notional, max_position_pct, max_gross_exposure, max_leverage, max_open_positions, max_daily_trades, priceable) appears in the book. Closest call is a 4.85% single-day loss (ord_mw4fm4yh011) against the 5% max_daily_loss rule.

Rules not tested: kill switch; warnings near_max_position/near_max_gross at 80%; approved_strategy rejection; max_drawdown (25%); max_daily_loss (5%); min_notional (desk skips below the 5,000 IDR floor before risk); max_position_pct, max_gross_exposure, max_leverage, max_open_positions, max_daily_trades; warnings have never triggered.

Gaps in controls: (1) maxGrossExposurePct 1.0 is tighter than maxLeverage 2.0, so the leverage cap is dead code that can never fire first; (2) no per-position or trailing stop — only portfolio drawdown (25%) and daily loss (5%); (3) no sector/correlation or cross-instrument concentration beyond per-name 20%; (4) warning band at 80% never trips under 15% desk sizing.

Proposed changes (no code or config edited): reconcile the gross-exposure and leverage caps (raise gross to 2.0x if 2x leverage is intended, or remove the leverage limit); add a per-position adverse-loss cut and drawdown warning thresholds; add a drawdown-aware warning below 25%; document whether the 20% per-name headroom over the 15% desk target is deliberate; consider tightening maxOpenPositions toward observed 3–4 to force diversification. Limits remain as configured.