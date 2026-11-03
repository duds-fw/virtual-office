# Standing Positions — 2026-11-03 18:01

Source: /home/stocks/state/business-snapshot.json (generatedAt 1793700068319)

## Account
- NAV 981,640.95 IDR (drawdown 1.84% vs 1,000,000 capital)
- Cash 693,162.61; gross 583,150.45; net 288,478.34; leverage 0.594
- Realised P&L -2,374.02; fees 1,799.42; trades today 2; open positions 4 / 6
- Kill switch OFF. Limits: maxGross 100%, maxDD 25%, maxOpen 6, maxDailyTrades 20. All within bounds.

## Open positions (4)
| Symbol | Market | Side | Units | Price IDR | Value IDR | Unrealised P&L | % of value |
| --- | --- | --- | --- | --- | --- | --- | --- |
| XLE | etfs | long | 0.1180 | 1,219,646 | 143,970.72 | -6,029.28 | -4.19% |
| XOM | equities | long | 0.0441 | 3,258,495 | 143,832.73 | -6,167.27 | -4.29% |
| NVDA | equities | long | 0.0404 | 3,664,560 | 148,010.94 | -1,989.06 | -1.34% |
| GLD | etfs | short | 0.0225 | 6,558,884 | 147,336.06 | 0.00 | 0.00% |

## Driver context
- XLE: XLE-trend-fast10-slow20 (promoted) long target 1.00. Decision: skipped (already at target). Entry 1,270,723 → 1,219,646 (-4.0%).
- XOM: XOM-trend-fast10-slow30 / XOM-trend-fast15-slow20 (promoted) long target 1.00. Decision skipped. Entry 3,398,213 → 3,258,495 (-4.1%).
- NVDA: NVDA-mean_reversion-entry1-period20 (promoted) long target 1.00. Decision skipped. Entry 3,713,807 → 3,664,560 (-1.3%).
- GLD: GLD-momentum-lookback30-threshold0 (promoted) short target -1.00. Fresh short opened today at 6,558,884 (ord_mw0ehexn003); unrealised 0.

## Recommendation — nothing to close
All four positions match promoted strategy targets; desk decisions are "skipped (already at target)", so no rebalance is owed. Leverage 0.594 < 1.0, drawdown -1.84% < 5% daily-loss guard, open 4 < 6, trades 2 < 20. No risk limit breached, no kill switch.

Close triggers to watch:
- Per-position mark-to-market worse than -8% of entry (XLE/XOM nearest).
- GLD short if momentum target flips back to 0/+1 (cover signal).
- NVDA if mean-reversion exit band hit.
- Any position whose owning strategy is demoted or invalidated (none flagged).

Action: hold; re-evaluate at next desk tick.
