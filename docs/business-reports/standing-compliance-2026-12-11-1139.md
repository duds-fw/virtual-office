# Standing Compliance Patrol — 2026-12-11 11:39 UTC

Scope: `/home/stocks/state/business-snapshot.json`.

## Rule checks (against hard limits / mandate)
- Live trading: OFF (no live broker/real-money credentials). Real capital: OFF. External publishing: OFF. ✅
- Kill switch: off. No kill-switch breach. ✅
- Orders today: 2/20 (within limit). Open positions: 2/6. ✅
- Gross exposure: 30.0% of NAV (limit 100%). Max single position: 15.0% (limit 20%). ✅
- Drawdown: 8.9% (limit 25%). Daily loss: within 5% limit. ✅
- All recent orders status `filled` with recorded notional; no order above 20% NAV observed (max seen 147,394 IDR < ~182,255 IDR 20% of NAV at time of trade). ✅

## Orders / refusals worth noting
- **Orphan exits executed (filled):** XOM sell (ord_mwk6t684001, strategy no longer promoted), GLD buy orphan exit (ord_mwe95qfj003, "GLD-momentum-lookback30-threshold0" not promoted at time of exit), NVDA sell orphan exit (ord_mwe95qen001). These are risk-reducing/cleanup exits consistent with "risk-reducing order is never blocked" and strategy-not-promoted guard.
- **Strategy-driven fills:** IWM buy (IWM-mean_reversion-entry1-5-period10), AAPL trend entries/exits, XOM trend entries. No refusal recorded in snapshot tail; no evidence of a promoted-strategy-missing open.
- No live-capital action, no credential use, no external publishing signal.

## Verdict
**CLEAR (no compliance breach observed).** Orphan exits noted as expected hygiene; no limit breach, no unauthorized trading mode.
