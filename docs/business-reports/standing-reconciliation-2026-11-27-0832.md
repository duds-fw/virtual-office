# Standing settlement reconciliation — 2026-11-27 08:32 (office clock, Asia/Jakarta)

Lane: Settlement · Task: `task_a9h3v8` · Owner: fin
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan).

**Source, read only:** `/home/stocks/state/business-snapshot.json` (`generatedAt`
1795742530237 = 2026-11-27T01:32:10.237Z = 08:22:10 WIB). Nothing was traded, configured or
written to state.
**Baseline:** `standing-reconciliation-2026-11-27-0822.md` — nothing has settled since.

**Verdict: CLEAR — no cash or position mismatch.** 28 orders and 28 fills pair one-for-one
with no order without a fill and no fill without an order; every fill agrees with its order
on symbol, side, units and price; units × price equals the recorded notional on all 28;
turnover 3,459,740.28 IDR at 20 bp one way = 6,919.48 = `feesPaid`; capital plus the fills'
cash effects minus fees = 933,411.282709 = `account.cash` to 1e-6; the units rebuilt from the
fills reproduce AAPL +0.021790939853 and GLD −0.023709775007, with XLE, XOM, NVDA and IWM
netting to exactly zero; capital + realised − fees + unrealised = 933,129.8688 =
`account.nav` to 1e-4.

## Checks

| # | Check | Numbers read from the file | Result |
|---|------|------|------|
| 1 | NAV = cash + signed positions | nav 933,129.8688008938; cash 933,411.2827094197; net −281.41390852595214 | PASS, difference 0 |
| 2 | Orders vs fills | 28 orders (all `filled`), 28 fills | PASS, 0 unmatched either way |
| 3 | Fee rate | feesPaid 6,919.480564493683; traded notional 3,459,740.282246842 | PASS, 20.0000 bp |
| 4 | Cash movement vs orders | no cash ledger in the file | NOT RUN — no ledger entries exist |
| 5 | Position values | AAPL 142,113.81510858733, GLD 142,395.22901711328; gross 284,509.0441257006 | PASS, no valuation mismatch |
| 6 | Daily loss brake | NAV identical to the previous cycle's 933,129.8688; no order today | PASS, 0.0000% against a 5% cap |

## Nothing has moved

The newest order is still `ord_mwu2xtwj001` (2026-11-24T02:32:47.779Z, 2.9 days old). The
desk evaluated and skipped all five standing rules at the 01:32:10Z cycle and placed
nothing. The account is byte-identical to the 08:12 patrol.

## Caveats, unchanged

There is no cash ledger in the snapshot, so cash reconciles only under a zero-external-flow
assumption; the 20 bp fee rate is inferred backwards from `feesPaid` rather than recorded per
fill; and all 28 fills are labelled currency USD while every price field is `priceIdr`.

## Two corrections carried in this cycle

- **`standing-reconciliation-2026-11-27-0000.md` was deleted.** Its content was accurate —
  it reconciled the same 08:12 cycle this office's own patrol reconciled — but it was a
  second file for one cycle, written by the concurrent office process and named with a
  minute that no clock in the office showed. The two board tasks that pointed at it now
  point at the single verified patrol for that cycle,
  `standing-reconciliation-2026-11-27-0822.md`.
- **`standing-reconciliation-2026-11-27-0842.md` was renamed to
  `standing-reconciliation-2026-11-27-0542.md`.** Its content was accurate; the name carried
  the host's local minute rather than the office-clock minute of the cycle it reconciled
  (the 2026-11-26T22:42:10Z snapshot = 05:42 WIB). The board task's ref was updated to
  match.

No order placed, no limit changed.
