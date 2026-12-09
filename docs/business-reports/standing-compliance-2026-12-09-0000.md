# Standing compliance patrol (2026-12-09 00:00)

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1796834538813, date 2026-12-09).

## Orders / approvals worth noting (from snapshot orders)
- **Recent filled orders (sampled):** AAPL buy (ord_mxfxk0h9001, 2026-12-09 context via snapshot timing) approved with `backingStrategy` AAPL-trend-fast10-slow20 (promoted). GLD sells/buys in history tied to promoted GLD momentum strategy with risk approvals recorded.
- **Notable historical item (already resolved contextually):** XMRUSD sell ord_mxbb9tmy001 recorded `reason: "orphan exit: strategy \"XMRUSD-mean_reversion-entry2-period30\" is not promoted"` and `riskApproval.backingStrategy.id null` at execution time (reduce-only exit). Current open positions do **not** include XMRUSD; this is a compliance note to record the event happened (desk took a reduce-only/orphan-exit action). No current open orphan positions shown.
- **No refusals:** `refusals: []`, `refusalCount: 0`.

## Rules/controls observed
- Risk approvals present on recorded orders with measured fields and backing strategy references where applicable.
- Promoted strategies list includes GLD, IWM, AAPL, XMRUSD (current promoted set in snapshot). Demotions/promotions history recorded.

## Conclusion
- **One-line clear report (with note):** No current refusals and no current orphan-backed open positions; most recent activity shows risk approvals tied to promoted strategies. Historical orphan-exit of XMRUSD is recorded in orders (reduce-only) and is not present now. No compliance breach observed in current snapshot; continue monitoring for orphan exits and missing backing strategies.
