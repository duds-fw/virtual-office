# Standing Positions — 2026-12-09 20:52

Patrol between scheduled intakes. Source: `/home/stocks/state/business-snapshot.json` (generated 1796820738049).

## Account

| Metric | Value |
|---|---|
| NAV | 910,745.92 IDR |
| Cash | 912,303.23 IDR |
| Gross exposure | 274,863.08 IDR |
| Leverage | 0.30x |
| Drawdown | 8.93% |
| Open positions | 2 |
| Realized PnL | -80,532.42 IDR |

## Open positions

| Symbol | Market | Side | Units | Avg price (IDR) | Last price (IDR) | Value (IDR) | Unrealised PnL (IDR) | Backing strategy | Strategy status |
|---|---|---|---|---|---|---|---|---|---|
| GLD | etfs | sell (short) | 0.0217993 | 6,385,572.37 | 6,340,134.78 | 138,210.20 | +990.51 | GLD-momentum-lookback30-threshold0 | promoted |
| AAPL | equities | buy (long) | 0.0209789 | 6,513,811.90 | 6,513,811.90 | 136,652.88 | 0.00 | AAPL-trend-fast10-slow20 | promoted |

## Patrol decision

**Nothing to close.** Both open positions are at target weight per their promoted backing strategies (desk decisions: GLD "already at target", AAPL "already at target"). Each has a live promoted strategy and no orphan-exit condition. GLD carries a small unrealised gain (+990.51 IDR); AAPL is flat (just filled).

No position lacks a promoted backing strategy, so no orphan exits are warranted. Previously exited XMRUSD (orphan exit, ord_mxbb9tmy001) is already flat and not in the book.

Risk limits not breached (drawdown 8.93% vs 25% ceiling; leverage 0.30x vs 2.0x; 2 positions vs 6 max). Kill switch off.

## Action

None. Hold GLD short and AAPL long into the next scheduled intake.