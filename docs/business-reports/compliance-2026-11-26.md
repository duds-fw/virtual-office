# Compliance and Policy Check — 2026-11-26

- Task: task_1oiz3j — Compliance and policy check (Promotion phase, broker_dealer_compliance).
- Source: `state/business-snapshot.json`, `generatedAt` 1795651330065 (2026-11-26T00:02:10.065Z / 07:02 office local). Office clock is UTC+7.
- Read-only check. Nothing under `state/` was modified; no order was placed, described or promoted.
- **Acceptance note (orchestrator):** every count, id, notional and verdict in this report was re-verified against `state/business-snapshot.json`, `state/portfolio.jsonl` and the strategy register before acceptance. Two figures were corrected on that pass: the side on the GLD orphan exit `ord_mwe95qfj003` (a buy that bought back the short, not a sell) and the one-order limit row, which had paired the largest order's notional with the largest risk-opening order's percentage. No other claim changed.

## Orders placed today (2026-11-26)

- **None. Count: 0.** No order was placed today, so no order carries a risk approval today.
- The newest order in the ledger is `ord_mwu2xtwj001` (GLD sell, 5,070.14 IDR), `createdAt` 1795487567779 = 2026-11-24T02:32:47.779Z; its fill `fil_mwu2xtwj002` is the same instant. Nothing has been placed since.
- The ledger holds **28 orders and 28 fills in total**. The snapshot keeps the last 30 of each, so 28 is the whole ledger, not a truncation. Every one of the 28 carries a `riskApproval` with `warnings: []`.
- The risk engine's own counter agrees: `risk.tradesToday` = **0** (limit 20).
- The desk ran today and placed nothing: 6 decisions, all `skipped` — XOM-trend-fast10-slow30 (no entry signal), GLD-momentum-lookback30-threshold0 (already at target), IWM-mean_reversion-entry1-5-period10 (no entry signal), AAPL-trend-fast10-slow20 (already at target), XMRUSD-mean_reversion-entry2-period30 (no entry signal), GLD-momentum-lookback30-threshold0-02 (already at target).

## Orders refused

- **None. `.refusals` = `[]` and `.refusalCount` = 0.** No order was refused, by any rule, today or in the ledger's history: the risk engine's refusal record has never fired and all 28 orders are `filled`.
- Refusals that did occur today are **strategy-validation** refusals (promotion criteria, not order rules), 5, each recorded in the strategy register and reported, not hidden:
  - XLE-trend-fast10-slow20 — out-of-sample sharpe -0.97 is below 0.5
  - XOM-trend-fast15-slow20 — out-of-sample sharpe -0.24 is below 0.5
  - XOM-trend-fast10-slow40 — out-of-sample sharpe 0.40 is below 0.5; 24 trades is below 30
  - JPM-mean_reversion-entry1-5-period10 — sharpe 0.55 is below 1
  - CL-mean_reversion-entry1-period10 — 9 out-of-sample trades is below 10 (demoted 1795642971681 = 2026-11-25T21:42:51Z / 2026-11-26 04:42 office local, reason "promotion refused: 9 out-of-sample trades is below 10")

## Risk opened without a promoted strategy

- **Count: 0.** No order in the ledger opened risk without a promoted strategy standing behind it. Three independent legs support this:
  1. **The rule refuses it.** `risk-engine.js:144-156`: an order that opens risk must name a strategy that is in the promoted list; otherwise the `approved_strategy` violation refuses the order, and the refusal is written to the ledger (`risk-engine.js:310-318`). No agent can mark its own order approved.
  2. **The desk never asks an unpromoted strategy to trade.** `business-desk.js:893-894` skips any strategy whose status is not `promoted`; the orphan-exit path (`business-desk.js:844`) only ever reduces.
  3. **The refusal ledger is empty** while all 28 orders are `filled`. An unbacked opening would have been refused and recorded.
- Of the 17 risk-opening orders (`measured.reduceOnly` null/false), exactly one carries the promotion evidence in its own record: `ord_mwu2xtwj001` — `riskApproval.backingStrategy` = GLD-momentum-lookback30-threshold0, `promotedAt` 1795154863611, `promotedBy` out-of-sample-validation, with matching top-level `strategyId` / `strategyPromotedAt`. The other 16 name their promoted strategy in the reason; the promotion and demotion stamps in the strategy register confirm it stood at placement time.
- **Correction to a prior patrol.** `standing-compliance-2026-11-24-1752.md` called `ord_mwg5m68m001` (XOM buy, 150,000 IDR) "the sole unbacked opening". It was backed: XOM-trend-fast30-slow40 was created 1794645536237 and promoted 1794645536239 — 39 ms before the order at 1794645536278. It was demoted by desk-remeasurement at 1794889407125 (fresh measurement no longer cleared the criteria: out-of-sample sharpe 0.21 below 0.5) and the position was closed 47 ms later by the reduce-only orphan exit `ord_mwk6t684001`. The patrol's supporting claim, "zero promotions-ledger entries", does not hold: the promotions ledger is a rolling window of the last 50 events (`business-desk.js:1044-1067`), every entry of it from 2026-11-25T21:xxZ onward, so it holds no entry for any earlier promotion whether promoted or not.

## Risk-reducing orders

- **None blocked.** 11 of the 28 orders are reduce-only exits (`measured.reduceOnly: true`) and all 11 filled. That includes the 4 orphan exits that closed positions whose strategies had lost promoted standing: `ord_mwq1q9c9009` (IWM sell, 135,833.29 IDR), `ord_mwk6t684001` (XOM sell, 137,832.88 IDR), `ord_mwe95qfj003` (GLD **buy** 141,400.98 IDR, buying back the short), `ord_mwe95qen001` (NVDA sell, 135,009.24 IDR).
- The engine exempts a reduction from every new-risk limit: drawdown, daily loss, one-order notional and the 5,000 IDR floor are skipped when `reduces` is true (`risk-engine.js:159, 183, 195`), and `portfolio.js:350` does not apply the notional floor to a reduction. No refusal exists against any of them.

## Hard limits at the end of the day (measured vs limit)

| Limit | Measured 2026-11-26 | Limit | Status |
|---|---|---|---|
| One instrument | 15.07% of NAV (AAPL 140,646.18; GLD 140,661.28) | 20% | clear |
| Whole book | 30.14% of NAV (gross 281,307.46 / NAV 933,396.19) | 100% | clear |
| Leverage | 0.30x | 2x | clear |
| Drawdown | 6.66% (peak NAV 1,000,000 → 933,396.19) | 25% | clear |
| Daily loss | **+0.57%** — a gain, not a loss (NAV 933,396.19 vs 928,144.25 at 2026-11-25T00:02:09.878Z, the office's own 24-hour measure) | 5% | clear |
| Open positions | 2 (AAPL long, GLD short) | 6 | clear |
| Trades a day | 0 | 20 | clear |
| One order | 15.01% of NAV — the largest risk-opening order `ord_mvy7m2pa007` (NVDA buy, 150,000.00 IDR) against the 999,100.00 IDR NAV at its check. The largest order by notional is `ord_mw0eheuq001` (GLD buy, 152,374.02 IDR = 15.51% of its then-NAV 982,240.37); it is a reduce-only exit, and reductions are exempt from the notional cap | 20% | clear |

Kill switch off. Worst values anywhere in the ledger stay inside the same limits: post-trade gross/leverage 74.96%, post-trade open positions 5, worst daily change -4.85%. Every approval in the ledger carries `warnings: []`; no order was approved against a limit it exceeded and no limit was proposed looser.

## Boundaries

- **Live trading OFF.** `mandate.boundaries.liveTrading = false`; the broker path is unreachable while it is false (`portfolio.js:405-413`). No order in the ledger carries `brokerId` or `brokerMode` — nothing was routed to a broker. All 28 fills are synthetic, priced from the office's own feed.
- **Real capital OFF.** `realCapital = false`. The book is 1,000,000 IDR of simulated capital; the realised P&L of -63,738.22 IDR and fees of 6,919.48 IDR are simulation figures. The office holds no key, no custody and no client funds.
- **External publishing OFF.** `externalPublishing = false`. Nothing in today's record publishes anything: no order, no fill, 6 skipped desk decisions. (The only standing publication authorisation on record is D13 — the Monero revenue offer on the owner's channels — which belongs to the office's service business, not to this trading desk, and carries no trading claim.)
- **No breach appears in the day's record.** This office is **not a licensed broker, investment adviser or fund manager**, and it does not present itself as one; the mandate states that in terms, the daily digest prints the three boundaries, and nothing in today's record claims otherwise.

## Gaps found

1. **The promotion evidence is missing from 26 of the 28 order records.** Only `ord_mwu2xtwj001` and `ord_mwn41qbt001` carry `riskApproval.backingStrategy` / `strategyId` / `strategyPromotedAt`; 16 of the 17 risk-opening orders and 10 of the 11 exits have only the free-text `reason` for the link to a strategy. The engine's own contract (`risk-engine.js:75-84`) is that the approval travels with the order "so the order can be audited against the promotion without a free-text reason". For those 26, the audit trail rests on that reason plus a register whose stamps are overwritten.
2. **`promotedAt` is not a historical log — it is overwritten on every re-promotion.** XOM-trend-fast10-slow30's `promotedAt` is today's 1795651329833 although its earlier promotion stood from 2026-11-04; the same is true of the other three strategies re-promoted in today's cycle. The register therefore cannot answer "was this strategy promoted when that order was placed" on its own.
3. **The demotion ledger is incomplete: 11 strategies carry a `demotedAt`, `.demotions` holds 1.** Ten demotions are missing from the ledger, including the wave of 7 that ran at 1794261521858-1873 (2026-11-11) and the 2026-11-17 (1794889407125), 11-18 (1794977870840) and 11-21 (1795243670044) demotions.
4. **The promotions ledger is a rolling 50-entry window of a repeated re-promotion loop.** It holds 50 events for only 4 strategies, cycling every 10 minutes between 2026-11-25T21:xxZ and 2026-11-26T00:02Z. It covers no order in the ledger, so it can neither confirm nor refute backing for any of the 28.
5. **Refusals live in two unlinked ledgers.** `.refusals` / `.refusalCount` (0 and `[]`) record only risk-engine order refusals, so the snapshot alone does not show that 5 strategy validations were refused today. The refusals are reported, but not in the place a reader of the snapshot looks.

Checked and found clean, with no gap: no order placed today; no order refused; no risk opened without promoted backing; no risk-reducing order blocked; every hard limit inside its ceiling at the end of the day and at every approval in the ledger; live trading, real capital and external publishing all off, with no broker routing and no publication in the day's record; no claim of a licensed broker, adviser or fund-manager status anywhere in the record.
