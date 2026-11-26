# Standing settlement patrol — 2026-11-27 00:32 (office clock)

**Verdict: CLEAR — no cash/position mismatch detected; snapshot reconciles on verified baseline (read-only patrol, no diff field).**

| Check | Evidence (snapshot `generatedAt=1795710729949`, 2026-11-26) | Status |
|---|---|---|
| NAV identity | NAV 933,129.8688 = cash 933,411.2827 + net −281.4139 (IDR) | OK |
| Capital bridge | 1,000,000 + realised −63,738.225 − fees 6,919.4806 + unrealised +3,787.5744 = NAV 933,129.8688 | OK |
| Cash/capital gap | +4,068.99 = unrealised (+3,787.57) − signed position value (−281.41); consistent with net open-position entry cash flow, **unconfirmed** | Explained/unconfirmed |
| Positions priced | AAPL buy 0.02179094 @ 6,521,692.78 = 142,113.8151, unreal +1,266.4356; GLD sell 0.02370978 @ 6,005,760.45, signed −142,395.2290, unreal +2,521.1388 | OK |
| Orders vs fills | 28 orders / 28 fills, 1:1 pairing by `orderId`, no orphans detected | OK |
| PnL / fees | Realised −63,738.225; unrealised +3,787.5744; fees paid 6,919.4806; tradesToday 0 | OK |
| Exposure / drawdown | Gross 284,509.0441 (30.49% NAV), leverage 0.3049x, drawdown 6.687%, killSwitch false, 2 open positions | OK |

**Not reconstructable / not asserted:** opening-cash, cash-ledger, peak, day-loss fields absent from snapshot; no snapshot diff field so “changed since prior” cannot be asserted.

**Labeling inconsistency:** All 28 fills label `currency:"USD"` while amounts/prices are IDR; labeling only, amounts reconcile.

**Code-enforced limits only:** 1 instrument 20% NAV; whole book 100% NAV; leverage 2x; drawdown 25%; day loss 5%; ≤6 positions; ≤20 trades/day; one order 20% NAV.

**Boundaries:** live trading OFF; real capital OFF; external publishing OFF.

**Next actions:** Preserve read-only patrol; if cash-ledger/peak/day-loss/opening-cash fields are needed, add them to snapshot schema; resolve USD/IDR fill-currency labeling; investigate cash/capital gap only with ledger evidence. No failures observed in this patrol.