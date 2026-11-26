# Standing compliance patrol — 2026-11-26 19:13 (office clock)

**Verdict: NOTES — zero refusals, zero orders today, all enforced limits respected; historical promotion-at-execution evidence is incomplete and must not be treated as proven clean.**

## Refusals and orders worth noting
- `refusals` is empty and `refusalCount: 0` — no order was refused, and there are no refusal reasons to review.
- The two "promotion refused" records are QA demotions, not order refusals: `XOM-trend-fast10-slow30` (OOS Sharpe 0.31 < 0.5) and `CL-mean_reversion-entry1-period10` (9 OOS trades < 10).
- Notable orders (all 28 recorded orders are `filled`): `ord_mwu2xtwj001`, 2026-11-24 GLD short add (1.00 target, approved with backing strategy); `ord_mwq1q9c9009`, 2026-11-22 IWM "orphan exit" close of an unpromoted strategy. No order was placed today; newest `createdAt` is 2026-11-24.

## Daily cap and strategy decisions
- Orders placed today: 0; `risk.tradesToday: 0` — inside the enforced 20 trades/day cap.
- Today's five decisions were all `skipped` ("already at target" / "no entry signal"), for GLD-momentum, IWM, AAPL-trend, XMRUSD and GLD-02. No new risk was opened between intakes.

## Risk-engine approval on recorded orders
- Every recorded order carries a `riskApproval` with `warnings: []` and measured order notional, NAV, post-order position/gross/leverage, post-order open positions and trades used. No missing approval, no warning recorded.
- Gap: the 11 `reduceOnly: true` exits omit `orderPctOfNav` and `dailyChangePct` from `measured`, so share-of-NAV at execution is not recorded for those closes.

## Promotion / exit discipline
- Only 2 of 28 orders record `riskApproval.backingStrategy` with `strategyId` + `strategyPromotedAt` (one GLD sell, one IWM reversal). The other 26 name a strategy in `reason` but carry no promotion proof; 16 of the 17 non-reduce-only (risk-opening) orders have no recorded promotion evidence. No order is affirmatively recorded as opening risk without a promoted strategy, but this cannot be fully verified from the snapshot.
- Risk-reducing orders were never blocked: all 11 `reduceOnly: true` exits filled, including four "orphan exit: strategy ... is not promoted" closes (IWM, XOM-trend-fast30-slow40, GLD, NVDA). Refusal count stays zero.
- No exit order references either demoted/lost strategy (`XOM-trend-fast10-slow30`, `CL-mean_reversion-entry1-period10`); no recorded exit was taken specifically for a lost strategy. Flag if policy requires one.
- Current positions AAPL (long) and GLD (short) both map to promoted strategies, so no unbacked risk is open now.

## Enforced limits and boundaries
- Limits enforced in code: one instrument 20% of NAV, whole book 100% of NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 open positions, 20 trades/day, one order 20% of NAV.
- Current: NAV 933,129.87 IDR, gross 284,509.04 IDR (30.5% of NAV), leverage 0.305x, drawdown 6.69%, 2 open positions, each ~15.2% of NAV; kill switch off. All within the enforced limits.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF. The company is not a licensed broker or adviser.
