# Standing portfolio patrol — 2026-11-25 02:32

## Book
- Start capital: 1,000,000 simulated IDR. NAV 928,144.25; cash 933,411.28 (100.57% of NAV).
- Gross 282,488.57 (30.44% of NAV); net -5,267.03 (-0.57% of NAV); leverage 0.30.
- Realised P&L -63,738.22 (-6.37% of start capital); fees 6,919.48; drawdown 7.19% (cap 25.00%). Open positions: 2.

## Exposure by family (valueIdr / nav)
- Equities: AAPL long 138,610.77 = 14.93% of NAV.
- ETFs: GLD short 143,877.80 = 15.50% of NAV.
- Gross by family: equities 14.93%; ETFs 15.50%; residual cash 100.57% of NAV.

Risk caps in force: position 20% (GLD 15.50%, 4.50 pp headroom), gross 100% (30.44%), leverage 2 (0.30), drawdown 25% (7.19%), 6 open positions (2), 20 daily trades (0), min notional 5,000 IDR.

## Risk — validation integrity (one)
- Four records have `validation.result: "pass"` yet also carry a nested `validation.refused` and a `demotedAt`:
  - `XLE-trend-fast10-slow20`: OOS Sharpe -0.75 vs floor 0.5; demotedAt 1794261521858.
  - `XOM-trend-fast15-slow20`: OOS Sharpe -0.10 vs floor 0.5; demotedAt 1794468977279.
  - `XOM-trend-fast10-slow40`: OOS Sharpe 0.32 vs floor 0.5 and 24 trades vs floor 30; demotedAt 1794261521872.
  - `JPM-mean_reversion-entry1-5-period10`: Sharpe 0.55 vs floor 1; demotedAt 1794977870840.
- Top-level `demotions: []`, `refusals: []` and `refusalCount: 0` disagree with those nested refusals; promotion state is unreliable.

## Opportunity — research only, not a trade
- AAPL +1.90% 1d, +1.50% 20d (nasdaq, 301 bars to 2026-11-23); `AAPL-trend-fast10-slow20` measures OOS Sharpe 1.46 on 11 held-out trades, 40 trades total, max drawdown 12.37%. Desk decision: skipped (already at target).

## Action (inside mandate)
- Hold the AAPL long and GLD short at current targets and place no orders this tick (tradesToday 0, killSwitch false). Flag the four pass/refused records for desk re-measurement before any further promotion; keep all sizing under the caps above.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
