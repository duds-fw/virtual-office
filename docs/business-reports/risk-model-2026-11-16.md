# Risk model and limit review — 2026-11-16

Task: task_hzepwa (Risk Approval). Scope: the risk engine itself, not this week's
exposure. Sources: `risk-engine.js` (358 lines, read in full),
`business-config.js` limits, and the measured `riskApproval.measured` values on
all 21 orders in `business-snapshot.json`. Proposals only — no limit was changed;
limits are enforced in code and are the owner's to change.

## Are the limits still right?

| Limit | Value | Observed worst case (all 21 orders) | Verdict |
|---|---|---|---|
| One instrument | 20% of NAV | 15.09% standing (AAPL); 15.01% per risk-opening order | **Right.** The desk sizes at 15%, so ~5pp of headroom absorbs ordinary drift. Keep. |
| Whole book (gross) | 100% of NAV | 74.96% post-order (2026-11-06) | **Right.** Never approached; keeps room for a hedged/short book later. Keep. |
| Leverage | 2x | 0.7496x post-order | **Right.** Behavior uses 37.5% of the envelope. Keep. |
| Drawdown | 25% | 6.16% current (worst since 11-01) | **Right.** ~25% of the limit used. Keep. |
| Day may not lose 5% | 5% | **−4.851% on 2026-11-06** — 0.15pp from the limit | **Right, and nearly tested.** The tightest approach of any rule. Keep the limit; see gap 1 for an early warning. |
| Open positions | 6 | 5 (2026-11-06) | **Right.** Consistent with 4 promoted strategies. Keep. |
| Trades per day | 20 | 3 | **Right.** Keep. |
| One order | 20% of NAV | 15.01% | **Right.** 75% of the limit used. Keep. |
| Minimum notional | 5,000 IDR | 5,384 IDR opening order (2026-11-04) — 7.7% above the floor | **Right but near.** Micro top-ups (0.55–0.83% of NAV) approach the floor; a smaller one would be refused. Keep; watch. |

No limit should be loosened. No limit needs tightening on this evidence; the two
worth watching are the daily-loss limit (approached to 0.15pp) and the notional
floor (approached to 7.7%).

## Which rule has fired, which has never been tested

**Production history: zero refusals, zero warnings, ever.** All 21 orders on
record are `filled`; not one order was refused and no warning was ever recorded.

Nearest approach per rule:

| Rule | Kind | Nearest approach in production | Ever fired? |
|---|---|---|---|
| `max_daily_loss` | violation | −4.851% vs 5% (2026-11-06) — 97.0% of limit | No |
| `min_notional` | violation | 5,384 vs 5,000 IDR | No |
| `max_open_positions` | violation | 5 of 6 (2026-11-06) | No |
| `max_position_pct` | violation | 15.09% of 20% (standing AAPL) | No |
| `max_order_notional` | violation | 15.01% of 20% | No |
| `max_gross_exposure` | violation | 74.96% of 100% | No |
| `max_leverage` | violation | 0.7496x of 2x | No |
| `max_drawdown` | violation | 6.16% of 25% | No |
| `max_daily_trades` | violation | 3 of 20 | No |
| `approved_strategy` | violation | never an orphan order arrived | No |
| `kill_switch` | violation | switch never engaged | No |
| `priceable` | violation | no market gap recorded | No |
| `near_max_position` | warning | would need ≥16% post-order; desk sizes at 15% | No |
| `near_max_gross` | warning | would need ≥80% post-order; peak was 74.96% | No |

**Suite coverage** (`tools/business_test.js`, run today: **156 passed, 0
failed**): the refusal path is exercised by name for `approved_strategy`,
`kill_switch`, `max_drawdown`, `max_open_positions`, `max_order_notional`,
`max_position_pct` and `min_notional`. Seven rules are named nowhere in the
suite and have never fired in production: `priceable`, `max_daily_loss`,
`max_gross_exposure`, `max_leverage`, `max_daily_trades`, `near_max_position`,
`near_max_gross`.

## Gaps in the controls (proposals only)

1. **No early warning on the daily loss.** On 2026-11-06 the book was already
   down 4.851% when a 15%-of-NAV order was placed; it was allowed (limit not
   reached) but the office had 0.15pp of margin and no warning exists for this —
   warnings cover only position and gross. *Proposal:* add a `near_daily_loss`
   warning at the same 0.8 ratio the other warnings use (would have fired at
   −4.0%).
2. **The kill switch stops risk-reducing orders too.** `killSwitchEngaged()`
   pushes a violation unconditionally, before any `reduces` consideration, while
   the file header states a risk-reducing rule "is never blocked" and the code
   comment says the switch "stops all new risk". With open positions, engaging
   the switch would prevent closing them through the engine. *Proposal:* decide
   which reading is intended — my recommendation is that exits pass under the
   kill switch (an office that cannot cut its losses is worse than one that
   takes too much), with new risk still halted. This changes enforcement, so it
   is the owner's decision.
3. **`priceable` also blocks exits.** A stale price refuses every order
   including closes. Correct for fills you cannot price, but it makes market
   data availability a precondition for cutting losses. *Proposal:* keep the
   rule; keep `business_market_gaps` at none as a monitored condition (currently
   green).
4. **No standing-position sweep.** The engine is pre-trade: a limit breached by
   price drift (AAPL would need +32.5% to cross 20%) triggers no rule until the
   next order touches that symbol. *Proposal:* evaluate standing positions
   against the limits in the daily digest and report any breach there, so drift
   cannot sit unreported.
5. **Seven rules have no named test.** `max_daily_loss`, `max_gross_exposure`,
   `max_leverage`, `max_daily_trades`, `priceable` and both warnings are
   untested anywhere. *Proposal:* add refusal/warning cases for these to
   `tools/business_test.js` — deterministic, no limit changes involved.
6. **Desk judgement, not the engine, opened risk on the worst day.** The 11-06
   IWM entry was legal by every rule. *Proposal:* none to the engine; noted so
   the daily-loss warning (gap 1) carries the signal instead.

## Checks run

- `node tools/business_test.js` → **156 passed, 0 failed** (the desk, book and
  risk rules — the area this task touches).
