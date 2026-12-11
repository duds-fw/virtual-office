# Standing Execution-Book Patrol — 2026-12-12 04:31

**Task:** task_7y0wl6 (Standing execution-book patrol) | **Owner:** trader (Execution Trader — Trading Desk)
**Produced by:** orchestrator (direct; the delegation budget for this tick was spent on the risk, compliance and data-integrity lanes)
**State read:** `/home/stocks/state` — the office's live state, named by `site.json` `stateDir` and by the running service. Every figure below is read from that directory, not from a scratch state.
**Business date:** 2026-12-12 (office clock, Asia/Jakarta). **Desk last refresh:** 2026-12-11T21:14:44.959Z | **Snapshot:** 2026-12-11T21:23:54.868Z
**Capital:** 1,000,000 IDR, SIMULATED. This office is not a licensed broker, investment adviser or fund manager.

## 1. Today's execution book — empty, by decision

| Measure | Value | Cap | Status |
|---|---:|---:|---|
| Orders placed today | **0** | 20 trades/day | OK |
| Trades today | **0** | 20 | OK |
| Desk orders this run | 0 | 12 (`maxOrdersPerRun`) | OK |
| Rules evaluated | 5 | — | — |
| Refused by the risk engine | 0 | — | — |
| Kill switch | OFF | — | OK |

The desk ran on this business date (`lastSweepDate: 2026-12-12`). Its five decisions were **all skips**: two "no entry signal" (AAPL, XMRUSD) and three "already at target" (GLD, GLD-02, IWM). The book was already at the rules' targets, so no order was needed. **Nothing was blocked** — there was no request to block.

## 2. The execution book across the office's life

| Measure | Value |
|---|---:|
| Orders | 43 |
| Fills | 43 |
| Orders not filled | 0 |
| Refused by the risk engine | 0 |
| One-way notional settled | 5,412,199 IDR |
| Fees paid (20 bps one way) | 10,824.40 IDR |
| Open positions at end | 2 |

**Fill rate 43/43. Refusal rate 0.** Every order carries a `riskApproval` block with a `checkedAt` epoch, the measured NAV, the order's percentage of NAV, the post-trade gross exposure, the post-trade leverage and the trade count at check time — the pre-trade check ran before every fill, on every order, with no exception in the record.

Two fills are risk-reducing closes marked `reduceOnly: true`; a risk-reducing order is never blocked by the risk engine, and it was not blocked here.

## 3. Order history

| Date (UTC) | Symbol | Side | Notional (IDR) | Reason |
|---|---|---|---:|---|
| 2026-11-01 | XLE, XOM, GLD, NVDA | buy, buy, **sell**, buy | 150,000 each | target weight ±1.00 (first book) |
| 2026-11-03 | GLD | buy, sell | 152,374 + 147,336 | sign flip: long → short |
| 2026-11-05 | GLD | buy, sell | 151,694 + 143,870 | sign flip: long → short |
| 2026-11-07 | XLE, IWM | sell | 139,344, 141,938 | target weight changed sign |
| 2026-11-09 | AAPL | buy | 141,313 | target weight +1.00 |
| 2026-11-12 | AAPL | sell, buy | 147,394 + 140,847 | sign flip |
| 2026-11-13 | NVDA, GLD | sell, buy | 135,009, 141,401 | **orphan exit** — the rule behind the position was no longer promoted |
| 2026-11-14 → 11-21 | XOM, IWM, GLD, XMRUSD | mixed | 135,833 – 148,175 | targets, sign flips, orphan exits |
| 2026-11-24 | GLD | sell | 5,070 | target weight −1.00 (trim, above the 5,000 IDR floor) |
| 2026-11-28 → 11-29 | XMRUSD | buy, sell | 139,969 + 148,175 | target then orphan exit |
| 2026-12-03, 12-05 | GLD | buy, sell ×2 | ~146,000 + ~140,000 each | sign flips |
| 2026-12-09 → 12-10 | AAPL, GLD | buy/sell | 136,653 – 141,282 | target and sign flip |
| 2026-12-11 | GLD, IWM | sell, buy | 6,281 + 136,734 | trim to target, open IWM long |

**Three observations the execution desk owns.**

1. **Sign flips are the desk's normal work, and they cost two orders each.** A change of side is closed and reopened (`business-desk.js` `trade()`, the "target weight changed sign" branch): 9 of the 43 orders are the closing legs of 9 sign flips. Each flip moves roughly 270,000 IDR of notional and pays about 550 IDR of fees — twice — for a single position change. That is the design working, but it is where the fee line comes from.
2. **The orphan-exit path works.** Three positions were closed with the reason "orphan exit: strategy … is not promoted" — the desk correctly refused to leave a position standing behind a rule that had lost its promoted status. This is the rule "no order opens risk unless a promoted strategy stands behind it" working in reverse, and it is the only mechanism in the office that closes risk on a rule's death.
3. **The 2026-11-24 trim of 5,070 IDR** sits just above the 5,000 IDR notional floor (`minNotionalIdr`). Below that floor the desk declines to trade, so the floor is what stopped a rounding-dominated order. It is working as intended.

## 4. Finding — the churn the two GLD rules can cause

The desk keeps **one position per symbol**. Each rule computes a target weight and takes the difference from the current position, so a second promoted rule on the same symbol is measured against the first rule's position rather than added to it.

The two promoted GLD rules differ only in threshold (0 and 0.02). The momentum rule returns `+1` when the 30-bar return is above the threshold and `0` when it is inside it, so the two rules **disagree whenever the 30-bar return lands in (−0.02, +0.02]** — one wants a position, the other wants to be flat.

In that band the desk executes, in order: close the short, open a +15% long, then close that long. **Two to three orders, a full round trip of about 273,000 IDR of notional, about 547 IDR of fees, and the day ends flat.** Measured on the cached GLD series (313 bars), **16 of 283 bars (5.7%)** sit in that band.

**It has not fired.** Every GLD order on record is a single-rule sign flip of `threshold0` ("target weight changed sign" then "target weight −1.00"); `threshold0-02` was only promoted on this cycle. This is a forward cost, not an incurred one.

**No risk limit is at stake.** One position per symbol caps the desk at 15% on an instrument against the 20% cap, and every order in the band would still pass the risk engine. The defect is cost and coherence, not exposure.

## 5. Execution quality summary

| Measure | Value | Assessment |
|---|---:|---|
| Fill rate | 43/43 (100%) | Every order filled; no partial fills, no rejects. |
| Risk approval coverage | 43/43 | Every order carries a pre-trade approval with measured values. |
| Refusals | 0 | The refusal path is exercised by the test suite, not by production. |
| Order sizes | 5,070 – 152,374 IDR | All above the 5,000 floor; largest 15.58% of NAV, inside the 20% cap. |
| Fee rate | 20 bps one way | Fixed in `business-config.js` `costs.oneWayBps`. |
| Fees vs realised loss | 10,824.40 vs −83,470.68 | Fees are **11.8%** of the realised loss. Turnover is the cheapest lever the desk has. |

## 6. Recommendation

Hold. The desk is disciplined — every order risk-approved before it was sent, every fill complete, no refusals to disclose, no orphans left standing behind dead rules. The one thing the desk should watch is the GLD band: when the 30-bar return enters (−0.02, +0.02], expect two or three GLD orders in one run with the book ending flat, and report the fee it costs rather than letting it pass as normal turnover.
