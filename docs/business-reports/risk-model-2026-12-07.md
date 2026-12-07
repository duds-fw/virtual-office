# Risk Model and Limit Review — 2026-12-07

Book: NAV 910,028.72 IDR (peak 1,000,000; drawdown 9.00%), cash 1,049,229.42, gross 139,200.70 (15.30% of NAV), leverage 0.15x, 1 open position (GLD short, 15.30% of NAV), 0 trades today, kill switch off. Four strategies promoted (GLD, IWM, AAPL, XMRUSD); only GLD on the book. Simulated capital only. Sources: risk-engine.js 194–358; business-config.js RISK 195–206; snapshot.

## Limits vs. book

| Rule (code) | Constant | Cap (IDR) | Measured | Headroom |
|---|---|---|---|---|
| max_position_pct (L251,+L337) | 0.2 | 182,005.74 | GLD 15.30% | 42,805.04 (4.70pp) |
| max_order_notional (L220) | 0.2 | 182,005.74 | no order today | 182,005.74 |
| min_notional (L229) | 5,000 | floor 5,000 | no order today; smallest opening 5,070.14 | 70.14 |
| max_gross_exposure (L265,+L343) | 1.0 | 910,028.72 | 15.30% | 770,828.02 (84.70pp) |
| max_leverage (L297) | 2.0 | 1,820,057.44 | 0.15x | 1.85x |
| max_drawdown (L195) | 0.25 | NAV floor 750,000 | 9.00% | 160,028.72 (16.00pp) |
| max_daily_loss (L205,+L353) | 0.05 | NAV floor 864,527.28 | 0.00% today | 45,501.44 |
| max_open_positions (L312) | 6 | 6 | 1 | 5 |
| max_daily_trades (L325) | 20 | 20 | 0 | 20 |

All nine retained. Only the 20% per-instrument cap is under load (GLD at 76% of it); the rest have ≥4x headroom. Drawdown rose from 6.19% (12-02) to 9.00%, still 16.00pp below the brake.

## Rules fired vs. never tested

No risk rule has ever fired: portfolio.json and portfolio.jsonl hold zero refusals and zero warnings, and the snapshot carries no warnings on any of its 37 orders. Never evidenced: max_drawdown, max_daily_loss, max_leverage, max_daily_trades, max_order_notional, max_gross_exposure, near_max_position, near_max_gross, near_daily_loss, stale_price, priceable. Only max_position_pct, max_open_positions and min_notional have been measured against real orders. approved_strategy never refused an opening (all carried a promoted strategy).

## Control gap

Checks are order-time only. Drawdown, daily loss and leverage are recomputed only inside checkOrder(), so a mark-driven breach produces no refusal or record until the desk submits an order; with 0 trades today the 9.00% drawdown is seen only by the daily mark. Drawdown has no warning (near() covers position, gross and daily loss only, L337–358), so it can reach 25% with no interim signal. peakNav advances on the daily mark; leverage uses committed notional, not gross.

## Proposed changes (proposals only; not applied)

1. Add a near_max_drawdown warning (L337–358 pattern).
2. Add a scheduled mark-to-market evaluation on the equity curve running drawdown and daily-loss checks even when tradesToday = 0, recording the result.
3. Keep all nine numeric limits unchanged.
4. Correct risk docs that still call leverage a gross alias; committed notional is the enforced basis.

No changes applied.