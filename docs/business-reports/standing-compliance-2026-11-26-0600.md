# Standing compliance patrol - 2026-11-26 06:00
Task `task_bte1ar` / phase Review / owner Broker-Dealer Compliance (bdc)
Source `/home/stocks/state/business-snapshot.json`: date 2026-11-26, generatedAt 1795643529891 (04:52 UTC+7)

## Findings
- Currency IDR: all amounts IDR; fill `currency: USD` is the instrument price; capital 1,000,000 IDR simulated. CLEAR
- Live trading OFF / real capital OFF / publishing OFF: no switch in the file; only two strategy notes cite `paper_only`. not evidenced
- Open positions ≤ 6: 2 open now, max 5 at any risk check. CLEAR
- Trades per day ≤ 20: `tradesToday` 0 now, max 3 at any check; at most 4 orders per calendar day. CLEAR
- One order ≤ 20% NAV: max `orderPctOfNav` 15.01%. CLEAR
- One instrument ≤ 20% NAV: max 15.01%; now AAPL 15.07%, GLD 15.07%. CLEAR
- Whole book ≤ 100% NAV: max `postGrossPctOfNav` 74.96%; now 30.14%. CLEAR
- Leverage ≤ 2x: max `postLeverage` 0.75x; now 0.30x. CLEAR
- Drawdown ≤ 25%: `drawdownPct` 6.66%. CLEAR
- Day may not lose 5%: worst `dailyChangePct` -4.85%, 0.15pp of headroom. REVIEW
- Promoted strategy behind each risk-opening order: of 19 non-reduce-only orders, 7 match a promotion recorded at or before the order, 12 do not. REVIEW
- Risk-reducing orders never blocked: all 9 `reduceOnly` orders filled, incl. 5 orphan exits. CLEAR
- Refusals and rejections visible: `refusals` [], `refusalCount` 0, no rejected order. CLEAR

## Orders, fills, refusals
- 28 orders, 28 fills, 1:1 by order id; all `filled`; 2 open positions; 16 strategies, 6 promoted.
- Newest ord_mwu2xtwj001: GLD sell, 5,070.14 IDR, 2026-11-24, backingStrategy GLD-momentum (promoted 2026-11-20).
- Next ord_mwq1q9c9009: IWM sell, 135,833.29 IDR, 2026-11-21, reduceOnly exit.
- No refusals and no rejections; the risk engine refused nothing and raised no warning on any order.

## For the owner's eye
- ord_mvy7m2kv001 (XLE buy, 2026-11-03) opened 15% of NAV two days before XLE-trend-fast10-slow20's first recorded promotion (2026-11-05); ord_mvy7m2mj003 (XOM buy, 2026-11-03) shows only a 2026-11-09 demotion and a 2026-11-26 promotion.
- 26 of 28 orders carry no `backingStrategy` block, so promotion-at-trade cannot be shown for them.
- The one refused promotion is logged as a demotion (CL-mean_reversion-entry1-period10, 2026-11-26), not in `refusals`.

## Verdict
FINDINGS - all quantitative limits sit inside their hard caps, but the record neither evidences the boundary switches nor a promoted strategy behind every risk-opening order.

## Orchestrator verification (this tick)

The promotion-at-trade REVIEW item was re-checked against the record before
acceptance. It stands as a **record-retention gap**, not as evidence of an
unbacked order:

- The evidence is **nested, not absent**: every order carries
  `riskApproval.backingStrategy` (`id`, `promotedAt`, `promotedBy`). The newest
  risk-opening order `ord_mwu2xtwj001` (GLD sell, 2026-11-24) shows backing
  `GLD-momentum-lookback30-threshold0`, promoted 2026-11-20 by
  `out-of-sample-validation` - the promotion precedes the order. The live
  control (risk-engine.js stamps the backing at check time and refuses a
  risk-opening order that has no promoted strategy behind it) is therefore
  demonstrably working.
- 16 of the 17 risk-opening orders predate the `backingStrategy` /
  `strategyId` stamping and carry none of it, so nothing can be audited on
  their behalf.
- The snapshot's `promotions` history holds 50 records, all written between
  2026-11-25 20:22 and 22:02 - it is rotated. "No promotion recorded at or
  before the order" is therefore not usable as evidence for orders placed
  before that window.
- Conclusion: no unbacked order is proven. What is missing is the promotion
  and order-linking history needed to audit the older book. To schedule:
  retain the promotion history instead of rotating it, so a future audit can
  prove promotion-at-trade for every risk-opening order.

Other items stand unchanged: every quantitative limit is inside its cap, the
worst observed daily change -4.85% against the -5% daily-loss cap (0.15pp
headroom) is the tightest margin in the book, and the boundary switches (live
trading / real capital / publishing) remain not evidenced by the state file.
