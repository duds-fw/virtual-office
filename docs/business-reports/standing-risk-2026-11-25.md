# Standing risk patrol — 2026-11-25

**Source:** `/home/stocks/state/business-snapshot.json` and `node risk-engine.js report` (book date 2026-11-24, NAV 928,144.2502530223 IDR). Read-only patrol: no state file was changed, no order placed, no live trading.

## Verdict: CLEAR — no limit binding

| Limit | Observed | Cap | Headroom |
|---|---:|---:|---:|
| Largest position (AAPL long) | 14.93% of NAV | 20% | 5.07 pp |
| Largest position (GLD short) | 15.50% of NAV | 20% | 4.50 pp |
| Whole book gross | 30.44% of NAV | 100% | 69.56 pp |
| Leverage | 0.304× | 2× | 1.696× |
| Drawdown | 7.19% | 25% | 17.81 pp |
| Daily loss | 0.19% | 5% | 4.81 pp |
| Open positions | 2 | 6 | 4 |
| Trades today | 0 | 20 | 20 |
| Per-order notional | n/a (no orders) | 20% of NAV | — |

Kill switch: **off**. Cash 933,411.2827094197 IDR; net exposure −5,267.032456397457 IDR; gross 282,488.5695660438 IDR. Positions: AAPL buy 0.02179093985297899 units (138,610.76855482318 IDR), GLD sell 0.023709775007278763 units (143,877.80101122064 IDR). Seven promoted strategies stand behind risk-opening orders; none was used to open risk today.

## Notes

* Daily change is −0.19%, within the 5% daily-loss limit; the larger 7.19% drawdown is measured from peak NAV and remains well inside the 25% cap.
* The closest binding constraint is the 20% single-instrument cap on GLD short (4.50 pp of headroom); any new order must still pass the deterministic pre-trade check and be sized from NAV.
* This patrol reports state only. No order, promotion, retirement or owner decision is requested. Simulated book only; live trading and real capital remain off.
