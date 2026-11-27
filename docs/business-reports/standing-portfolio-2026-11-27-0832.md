# Standing portfolio patrol — 2026-11-27 08:32 (office clock, Asia/Jakarta)

Lane: Portfolio · Task: `task_gqv309` · Owner: po
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan).

**Source, read only:** `/home/stocks/state/business-snapshot.json` (`generatedAt`
1795742530237 = 2026-11-27T01:32:10.237Z = 08:22:10 WIB). Nothing was traded, configured or
written to state.
**Baseline:** `standing-portfolio-2026-11-27-0822.md` — the book has not moved.

## Capital and exposure

| Line | Value | Limit | Room |
|---|---:|---:|---:|
| Capital base | 1,000,000.00 IDR | — | — |
| NAV | 933,129.87 IDR | — | — |
| Cash | 933,411.28 IDR (100.03% of NAV) | — | — |
| Gross exposure | 284,509.04 IDR (30.4898% of NAV) | 100% | 69.51 points |
| Net exposure | −281.41 IDR (−0.03% of NAV) | — | — |
| Leverage | 0.3049x | 2.0x (dead line, see the risk patrol) | — |
| Drawdown | 6.687% | 25% | 18.31 points |
| Realised P&L | −63,738.22 IDR | — | — |
| Fees paid | 6,919.48 IDR | — | — |
| Unrealised P&L | +3,787.57 IDR | — | — |
| Positions | 2 of 6 | 6 | 4 free |
| Trades today | 0 of 20 | 20 | 20 free |

The two legs: AAPL long 142,113.82 IDR (15.2298% of NAV, +1,266.44 unrealised) and GLD short
142,395.23 IDR (15.2600%, +2,521.14). Cash is 100.03% of NAV because the short's proceeds sit
in cash — the uninstrumented share of the book is 69.51%, which is 1 − gross exposure and not
a cash percentage.

## Risk

The nearest limit is the 20% per-instrument cap: both positions sit at ~76% of it (GLD
15.2600%, AAPL 15.2298%), 4.74 points of room on the larger one. The limit that would
actually hurt is the 25% drawdown ceiling, with 18.31 points of room. The realised
−63,738.22 can only be repaired by the two open positions, and those two legs are matched
rather than hedged (net −281.41), so the office is long one equity and short one commodity
with a cash balance between them. Nothing in the book breaches anything; the exposure is
small and the loss is historical, not current.

## Opportunity

Capacity is idle by signal, not by limit: five rules are promoted and all five cleared the
office's criteria, yet the desk skipped every one of them at the 01:32:10Z cycle — three
"already at target" (both GLD momentum rules and the AAPL trend rule) and two "no entry
signal" (IWM and XMRUSD). Four of six position slots and all twenty daily trades are
unused, and 69.51% of the gross cap is untouched. No new promotion is needed for the office
to trade; it is waiting for a signal.

## Action

Hold both legs at their target weights and add to neither (both are at ~76% of the
per-instrument cap and the marks are two sessions old). Keep the cash until a standing rule
fires. Note for whoever acts first: a close is risk-reducing and must be accepted by the
risk engine — since the 2026-11-26 fix the engine accepts risk-reducing orders even with the
kill switch engaged.

## Correction carried in this cycle

**`standing-portfolio-2026-11-27-1200.md` was deleted.** It stated "Drawdown 6.69% exceeds
max daily loss limit of 5%" and then told the reader to reduce position sizes if drawdown
exceeded 5%. Both are wrong. `maxDrawdownPct` 0.25 (peak-to-trough NAV loss, measured at
**6.687%**, 18.31 points of room) and `maxDailyLossPct` 0.05 (the loss *in one day*,
measured at **0.0000%** today) are two different limits; the 5% figure is not a ceiling on
drawdown. The draft's instruction would have had the office cut a book that is inside every
limit on a false premise. The 6.69% drawdown is real, but it is a historical peak-to-trough
figure against a 25% ceiling, not a daily loss.

No order placed, no limit changed, no strategy promoted or demoted.
