# Standing execution-book patrol — 2026-11-27 03:27

Sources: `/home/stocks/state/business-snapshot.json` (2026-11-27) after this tick's desk run;
ledger `/home/stocks/state/portfolio.json`.

**CLEAR — the execution book did not change.** 28 orders, 28 fills, every order filled, 0
refusals, 0 trades today. The newest order on record is 2.69 days old (2026-11-24 20:02 UTC), so
the desk has been idle for three sessions.

## Open positions

| Symbol | Side | Units | Price (IDR) | Value (IDR) | % of NAV | Unrealised (IDR) | Behind |
|---|---|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 6,521,692.78 | 142,113.82 | 15.23% | +1,266.44 | `AAPL-trend-fast10-slow20` |
| GLD | sell | 0.023709775007278763 | 6,005,760.45 | 142,395.23 | 15.26% | +2,521.14 | `GLD-momentum-lookback30-threshold0` |

Both sit at their promoted strategy's target weight; the desk's own decision log records
"already at target" for both. Nothing is held on a rule that has since lost its standing — every
position on the book names a strategy that is still `promoted` in the registry.

## The order ledger

| Measure | Value |
|---|---|
| Orders / fills | 28 / 28, all `status: filled` |
| Refusals | 0 (`refusalCount` 0, empty refusal ledger) |
| Order types | 28 × `market`, source `desk` |
| Sides | 15 buy, 13 sell |
| Total traded notional | 3,459,740.28 IDR |
| Fees paid | 6,919.48 IDR — exactly 20 bps of that notional |
| Largest single order | 152,374.02 IDR (GLD buy) = 15.51% of the NAV at the time |
| Strategy-backed orders | 2 (`GLD-momentum-lookback30-threshold0`, `IWM-mean_reversion-entry1-5-period10`) |
| Orders with no strategy id | 26, of which 4 are orphan exits naming the demoted strategy in the reason string |

The four orphan exits are the ledger's own audit trail of the promotion sweep: positions closed
because the rule behind them had lost its standing (IWM, XOM-trend-fast30-slow40, GLD-momentum,
NVDA-mean_reversion). Each carries a full risk-engine approval record with `reduceOnly` set, so a
risk-reducing order was never blocked.

## Two things the execution book cannot show

1. **No fill model.** Every order is a market order and every fill carries exactly one price, with
   no venue, no spread, no size and no partial fill on record. The office cannot say whether its
   own fills were realistic — 20 bps of fees is the only cost the ledger knows. That is the
   absence behind owner decision `dec_af90q`.
2. **No re-price trail.** The orders carry no quote or mid reference, so the slippage on each of
   the 28 fills cannot be measured, only assumed. A market-making simulator would give the desk a
   spread to price against.

## Execution capacity today

0 trades of the 20 permitted; 4 of 6 position slots free; the single-order line is at 15.51% of
its worst historical use. Nothing stopped the desk except the absence of an entry signal from a
promoted strategy.
