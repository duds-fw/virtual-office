# Standing compliance patrol — 2026-11-24 12:22

**Result:** No new order or fill this patrol. The checks measurable from the current snapshot are clear; two standing record-hygiene items remain open.

## Current book (simulated IDR)

NAV 929,940.53 on 1,000,000 starting capital; cash 933,411.28; gross 275,514.44; net -3,470.76; leverage 0.2963; realised P&L -63,738.22; fees 6,919.48; drawdown 7.01%; 2 open positions — AAPL long (unrealised -4,825.54) and GLD short (unrealised +5,423.77).

## Activity

The most recent fill, `fil_mwu2xtwj002` (GLD sell 0.00086178, 5,070.14 notional), occurred at 02:32:47Z in an earlier desk run. It is **not** fresh at this intake, and no order or fill has been added since. The matching order `ord_mwu2xtwj001` is filled and cites "GLD-momentum-lookback30-threshold0: target weight -1.00". It adds to the existing GLD short, so `reduceOnly: false` under `riskApproval.measured` is correct — it is not a reduction. Its backing strategy was promoted (1795154863611, out-of-sample-validation). All six decisions cite a cause: two "no entry signal", three "already at target", and one decision-level refusal citing "data integrity: 30.9% of expected sessions missing".

## Control checks

Risk-reducing exits carry `reduceOnly: true` in `riskApproval.measured` (IWM, XOM, GLD, NVDA and AAPL closes); entries carry null/false. No snapshot order opened risk without a promoted strategy: the only recent risk-adding order has a promoted backing record, and the IWM entry at 1795154863696 sits between recorded promotions (1795066165915 and 1795243030601). Kill switch false; tradesToday 1/20; leverage and gross within configured limits; drawdown 7.01% against the 25% ceiling.

**Not measurable:** the 5% daily-loss ceiling — the snapshot has no current-day P&L or day-open NAV, so it is not claimed clear.

## Standing record hygiene (still present)

1. `refusals` is empty and `refusalCount` is 0 although `decisions` records a data-integrity refusal; the two records disagree.
2. `CL-mean_reversion-entry1-period10` is promoted on validation metrics (2026-11-23 re-measure: Sharpe 1.20, OOS 4.02, 46 trades, 11 OOS, drawdown 9.2%) while the desk refused the same strategy for 30.9% missing sessions. The risk engine blocks its orders, so no risk is opened, but the promotion/refusal tension should be reconciled.

This office is an AI research and simulated-trading organisation, not a licensed broker, investment adviser or fund manager. All capital is simulated IDR.
