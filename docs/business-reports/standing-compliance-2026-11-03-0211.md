# Standing compliance patrol — 2026-11-03 02:11 (snapshot 2026-11-03)

- Refusals/limit breaches: none. All 4 orders `filled`, risk engine returned `warnings: []` on each. No order refused, no hard limit breached.
- Limit check (measured by the engine): order notional 15.0% of NAV each (cap 20%); position max 15.0% (cap 20%); gross 60.05% of NAV (cap 100%); leverage 0.60x (cap 2x); drawdown 0.12% (cap 25%); daily change 0% (cap -5%); open positions 4 (cap 6); trades/day 4 (cap 20); min notional IDR 150,000 (floor 5,000).
- Positions vs promoted strategies — all 4 positions are backed. Promoted and visible: `XLE-trend-fast10-slow20`, `XOM-trend-fast10-slow30`, `GLD-momentum-lookback30-threshold0`, `NVDA-mean_reversion-entry1-period20`. Backed positions: XLE buy 0.11804304 (XLE-trend-fast10-slow20), XOM buy 0.04414085 (XOM-trend-fast10-slow30), GLD sell 0.02323170 (GLD-momentum-lookback30-threshold0), NVDA buy 0.04038982 (NVDA-mean_reversion-entry1-period20). No unbacked position. (`XLE-trend-fast10-slow30` is still `research` and holds nothing.)
- Boundaries: live trading OFF, real capital OFF, external publishing OFF. Nothing in this state suggests a boundary was crossed — capital is simulated IDR 1,000,000, no live broker, no real-money credential or external publication appears anywhere in the snapshot.
- Kill switch: `risk.killSwitch = false`, no `risk-kill-switch` file event recorded, no breached daily-loss cap (daily change 0%).
- Desk decisions: all four entries are `skipped / already at target` and each carries a `strategyId`. No discretionary recommendation without a promoted-strategy backing. (Note: the four "skipped — already at target" decisions sit against the same four strategies whose target-weight orders are listed as filled.)
- Labelling note (not a limit breach): all 4 fills record `currency: "USD"` while price, notional and capital are IDR (`priceIdr`, `notionalIdr`, `capital.currency = IDR`). The fill currency label contradicts the IDR notionals and should be reconciled in the ledger.
- Labelling note: `risk.tradesToday = 0` while 4 filled orders remain in the order list (orders timestamped ~18h before the snapshot); consistent with a day rollover between the trades and this snapshot.
- Labelling note: promotion notes for `XLE-trend-fast10-slow20` cite "OOS Sharpe 1.305" while the recorded `outOfSample.sharpe` is 2.257 and 13.94% is the full-sample drawdown, not the OOS figure.

FOLLOW-UP: fill currency labelled USD against IDR notionals — reconcile the fill ledger labels.
