# Compliance and Policy Check — 2026-11-11

- Task: task_3x3vup — Compliance and policy check (Promotion phase, broker_dealer_compliance).
- Scope: this office against its own rules (docs/agency-decisions.md) and its own mandate.

## Orders

- Orders placed today (2026-11-11): none. The desk run for today placed 0 orders and refused 0;
  the order ledger holds 15 orders, all `filled`, dated 2026-11-01 through 2026-11-09 — none from today.
- Every order in the ledger carries a risk approval with no warnings and inside the limits in force
  (order notional at or under 20% of NAV; post-trade gross at or under 100% of NAV; post-trade leverage
  at or under 2x; open positions at or under 6; daily trades at or under 20).

## Orders refused

- None refused at placement today (desk run: 0 placed, 0 refused). Refusals that did occur on candidate
  strategies are recorded below and were reported, not hidden.

## Risk opened without a promoted strategy

- No order placed today opened risk. Orders that did place were either risk-reducing (`reduceOnly`, which
  the risk engine never blocks) or carried a promoted strategy behind them (AAPL-trend-fast10-slow20 buy —
  promoted; IWM-mean_reversion-entry1-5-period10 buy — promoted).

## Strategy decisions refused (reported, not hidden)

- The desk refused 4 candidate strategy decisions today: XLE-trend-fast10-slow20 (out-of-sample Sharpe
  -0.07 below the 0.5 floor), XOM-trend-fast10-slow30 (out-of-sample Sharpe -0.20 below the 0.5 floor),
  XOM-trend-fast10-slow40 (out-of-sample Sharpe -0.03 below the 0.5 floor; 23 in-sample trades below the
  30 floor), XOM-trend-fast15-slow20 (out-of-sample Sharpe 0.36 below the 0.5 floor). These were refused at
  the desk's re-measurement and are findings, not silent skips.

## Open positions vs promoted standing

- Open positions XOM, NVDA and GLD stand against strategies that lost promoted standing at re-measurement.
  A demotion withdraws the right to open new risk; it does not close an open position, and the risk engine
  still allows reductions. This is the strategic owner decision still pending (dec_eir9o).

## Risk state in force

- Drawdown 6.5% (limit 25%), gross 60.4% of NAV (limit 100%), leverage 0.60x (limit 2x), daily change -0.74%
  (limit 5% daily loss), daily trades today 0/20, kill switch off.

## Mandate boundary

- This office is not a licensed broker, investment adviser or fund manager and does not present itself as
  one. Live trading, real capital and external publishing are OFF.

## Verdict

- No order placed today; none refused; no risk opened without a promoted strategy today; limits unchanged;
  refusals and findings reported, none hidden. The office's own rules were applied and no rule was bypassed.
