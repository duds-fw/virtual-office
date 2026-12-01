# Risk model and limit review — 2026-11-26

Task: task_0ge2wt (Risk model and limit review), role rm (Market Risk & Limits).
Sources: `risk-engine.js` (393 lines, read in full), the `RISK` block of `business-config.js`, `state/business-snapshot.json` (2026-11-26) and `tools/business_test.js`. **Proposals only — no limit was changed**; limits are enforced in code and are the owner's to change. Record today: 28 orders, all `filled`; `refusals: []`, `refusalCount: 0`; every `riskApproval.warnings` is `[]`; kill switch off; 5 strategies promoted.

## Are the limits still right?

| Limit | Value | Observed worst case on record | Verdict |
|---|---|---|---|
| One instrument | 20% of NAV | 15.01% post-order (NVDA, 2026-11-02); standing today AAPL 15.23%, GLD 15.26% | **Keep.** 75% of the limit used; the desk targets 15% and drift has taken it 0.26pp past that. |
| Whole book (gross) | 100% of NAV | 74.96% post-order (2026-11-06); 30.49% today | **Keep.** One approach, 75% of the limit, from a book that has since halved. |
| Leverage | 2x | 0.7496x post-order (2026-11-06); 0.3049x today | **Keep the ceiling, but see gap 2** — at 2x it is not an enforced control. |
| Drawdown | 25% | 6.6870% today (account block); the drawdown at check time is **not measurable from the recorded data** (the engine does not write it into `measured`) | **Keep.** 26.7% of the limit; no order ever carried a recorded drawdown figure. |
| A day may not lose 5% | 5% | **−4.8514%** on 2026-11-06 (IWM buy, 10:45 WIB) = 97.03% of the limit | **Keep the limit**; add the missing warning (gap 1). Tightening on one approach would be habit, not evidence. |
| Open positions | 6 | 5 of 6 (2026-11-06); 2 today | **Keep.** 83.3% of the limit used, with 5 promoted strategies. |
| Trades a day | 20 | 3 already placed when the 4th order was checked (2026-11-02) — 4 orders in one business day; 0 today | **Keep.** 20% of the limit used, and the desk's own cap is 12 orders (`business-config.js:265`), so the engine's 20 is a backstop the desk never reaches. |
| One order | 20% of NAV | 15.0135% (NVDA, 150,000 IDR, 2026-11-02) | **Keep.** 75.1% of the limit; every risk-opening order on record sits at the desk's 15% target. |
| Minimum notional | 5,000 IDR | 5,070.14 IDR (GLD sell, 2026-11-24) = **1.40% above the floor** | **Keep.** Four orders on record sit between 5,070 and 7,938 IDR; the floor is doing its job, and loosening it would admit rounding-dominated trades. |

**No limit should move.** The tightest approach on record is the daily-loss limit at 97.03% of itself; the next is a micro order 1.40% above the notional floor. Neither is a breach, and one observation each is no basis for changing an enforced limit.

## Which rule has fired and which has never been tested

All 14 rule ids in `risk-engine.js`. Production history: **zero violations, zero warnings, ever** (0 refusals; `warnings: []` on all 28 orders).

| Rule id | Kind | Nearest approach in production | Ever fired? | Named in the suite? |
|---|---|---|---|---|
| `priceable` | violation | never triggered — not measurable from the recorded data | No | **No** |
| `kill_switch` | violation | switch off (`risk.killSwitch: false`); no order was ever checked with it engaged | No | Yes |
| `approved_strategy` | violation | every risk-opening order named a promoted strategy; no orphan order arrived | No | Yes |
| `max_drawdown` | violation | 6.6870% (today, account block); check-time drawdown not measurable from the recorded data | No | Yes |
| `max_daily_loss` | violation | −4.8514% vs −5% (2026-11-06) = 97.03% of limit | No | **No** |
| `max_order_notional` | violation | 15.0135% of 20% (75.1%) | No | Yes |
| `min_notional` | violation | 5,070.14 vs 5,000 IDR (1.40% above) | No | Yes |
| `max_position_pct` | violation | 15.0135% of 20% post-order; standing 15.26% today | No | Yes |
| `max_gross_exposure` | violation | 74.96% of 100% (2026-11-06) | No | **No** |
| `max_leverage` | violation | 0.7496x of 2x (37.5%) | No | **No** |
| `max_open_positions` | violation | 5 of 6 (2026-11-06) | No | Yes |
| `max_daily_trades` | violation | 3 of 20 measured before an order; 4 orders in one business day | No | **No** |
| `near_max_position` | warning | would need ≥16%; highest recorded 15.0135%, standing 15.26% (95.4% of the trigger) | No | **No** |
| `near_max_gross` | warning | would need ≥80%; highest recorded 74.96% (93.7% of the trigger) | No | **No** |

**Never tested by name (7):** `priceable`, `max_daily_loss`,
`max_gross_exposure`, `max_leverage`, `max_daily_trades`, `near_max_position`,
`near_max_gross` — these ids appear nowhere under `virtual-office/tools/`.
The other seven (`approved_strategy`, `kill_switch`, `max_drawdown`,
`max_open_positions`, `max_order_notional`, `max_position_pct`,
`min_notional`) are named in the suite's refusal path, so the refusal
machinery is covered while those seven rules are not. No rule has ever fired
on a real order.

## Gaps in the controls (proposals only)

1. **No early warning on the daily loss.** On 2026-11-06 the book opened a new
   IWM position of 15% of NAV (140,302.11 IDR) at 10:45 WIB with the day
   already down 4.8514% — 97.03% of the 5% limit — and that order records
   `warnings: []`. *Proposal:* add a `near_daily_loss` warning at the same 0.8
   ratio the other warnings use; it would have fired at −4.0%. No limit change.
2. **`max_leverage` (2x) cannot fire.** Gross ratio and leverage ratio are the
   same number (`postGross / nav`, `risk-engine.js:224-246`), compared to 1.0
   and 2.0, so anything above 2x is caught already by the gross rule at 1.0:
   the enforced ceiling is 1.0 and the 2x line is dead text.
   *Proposal — owner's decision:* retire the 2x line or replace it with a real
   backstop, so the document does not claim a control the code lacks.
3. **The kill switch stops risk-reducing orders.** The violation is pushed
   unconditionally before the reduce check (`risk-engine.js:136-142`), while
   the header and the code comment say the switch stops *new risk*; with
   positions open, engaging it would prevent closing them.
   *Proposal — owner's decision:* exits should pass under the kill switch. It
   changes enforcement, so it is not mine to make.
4. **`priceable` also blocks exits.** No current price refuses every order,
   including closes (early return at `risk-engine.js:113-121`, above the
   reduce logic). *Proposal — owner's decision:* keep the rule for fills, but
   decide whether a stale price may block a close; today market data
   availability is a precondition for cutting a loss.
5. **`approved_strategy` is skipped on a same-side add.** `opens` is 0 when
   an order adds to an existing position on the same side
   (`risk-engine.js:125-128`, used at 145), so the strategy check does not
   run — such an order can add notional with no promoted strategy behind it.
   The record shows no orphan order, so this is a code hole, not an incident.
   *Proposal:* base the check on "this order increases notional", and test it.
6. **Seven rules have no named test** (listed above). *Proposal:* add refusal
   and warning cases to `tools/business_test.js` — deterministic, no limit
   change, and it turns "never fired" from a coverage gap into a proven rule.
7. **Drawdown is never recorded on the order.** `measured` carries nav, daily
   change, position, gross, leverage, positions and trades, but not
   `acct.drawdownPct`, so the drawdown behind each decision is not auditable
   afterwards. *Proposal:* add `measured.drawdownPct`.
8. **No standing-position sweep.** The engine is pre-trade only, so a position
   that drifts past 20% of NAV triggers nothing until an order touches that
   symbol. Today's book is at 15.23% (AAPL) and 15.26% (GLD), 4.74pp under
   the cap. *Proposal:* report standing positions against the limits in the
   daily digest, so drift cannot sit unreported.

## Checks run

- `node tools/business_test.js` → **195 passed, 0 failed** (the desk, book
  and risk rules — the area this task touches). The result was measured at
  this tick by the orchestrator; I ran no commands, so the coverage table
  above is re-derived by name from the suite file, not carried over.
- Files read: `risk-engine.js` (full), `business-config.js` (`RISK`,
  `TRADING`), `state/business-snapshot.json` (`account`, `risk`, `orders`
  with `riskApproval.measured`, `strategies`, `decisions`, `refusals`),
  `business-clock.js` (Jakarta business day), `tools/business_test.js` (AC2–AC4,
  refusal block), `risk-model-2026-11-16.md` (format only).
- Where today's record differs from the 2026-11-16 review: 28 orders, not 21;
  195 tests, not 156; `risk-engine.js` 393 lines, not 358; 5 promoted
  strategies, not 4; smallest order now 5,070.14 IDR (1.40% above the floor),
  not 5,384 (7.7%); drawdown 6.6870%, not 6.16%. The review's daily-loss
  figure of −4.851% on 2026-11-06 **is confirmed** by today's record
  (`dailyChangePct: -0.04851372589834912`, snapshot line 536).

## The one fact that would change the conclusion

A single recorded order on a day whose measured `dailyChangePct` is at or past −0.05 — the first time `max_daily_loss` fires. Today the tightest approach is −4.8514% against a 5% limit, 0.15pp of margin; a breach would turn "keep the 5% limit, add the warning" into "the daily-loss limit sits above what the book survives" and would falsify the conclusion that no limit should move. The mirror measurement: one order below 5,000 IDR would show `min_notional` firing and justify a floor change in either direction.

## Closing

No limit was changed — this review is proposals only, and the limits in
`business-config.js` remain as enforced by `risk-engine.js`. The book is
simulated: simulated capital, no live broker, no real money.

## Outcome (recorded 2026-12-02)

The owner answered `dec_s4umv` — *"Make the code match the mandate"* — and the
office has implemented and tested every gap this review raised. The limits
themselves were not moved; the code now enforces what the mandate already said.

| # | Gap | Closed by |
| --- | --- | --- |
| 1 | no early warning on the daily loss | `near_daily_loss` warning added at the same 0.8 ratio the other warnings use (`4d6d0cd`) |
| 2 | `max_leverage` (2x) cannot fire | leverage now measures the capital committed at risk (what the office paid for the units it holds) over NAV, so it fires when the market has fallen under the book — independently of the whole-book rule, and never looser than it |
| 3 | the kill switch stops risk-reducing orders | the switch stops new risk only; a close passes under it (`9a0c629`) |
| 4 | `priceable` also blocks exits | a close the market cannot price is filled at the price the book carries for the position, recorded as `measured.priceSource = "book_value"` and warned about; an order that opens risk still needs a real price |
| 5 | `approved_strategy` is skipped on a same-side add | a same-side add needs a promoted strategy behind it, exactly as an opening does (`d4a7923`) |
| 6 | seven rules have no named test | every rule the engine carries is named by a case in `tools/business_test.js` (253 checks, 0 failed) |
| 7 | drawdown is never recorded on the order | `measured.drawdownPct` travels with every approval (`4d6d0cd`) |
| 8 | no standing-position sweep | the standing risk patrol reports every open position against the limits it is measured against |

One rule was widened while the gaps were closed, because the mandate asks for it: a
risk-reducing order is not blocked by the per-instrument, whole-book or leverage limits.
A position that has grown past a cap has to be cut, and the only way to cut it is to let
the order out.
