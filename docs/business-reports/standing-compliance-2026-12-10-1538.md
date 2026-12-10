# Standing compliance patrol — 2026-12-10 15:38 UTC

Source: `/home/stocks/state/business-snapshot.json`

## Summary
- Orders reviewed (snapshot): 30 total, 0 refused/rejected/blocked.
- Recent fills (last 10 shown): all `filled`, all carry `riskApproval` with measured metrics; reduce-only exits marked (GLD orphan exit, NVDA orphan exit, AAPL sign-change, XOM sign-change, IWM/XLE sign-changes).
- Kill switch: OFF. Trades today: 3/20. Drawdown: 9.40% (limit 25%). Gross: 15.0% NAV (limit 100%).

## Notable (worth noting, no breach)
1. **Orphan exits executed** (ord_mwe95qfj003 GLD buy, ord_mwe95qen001 NVDA sell) — reason "orphan exit: strategy ... not promoted". These are risk-reducing/compliant cleanups; approvals recorded and reduceOnly=true.
2. **No refusals** in the snapshot order set; no evidence of limit breach or kill-switch activation.
3. **Single-name concentration watch**: GLD short = 15.0% of NAV (75% of 20% single-instrument cap) — within limit but closest to binding (flagged for monitoring, not a breach).

## Verdict
Clear. No order or refusal indicates a rule breach. Risk approvals present on sampled orders; orphan-exit handling is consistent with "no order opens risk unless promoted strategy stands behind it / risk-reducing order never blocked".
