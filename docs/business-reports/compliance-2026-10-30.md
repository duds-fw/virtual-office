# Broker-Dealer Compliance Report — 2026-10-30
Organization is an AI research/simulated-trading company; not a licensed broker/adviser. Source: /home/stocks/state/business-snapshot.json (date 2026-10-30) + /home/stocks/virtual-office/business-config.js (RISK limits).

## Orders placed today (16; risk.tradesToday=16; ids + notional IDR)
1. ord_mvu1a8ls015 GLD sell 15,175.59 — riskApproved; warnings: none
2. ord_mvu1a8go013 NVDA buy 15,175.59 — riskApproved; warnings: none
3. ord_mvu1a8c1011 XOM buy 15,175.59 — riskApproved; warnings: none
4. ord_mvu1a8a8009 XLE buy 15,175.59 — riskApproved; warnings: none
5. ord_mvu0xem0007 GLD sell 50,785.01 — riskApproved; warnings: none
6. ord_mvu0xek1005 NVDA buy 50,785.01 — riskApproved; warnings: none
7. ord_mvu0xehz003 XOM buy 47,408.94 — riskApproved; warnings: none
8. ord_mvu0xefk001 XLE buy 50,734.11 — riskApproved; warnings: none
9. ord_mvu0iw87003 GLD sell 169,622.60 — riskApproved; warning: near_max_gross (post-gross 80.7% of NAV vs 100% limit)
10. ord_mvu0iw4l001 NVDA buy 169,622.60 — riskApproved; warnings: none
11. ord_mvtza41g011 XLE buy 169,673.50 — riskApproved; warnings: none
12. ord_mvty8e0v009 XLE sell 152,564.56 — riskApproved (reduceOnly); warnings: none
13. ord_mvtxht37007 XOM buy 172,998.67 — riskApproved; warnings: none
14. ord_mvtxht1n005 XOM sell 184,139.48 — riskApproved (reduceOnly); warnings: none
15. ord_mvtxht09003 XLE buy 172,998.67 — riskApproved; warnings: none
16. ord_mvtxhsy7001 XLE sell 184,139.48 — riskApproved (reduceOnly); warnings: none

## Orders refused
None recorded — all 23 orders in snapshot status "filled"; no refused/rejected entries.

## Orders opening risk without a promoted strategy (ac_promotion)
- ord_mvsew86v015 JPM buy (2026-10-29, source office, reason "harness") opened a JPM position; no promoted JPM strategy on record; position still held (JPM 0.0375 units).
- Today's XLE/XOM orders (executed 05:25–06:47 local) predate the recorded promotions of XLE-trend-fast10-slow20 and XOM-trend-fast10-slow30 (promotedAt 09:46 local) — registration timestamp follows execution.

## Gaps
- ac_promotion breach: JPM position without promoted strategy or validation evidence.
- near_max_gross warning fired and order still filled at 80.7% gross on ord_mvu0iw87003.
- Strategy XLE-trend-fast10-slow30 (status research, higher OOS metrics) remains unpromoted/unvalidated; not traded.
- Traditional futures feed needs ALPHAVANTAGE_API_KEY (futures.traditional note); broad indices only via ETFs.
- Refusal audit trail not evidenced in snapshot (no rejected-status orders).
- Final account: NAV 1,600,784.43 IDR, gross 1,173,179.79, leverage 0.733, open positions 5/6, drawdown 0.00%, daily trades 16/20.