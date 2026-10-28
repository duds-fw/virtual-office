# Execution Review — 2026-10-29

Source: `/home/stocks/state/business-snapshot.json`; limits from `/home/stocks/virtual-office/business-config.js` (RISK, TRADING). NAV 1,146,976.29 IDR; cash 497,537.77; gross 649,438.52; leverage 0.57x; drawdown 0.00%; 4 trades taken (limit 20); open positions 3 (limit 6).

## Trades executed (all filled)

| Order | Instrument | Side | Size (% of NAV) | Promoted strategy | Reason |
|---|---|---|---:|---|---|
| `ord_mvsew86v015` (office) | JPM (equities) | buy | 8.00% (at 1,000,000 NAV); now 26.61% of current NAV | none — office harness fill | `harness` |
| `ord_mvsew8ai017` (desk) | XLE (etfs) | buy | 15.00% (at 999,840 NAV) | `desk_promoted` (XLE momentum 20/0, promoted status, null promotion metadata) | `desk_promoted: target weight 1.00` |
| `ord_mvseyver001` (desk) | XLE (etfs) | buy | 8.66% (at 1,147,519 NAV); blended lot now 15.01% of NAV | `desk_promoted` | `desk_promoted: target weight 1.00` |
| `ord_mvseyvfn003` (desk) | XOM (equities) | buy | 15.00% (at 1,147,320 NAV); now 15.01% of NAV | `XOM-trend-fast10-slow30` (validated by QA, Sharpe 1.55, max drawdown 22.66%) | `XOM-trend-fast10-slow30: target weight 1.00` |

Current book against limits: JPM 305,182.74 IDR (26.61% — above the 20% single-name cap by 6.61 pp, created by appreciation, not by an order that failed at execution), XOM 172,127.89 (15.01%), XLE 172,127.89 (15.01%); gross 649,438.52 (56.62% of a 100% cap), leverage 0.57x of 2.0x, 3 of 6 positions. Every order carried an empty `warnings` list and a measured `orderPctOfNav` at or under the 20% order cap and 5% daily-loss / 25% drawdown guards were not triggered. No order was refused by the risk engine this week; data integrity reported no gaps.

## Week ahead

- Hold XOM on the promoted 10/30 trend signal (target weight 1.00); close only on a fast-below-slow cross, a forward drawdown above 20% or a six-month forward Sharpe below 0.5. Drawdown headroom is thin at 2.34 points.
- Hold XLE on `desk_promoted` momentum, but do not increase it until QA holds an evidence pack; the XLE lot is down 77,203.53 IDR (~45% of its value), which is mark-to-market and not by itself a falsification.
- Resolve JPM: it is an orphan with no promoted strategy, no thesis and no automated exit. Either attach/document an exit rule or trim ~0.0124 units (75,788 IDR) to bring it inside the 20% cap.
- Advance GLD momentum (lookback 30, threshold 0) through full QA validation as the next promotion candidate; it needs roughly 172,000 IDR, about one-third of cash, and leaves leverage below 1.0. Retire `strat_test_good` (null, unexecutable) and `proposed` (unbelievable Sharpe 5.00, evidence stub) so they cannot claim capital. Test parameter stability across the 17 passing XOM/XLE trend variants before trusting 10/30, and audit promoted entries that lack metrics or validation.

## What would change it

- A validated GLD promotion and/or a JPM trim would fund new exposure without breaching the 20% name or 25% drawdown limits.
- An XLE momentum reversal (target weight to 0) closes that 15% lot; an XOM fast-cross closes the other 15%; neither requires owner approval to execute.
- Retirements of unvalidated promoted entries shrink the claimed book but release no capital. Kill switch off, open positions and daily-trade headroom (3 and 4 of 6/20) leave room for one new 15% position this week; a second would need a trim first.
- A bad week on XOM beyond its 22.66% validated worst case, or any daily loss above 5% of NAV, suspends new risk until the owner reviews.