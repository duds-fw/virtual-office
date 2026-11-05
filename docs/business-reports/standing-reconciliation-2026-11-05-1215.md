# Standing Reconciliation — 2026-11-05 12:15

## Clear (internally consistent)
- **Account:** NAV 958,528.82; gross 574,868.99; net 287,128.25; leverage 0.5997; drawdown 4.15%; cash 671,400.57. gross = sum position values (574,868.99); net = longs − shorts (287,128.25); NAV = cash + net exposure (958,528.82). openPositions 4 matches 4 position rows.
- **Positions:** units reconcile to filled orders (XLE 0.118043+0.006893=0.124936; XOM 0.044141+0.001673=0.045814; NVDA 0.040390; GLD short −0.021305).
- **Orders/fills:** 10 orders, 10 fills, 1:1 by id; GLD net position −0.021305 traces through the sell/buy sequence.
- **Risk:** tradesToday 3 matches the 3 orders stamped today; killSwitch false.
- **Strategies/decisions:** 6 promoted strategies ↔ 6 "skipped: already at target" decisions.

## Mismatches
- **XLE-trend-fast10-slow20:** status promoted & validation pass, but metrics show inSample Sharpe 1.58 / OOS Sharpe 0.13 while validation notes claim IS 1.81 / OOS 2.26; strategy's own notes state "OOS sharpe 0.13 is below 0.5".
- **XOM-trend-fast10-slow40:** thesis claims OOS Sharpe 1.92; metrics show OOS Sharpe 1.06.
- **Promotions log empty:** top-level `promotions` is `[]` while 6 strategies carry status=promoted.
- **NVDA-mean_reversion-entry1-period20:** metrics lack bars/trades/OOS trade counts and IS/OOS split despite promoted status.
- **GLD-momentum-lookback30-threshold0:** promoted with OOS profit factor 0.77 (<1).
