# Standing portfolio patrol — 2026-12-14 12:01 UTC

Owner: PO (patrol) · Evidence: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json`, tick summary.

## Capital
- NAV: 908,845 IDR (simulated; start 1,000,000 IDR)
- Cash: 1,047,469 IDR · Gross exposure: 684,050 IDR (75.3% of NAV)
- Realised PnL: -83,471 IDR · Fees: 11,644 IDR · Net drift driven by realised loss + fees.

## Exposure
- Open positions: 5/6 — GLD (sell), IWM (buy), MXNUSD (sell), CAT (sell), EEM (buy).
- Concentration: within single-name 20% limit per risk report; gross 75.3% < 100% limit.
- Drawdown: 9.1% (limit 25%) · Daily loss headroom intact (0/5% used today).

## One risk
- Demotion/registry split-brain (flagged by data-integrity/thesis patrols): XMRUSD mean_reversion and GLD momentum-02 appear demoted in snapshot context but promoted in registry; duplicate GLD momentum exposure creates concentration/conflict risk. If un-reconciled, the desk may trade on stale promotion state.

## One opportunity
- 3 validated slots empty (0 validated, 8 promoted, 17 research). A clean validation pass on the strongest research candidate could diversify away from the GLD duplicate-momentum cluster.

## One action
- Reconcile strategy registry vs snapshot demotions (XMRUSD mean_reversion, GLD momentum-02) and collapse the duplicate GLD momentum exposure before next promotion; owner: AIE/Risk with Data Integrity confirmation.
