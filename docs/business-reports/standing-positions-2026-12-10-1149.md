# Standing Execution-Book Patrol — 2026-12-10 11:49

Source: `/home/stocks/state/business-snapshot.json`.

## Open positions (2)
| Symbol | Side | Note |
|---|---|---|
| GLD | sell (short) | Open per snapshot. Position-level qty/mark/pnl fields are null in snapshot; last related fills show GLD momentum flip to short (ord_mw2yqwl6007, notional ~143,870 IDR, ~15% NAV) after a reduce-only buy. |
| AAPL | buy (long) | Open per snapshot. Last fill ord_mwd8hwod005 bought 0.02179 units @ 6,463,575 IDR (~140,847 IDR, ~15% NAV) per AAPL-trend-fast10-slow20. |

## Risk / book context
- NAV 910,746 IDR, gross 274,863 IDR (30.2% NAV), leverage 0.30x, drawdown 8.93%, trades today 0/20, kill switch off.
- No rejected orders in tail. Reconciliation field null in snapshot.

## What to close
- **Nothing to close now on risk grounds.** Both positions are within single-name (<=20% NAV at entry) and gross/leverage/drawdown limits.
- **Watch:** GLD is a short against a promoted momentum signal; close/reduce if GLD momentum flips (desk will handle via reduce-only). AAPL long is trend-following; close if trend signal flips. Data-integrity is flagged suspicious for both symbols in market snapshot — confirm data before adding risk.
