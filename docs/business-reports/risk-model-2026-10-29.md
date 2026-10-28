# Risk Model and Limit Review — 2026-10-29

Risk review of `risk-engine.js` and config RISK against the 29 Oct snapshot. Book: NAV 1,146,976.29 IDR, gross 649,438.52 IDR (56.62%), leverage 0.566x, drawdown 0.00%, 3 positions, 4 trades today, kill switch off.

## Limits vs. book

| Limit | Current | Call |
|---|---:|---|
| maxPositionPct 20% | JPM 26.61%, XLE 15.00%, XOM 15.00% | Kept, but JPM exceeds by drift |
| maxGrossExposurePct 100% | 56.62% | Kept |
| maxLeverage 2.0x | 0.566x | Dead alias of gross cap |
| maxDrawdownPct 25% | 0.00% (peak 1,146,976.29) | Kept; strategy worst case 22.66% |
| maxDailyLossPct 5% | 0.00% | Kept |
| maxOpenPositions 6 | 3 | Kept |
| maxDailyTrades 20 | 4 | Kept |
| minNotionalIdr 5,000 | smallest fill 99,355.42 | Kept |
| maxOrderNotionalPct 20% | fills 15.0% or less | Kept |
| kill switch | off | Kept |

No limit should be loosened. The desk targets 15% per name, so the 20% single-name/order caps leave 5 points; gross holds at 56.6% against a 90% six-name target; open positions (6) and daily trades (20) exceed desk maxima. Drawdown 25% still matches the only promoted automated strategy's 22.66% backtested worst case.

## Rules fired vs. never tested

No risk rule has fired in the live book; all four fills show `riskApproval.violations: []`. The recent XOM refusal is data-integrity, not risk. The harness exercises `approved_strategy`, `max_order_notional`, `min_notional`, `max_position_pct`, `max_open_positions`, `max_drawdown`, `kill_switch`. Four rules have never fired and have no test: `max_daily_loss`, `max_daily_trades`, `max_gross_exposure`, `max_leverage`. Neither warning (`near_max_position`, `near_max_gross`) has ever emitted: 15% sits at 75% of the 20% cap, below the 80% threshold. Coverage gap, not proof of safety.

## Control gaps

1. Concentration drift. `max_position_pct` is enforced only at order time. JPM entered at 8% of NAV is now 26.61%; it exceeds the cap with no order, warning or block.
2. Dead leverage guard. `maxLeverage` equals gross exposure at the 1.0 cap, so it never fires first.
3. Warnings are unreachable on normal entries at the 80% threshold.
4. `peakNav` advances only on daily `markToMarket`, so intraday drawdown can be understated.

## Proposed changes (not implemented)

- Add a mark-to-market concentration guard that refuses or trims any position above `maxPositionPct`, and warns above 15%.
- Document or remove `maxLeverage` as an alias; raising real leverage needs an owner decision.
- Recalibrate warning thresholds to trip during normal operation and add tests for the four untested rules.
- Advance `peakNav` on each mark and add an intraday mark.
- Trim JPM to 20% rather than raise the cap; the gain that created the breach can reverse.

Date: 2026-10-29.
Sources: `/home/stocks/virtual-office/risk-engine.js`, `/home/stocks/virtual-office/business-config.js`, `/home/stocks/state/business-snapshot.json`.
