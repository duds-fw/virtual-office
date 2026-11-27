# Compliance and policy check — 2026-11-27

Lane: Promotion · Task: `task_9llxk9` · Owner: bdc
Written by the orchestrator (this tick's three delegations went to reconciliation, token watch
and the cross-market scan; compliance stayed with the orchestrator because the records it
needs are the ones the office's own history holds).

**Sources, read only:** `/home/stocks/state/business-snapshot.json` (`generatedAt`
1795738930001 = 2026-11-27T00:22:10Z = 07:22:10 WIB), `/home/stocks/state/strategies.json`
(the registry and its retained history), `/home/stocks/state/business-market.json`
(`generatedAt` 1795738929989), the office's own rules in `docs/business-mandate.md` and
`docs/agency-decisions.md`, and the limits as configured in `business-config.js`
(`RISK`, lines 195–206). Nothing was traded, configured or written to state.

**The Virtual Stockbroker Company is not a licensed broker.** It holds no client accounts and
no client money, it has no member of any exchange and it routes no order to any venue. The
1,000,000 IDR it trades is simulated capital, the fills are produced by the office's own
paper simulator, and nothing in this report is regulated activity, a recommendation, or an
offer to trade. This document is an internal control record and is written to be read that
way.

## 1. Every order placed today, and the risk approval it carried

**None. The office placed no order today.**

| Window | Orders |
|---|---|
| 2026-11-27 (office date, WIB — the day began 2026-11-26T17:00Z) | 0 |
| 2026-11-27 (UTC date) | 0 |
| Newest order in the office's entire history | `ord_mwu2xtwj001`, GLD sell 5,070.14 IDR, 2026-11-24T02:32:47.779Z — **2.9 days old** |

The desk ran on its own ten-minute clock and at the 00:22:09Z cycle it skipped all five
standing rules — three "already at target" (GLD ×2, AAPL) and two "no entry signal" (IWM,
XMRUSD). No order reached the risk engine, so today's risk-approval record is empty:
`tradesToday: 0`, `refusals: []`, `refusalCount: 0`, kill switch off.

For the record, the whole of the book as it stands — 28 orders, all `status: filled`, 28
fills, one fill per order, no partials, no orphan fills:

| Date | Order | Symbol | Side | Notional IDR | Effect | `reduceOnly` | Typed strategy evidence |
|---|---|---|---|---:|---|---|---|
| 11-01 | `ord_mvy7m2kv001` | XLE | buy | 150,000.00 | opened | null | none |
| 11-01 | `ord_mvy7m2mj003` | XOM | buy | 150,000.00 | opened | null | none |
| 11-01 | `ord_mvy7m2nz005` | GLD | sell | 150,000.00 | opened | null | none |
| 11-01 | `ord_mvy7m2pa007` | NVDA | buy | 150,000.00 | opened | null | none |
| 11-03 | `ord_mw0eheuq001` | GLD | buy | 152,374.02 | closed | true | none |
| 11-03 | `ord_mw0ehexn003` | GLD | sell | 147,336.06 | opened | null | none |
| 11-04 | `ord_mw1i3kdg001` | XOM | buy | 5,383.52 | same-side add | false | none |
| 11-05 | `ord_mw2yqwjq003` | XLE | buy | 7,937.43 | same-side add | false | none |
| 11-05 | `ord_mw2yqwkb005` | GLD | buy | 151,693.69 | closed | true | none |
| 11-05 | `ord_mw2yqwl6007` | GLD | sell | 143,870.37 | opened | null | none |
| 11-06 | `ord_mw4fm4wv009` | NVDA | buy | 7,769.75 | same-side add | false | none |
| 11-06 | `ord_mw4fm4yh011` | IWM | buy | 140,302.11 | opened | null | none |
| 11-07 | `ord_mw5whdin013` | XLE | sell | 139,343.69 | closed | true | none |
| 11-07 | `ord_mw5whdjb015` | IWM | sell | 141,937.98 | closed | true | none |
| 11-09 | `ord_mw9t6cic001` | AAPL | buy | 141,312.99 | opened | null | none |
| 11-11 | `ord_mwbrmhnn001` | XOM | sell | 136,096.14 | closed | true | none |
| 11-12 | `ord_mwd8hwme003` | AAPL | sell | 147,394.27 | closed | true | none |
| 11-12 | `ord_mwd8hwod005` | AAPL | buy | 140,847.38 | opened | null | none |
| 11-13 | `ord_mwe95qen001` | NVDA | sell | 135,009.24 | closed | true | none |
| 11-13 | `ord_mwe95qfj003` | GLD | buy | 141,400.98 | closed | true | none |
| 11-14 | `ord_mwg5m68m001` | XOM | buy | 140,797.52 | opened | null | none |
| 11-17 | `ord_mwk6t684001` | XOM | sell | 137,832.88 | closed | true | none |
| 11-18 | `ord_mwlnh9en003` | IWM | buy | 140,039.13 | opened | null | none |
| 11-19 | `ord_mwn41qbt001` | IWM | sell | 140,465.24 | closed | true | `IWM-mean_reversion-entry1-5-period10`, promoted 2026-11-19T05:29 |
| 11-20 | `ord_mwokutrj005` | GLD | sell | 139,846.23 | opened | null | none |
| 11-20 | `ord_mwokutsg007` | IWM | buy | 139,846.23 | opened | null | none |
| 11-21 | `ord_mwq1q9c9009` | IWM | sell | 135,833.29 | closed | true | none |
| 11-24 | `ord_mwu2xtwj001` | GLD | sell | 5,070.14 | same-side add | false | `GLD-momentum-lookback30-threshold0`, promoted 2026-11-20T06:07 |

Every one of the 28 carries a risk approval with the measured post-trade state
(`nav`, `reduceOnly`, `orderPctOfNav`, `postPositionPctOfNav`, `postGrossPctOfNav`,
`postLeverage`, `postOpenPositions`, `tradesToday`) — 28 of 28, none missing. The largest
single order ever approved was 15.0135% of NAV against the 20% one-order cap; the largest
post-trade position 15.0135% of NAV against the 20% per-instrument cap; the largest
post-trade gross 74.9592% of NAV against 100%; the largest post-trade leverage 0.7496x
against 2x; the most positions ever open at once 5 against 6; the most trades in a day 3
against 20; the smallest order 5,070.14 IDR against the 5,000 floor.

## 2. Every order refused, and the rule that refused it

**No order has ever been refused.** `refusals: []` and `refusalCount: 0` over the office's
whole history — the refusal record itself only arrived on 2026-11-19 (commit `1737ffb`), so
the series is short, but it is empty for its whole length.

The office has two different kinds of refusal, and only the second has ever fired:

**Order refusals (the risk engine) — 0, ever.** Nothing the office ever submitted was
turned down by a limit. The consequence is recorded as a gap in §4: the refusal branches have
no production record, only test coverage.

**Promotion refusals (the criteria check) — 6 at the 00:22:09Z cycle**, each naming the
failing measure, recorded in the registry's `validation.refused` entries:

| Strategy | Refused because |
|---|---|
| `XLE-trend-fast10-slow20` | out-of-sample sharpe −1.14 is below 0.5 |
| `XOM-trend-fast10-slow30` | out-of-sample sharpe 0.31 is below 0.5 |
| `XOM-trend-fast15-slow20` | out-of-sample sharpe −0.36 is below 0.5 |
| `XOM-trend-fast10-slow40` | out-of-sample sharpe 0.02 is below 0.5; 24 trades is below 30 |
| `JPM-mean_reversion-entry1-5-period10` | sharpe 0.55 is below 1 |
| `CL-mean_reversion-entry1-period10` | 9 out-of-sample trades is below 10 |

All six were already demoted or never promoted, so the refusal changed no standing. The
other refusals in the registry are older (2026-11-16 and earlier) and belong to earlier
cycles.

## 3. Every order that opened risk without a promoted strategy

The office's rule: **no order may open or enlarge risk unless a promoted strategy stands
behind it** (`docs/business-mandate.md` §4; enforced in `risk-engine.js` by the
`approved_strategy` rule, and since 2026-11-26 also for a same-side add).

Replaying the 28 orders against the position each produced: **17 orders opened or enlarged a
position, 11 reduced one.** Of the 17:

- **1 carries the typed evidence and is compliant.** `ord_mwu2xtwj001` (GLD sell,
  2026-11-24) records `strategyId: GLD-momentum-lookback30-threshold0` with
  `strategyPromotedAt` 2026-11-20T06:07Z, 92.4 hours before the order, and its approval
  carries the `backingStrategy` block (`id`, `promotedAt`, `promotedBy`), so the strategy and
  the promotion travelled with the approval into the order record. (The only other order in
  the book with typed evidence is the 2026-11-19 IWM close, which records
  `IWM-mean_reversion-entry1-5-period10` promoted in the same minute as the order — it is a
  risk-reducing order, so it is not one of the seventeen.)
- **16 of the 17 carry no typed evidence.** Their `strategyId` is `null` and their approval
  has no `backingStrategy` block. Each one names its rule in the free-text `reason` field
  instead — `"<rule-id>: target weight ±1.00"` — which is how the office recorded the
  backing strategy before 2026-11-19. Four of the sixteen are same-side adds
  (`ord_mw1i3kdg001`, `ord_mw2yqwjq003`, `ord_mw4fm4wv009`, `ord_mwu2xtwj001`) — the class
  the rule only covered from 2026-11-26 (`d4a7923`).

**Whether those 16 orders had a promoted strategy behind them cannot be established from
the records the office keeps, and this report does not assert that they did.** The reason is
an evidence gap, not a rule that was broken:

1. The typed fields (`strategyId`, `strategyPromotedAt`, `riskApproval.backingStrategy`)
   arrived on 2026-11-19 (`1737ffb`); the same-side-add rule arrived on 2026-11-26
   (`d4a7923`). Every order before those dates could only carry the free-text reason.
2. The registry's `promotedAt` is **rewritten on every re-promotion** — `strategy.promote()`
   sets `promotedAt = Date.now()` each time it promotes — so today's field cannot show the
   state on 2026-11-01, when four of those orders were placed.
3. The retained promotion history is capped at 500 entries and currently covers only
   **2026-11-25T23:22:09Z → 2026-11-27T00:22:09Z** — 494 of its 500 entries are the desk's
   own promotions and re-promotions from the last 25 hours. It cannot speak to the 16 earlier
   orders at all.

So the honest answer to this section's question is: **one of the seventeen risk-opening
orders can be shown to have had a promoted strategy behind it; the other sixteen name a
rule that exists in the registry but cannot be tied to a promotion state at the moment of
the order.** Every one of the named rules is in the registry today. The code path that
trades a promoted rule only is real and is covered by tests; what is missing is the record.

## 4. Every gap found

| # | Gap | Why it matters |
|---|---|---|
| G1 | **Promotion evidence missing on 16 of 17 risk-opening orders.** | The mandate's central control — a promoted strategy behind every risk-increasing order — cannot be audited from the office's own records for the whole of its order history. |
| G2 | **`promotedAt` is rewritten on re-promotion, and the retained history is a 500-entry cap the desk's heartbeat fills.** | The registry cannot reconstruct a promotion timeline. 494 promotions in 25 hours pushed every earlier promotion out of the record. |
| G3 | **13 of 28 approvals carry `reduceOnly: null`** (the last two placed 2026-11-20). | A null measurement is indistinguishable from a recorded `false` to any reader. The office cannot say from the record whether those orders were reduces. |
| G4 | **11 approvals carry `dailyChangePct: null`, and all 11 are risk-reducing closes** (latest 2026-11-21). | The daily-loss measurement was only taken on risk-adding orders in that era. A close made no record of the day's loss, which is exactly the number a close should be judged against. |
| G5 | **No approval carries a drawdown measurement** (0 of 28). | The drawdown was added to the approval record on 2026-11-26 (`4d6d0cd`); every approval predates it. |
| G6 | **All 28 approvals carry `warnings: []`**, including `ord_mw4fm4yh011`, whose measured daily change was **−4.8514%** against the 5% daily-loss limit — 97% of it. | The near-limit warning mechanism landed on 2026-11-26, after that order (2026-11-06), so the gap is one of timing. Under today's rules the order would have been flagged. It was allowed through, correctly: it was inside the limit. |
| G7 | **The risk engine's refusal path has never fired in production.** | The limits that matter most — drawdown, daily loss, position and gross caps — have no production record of refusing anything. Their behaviour rests on `tools/business_test.js`. |
| G8 | **`GLD-momentum-lookback30-threshold0-02` is promoted but has no order in the book.** | The whole GLD short is attributed to its sibling rule on the strength of one order's `strategyId` field. Two promoted rules now claim one position. |
| G9 | **The exchange verdicts on disk are stale.** `exchange/verdicts/XLE-trend-fast10-slow20.json` asserts in-sample sharpe 1.81 / out-of-sample 2.26 / 61 trades; the office measures 1.32 / −1.14 / 55 on the same 303 bars. | Nothing unsafe followed — the criteria check refused the promotion — but the file is still there and would mislead a reader who trusts it over the office's own measurement. |
| G10 | **The candidate shortlist is 1h59m older than the market file it is measured against** (`business-candidates.json` 2026-11-26T22:22:54Z against the market file 2026-11-27T00:22:09Z). | Not a stale measurement — both read the same series, which end 2026-11-25 — but the thesis lane's evidence has not been re-taken today. |
| G11 | **The book is marked on stale closes.** The nasdaq and crypto series end 2026-11-25, FX 2026-11-26: age 1–2 days against a 5-day limit. | Inside policy, so the office must not refuse the data, but every open position is marked on Wednesday's close and today's desk skips were computed against those marks. |
| G12 | **Three instruments are untradable** — NVDA (31.48% session move on 2026-11-23), CL (30.5% of expected sessions missing), GC (no cached series). | No open position rests on any of them, and the desk refuses them in code, so nothing is at risk; recorded so the exclusion is visible. |

## 5. What the office did get right today

- **No order was placed**, and no limit, threshold or configuration was changed by this check.
- **Every one of the 28 orders in the book carries a complete risk approval** with the
  measured post-trade state (28/28).
- **No order ever broke a limit**: the largest order was 75% of the one-order cap, the
  largest position 75% of the per-instrument cap, the largest gross 75% of the book cap,
  the largest leverage 0.75x of 2x, the most positions 5 of 6, the most trades in a day 3 of
  20, the smallest order above the 5,000 IDR floor.
- **The book balances**: 28 orders ↔ 28 fills one-for-one with no partials and no orphan
  fills, notional equal to units × price on all 28, fees 20 bp one way (see
  `reconciliation-2026-11-27.md`).
- **The kill switch is off and the daily-trade count is 0**, so no order could have been
  placed today even if a rule had fired.
- **The three untradable instruments were not traded**, and the desk refuses them in code.

## One-line report

**Zero orders today and zero refusals ever, so no order breached a limit — but the office
reports an evidence gap, not a clean bill: 16 of the 17 orders that opened risk carry no
typed promotion record, and the registry cannot reconstruct one, because `promotedAt` is
rewritten on every re-promotion and the retained history covers only the last 25 hours.**
This office is not a licensed broker: it trades simulated capital and routes nothing.

---

*Compliance check by the orchestrator for board task `task_9llxk9` (owner `bdc`). Only this
report was written; no order was placed, no limit was changed, no state was touched.*
