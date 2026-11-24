# Standing settlement patrol — 2026-11-24 10:12

**CLEAR: no cash or position mismatch found.** Source: `state/business-snapshot.json` (generatedAt 1795486329789). All amounts are simulated IDR.

## Account as reconciled

NAV 929,954.2645222113 | cash 928,351.2869664844 | gross 271,052.8137528617 | net 1,602.9775557269168 | leverage 0.2914689722855589 | realised PnL -63,738.22499143033 | fees paid 6,909.340292463753 | drawdown 7.00% | open positions 2.

## What was checked

1. **NAV:** cash + net = 929,954.2645222113, exactly the reported NAV.
2. **Equity bridge:** 1,000,000 capital - 63,738.22499143033 realised - 6,909.340292463753 fees + 601.829806105048 unrealised (AAPL -4,519.483853659347, GLD +5,121.313659764395) = 929,954.2645222113; difference under 1e-9 (float rounding).
3. **Exposure:** gross = AAPL long 136,327.8956542943 + GLD short 134,724.91809856737 = 271,052.8137528617; net = long less short = 1,602.9775557269; leverage = gross / NAV.
4. **Cash ledger:** capital + realised - fees - open AAPL entry notional 140,847.37950795362 + open GLD short proceeds 139,846.23175833176 = 928,351.2869664844, matching cash.
5. **Order/fill pairing:** 27 orders, all `filled`; 27 fills, one per `orderId`, with matching symbol, side, units and price on every pair. No unfilled order, no orphan fill.
6. **Unit conservation:** closed round trips conserve units (XOM 0.04414084696868619 + 0.0016726331790553328 = 0.045813480147741524 sold; NVDA and XLE likewise). Open AAPL 0.02179093985297899 units and GLD short 0.022847996072243058 units equal their latest fills; `openPositions: 2` agrees.
7. **Realised PnL:** recomputed from closed-trade notionals (sell proceeds less buy cost) = -63,738.22499143037 versus reported -63,738.22499143033.
8. **Strategy backing:** the AAPL long is backed by promoted `AAPL-trend-fast10-slow20`; the GLD short by promoted `GLD-momentum-lookback30-threshold0`. No orphan position remains. Four risk-reducing orphan exits are recorded: IWM sell `ord_mwq1q9c9009` (after demotion at 1795243670044), XOM sell `ord_mwk6t684001`, GLD buy-to-cover `ord_mwe95qfj003`, NVDA sell `ord_mwe95qen001`; each carries `reduceOnly: true`.

## Limits of this patrol

Fees appear only as the aggregate 6,909.340292463753; the snapshot carries no per-fill fee field, so fees cannot be attributed by trade. Non-settlement observation: `decisions[]` records one refusal (CL strategy, data integrity: 30.2% of expected sessions missing) while `refusals` is empty and `refusalCount` is 0 — a ledger inconsistency, not a cash or position mismatch.
