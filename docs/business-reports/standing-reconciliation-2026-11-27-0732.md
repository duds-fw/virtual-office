# Standing settlement patrol — 2026-11-27 07:32 (office clock, Asia/Jakarta)

Lane: Monitoring · Task: `task_bnm958` · Owner: fin
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan; this standing patrol is the finance operation's quarter-hour work).

**Source, read only:** `/home/stocks/state/business-snapshot.json` (`generatedAt`
1795738930001 = 2026-11-27T00:22:10Z = 07:22:10 WIB). Nothing was traded, configured or
written to state.
**Baseline:** `reconciliation-2026-11-27.md` (this morning's full reconciliation) and
`standing-reconciliation-2026-11-27-0345.md` (the last settlement patrol).

## Verdict: clear. No cash or position mismatch.

The book settles exactly, on every identity the snapshot allows:

| Check | Result |
|---|---|
| Orders → fills | 28 orders, 28 fills, one fill per order, no order without a fill, no fill without an order |
| Fill agrees with its order | 28 of 28 on symbol, side, units and price |
| Notional | `units × price` equals the recorded notional on all 28 (tolerance 1e-6) |
| Fees | turnover 3,459,740.28 IDR × 20 bp one way = **6,919.48 IDR**, equal to `account.feesPaid` to 1e-6 |
| Cash | 1,000,000.00 + Σ(fill cash effects) − fees = **933,411.282709 IDR**, equal to `account.cash` to 1e-6 |
| Positions | net units from the fills reproduce AAPL +0.021790939853 and GLD −0.023709775007 (the snapshot stores GLD's short as positive units with `side: "sell"`); XLE, XOM, NVDA and IWM net to exactly zero and are correctly absent from the open list |
| Position values | Σ `units × price` = 284,509.04 IDR = `account.gross` to 1e-6 |
| NAV | capital + realised − fees + unrealised = 933,129.8688 IDR = `account.nav` to 1e-4; and cash + net position value (−281.41) = 933,129.87 |

**Nothing has settled since the last patrol.** The newest order in the office's history is
`ord_mwu2xtwj001` (2026-11-24T02:32:47.779Z, 2.9 days old); the desk skipped all five
standing rules at the 00:22:09Z cycle, so no fill, no fee and no cash movement has occurred
since the last reconciliation. There is no unsettled residual, no partial fill, no orphan
fill and no fee rounding difference to chase.

## One thing worth naming

**The settlement is clean, but the record it settles against is thin at the edges.** Eleven
of the 28 approvals carry `dailyChangePct: null` and 13 carry `reduceOnly: null` — the
measurement fields that arrived on 2026-11-19 (`1737ffb`) are absent from the earlier
approvals. The cash arithmetic is unaffected (it is built from fills, not from approvals),
but a reader reconstructing the day from the approvals alone would find holes in eleven
records. The gap is a recording gap, not a settlement gap: this patrol checks cash and
positions, and both are exact.

## Three caveats a reader should carry

1. **There is no cash ledger.** Cash reconciles under a zero-external-flow assumption — the
   snapshot has no record of deposits, withdrawals or dividends, so a cash movement that
   did not come from a fill would be invisible to this patrol.
2. **The fee rate is inferred.** The snapshot records `feesPaid` but no rate field; the 20 bp
   one-way rate comes from `business-config.js` (`COSTS.oneWayBps = 20`) and is confirmed
   backwards from the recorded figure (6,919.480564493683 ÷ 3,459,740.282246842 = 0.002
   exactly).
3. **The fills are labelled `"currency": "USD"` while every price field is `priceIdr`.** The
   office trades an IDR book against USD-quoted instruments at a fixed conversion; the
   labelling is consistent across all 28 fills, so the arithmetic holds, but the two fields
   should not be read as the same thing.

## Action

**Nothing to settle, nothing to chase.** The next check runs against the next fill; if the
desk fires a standing rule, this patrol must see the fill, the fee and the cash movement in
the same cycle, and the daily-change and reduce-only measurements must be present on the
new approvals.

---

*Standing patrol by the orchestrator for board task `task_bnm958` (owner `fin`). No file
other than this report was written; no order was placed; no limit was changed.*
