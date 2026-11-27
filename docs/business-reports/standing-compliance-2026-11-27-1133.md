# Standing compliance patrol — 2026-11-27 11:33

Source: `state/business-snapshot.json`. Kill switch `false`; no kill-switch event recorded.

## Events

- 28 orders, all `filled`. Four forced exits, reasons verbatim: "orphan exit: strategy \"IWM-mean_reversion-entry1-5-period10\" is not promoted"; "orphan exit: strategy \"XOM-trend-fast30-slow40\" is not promoted"; "orphan exit: strategy \"GLD-momentum-lookback30-threshold0\" is not promoted"; "orphan exit: strategy \"NVDA-mean_reversion-entry1-period20\" is not promoted".
- Top-level `refusals` is empty (`refusalCount` 0), but six strategy validation refusals at 2026-11-27T03:32:09Z carry verbatim failures: "out-of-sample sharpe -1.14 is below 0.5"; "out-of-sample sharpe 0.31 is below 0.5"; "out-of-sample sharpe -0.36 is below 0.5"; "out-of-sample sharpe 0.02 is below 0.5"; "24 trades is below 30"; "sharpe 0.55 is below 1"; "9 out-of-sample trades is below 10". Demotion reason: "promotion refused: out-of-sample sharpe 0.31 is below 0.5".
- Older validation failures remain on record for NVDA, JPM, XOM-trend-fast30-slow40, AUDUSD and CL-1.5 (verbatim notes in `strategies`); five decisions were skipped without execution.

## Hard limits — observed, none breached

- Instrument ≤20% NAV: largest GLD 142395.22901711328 IDR, AAPL 142113.81510858733 IDR; NAV 933129.8688008938 IDR.
- Whole book ≤100% NAV: gross 284509.0441257006 IDR against that NAV.
- Leverage ≤2x: 0.30489758568258585x.
- Drawdown ≤25%: 0.06687013119910623.
- Daily loss ≤5%: latest measured `dailyChangePct` -0.000003869702596246478.
- Open positions ≤6: 2.
- One order ≤20% NAV: latest `orderPctOfNav` 0.005452048373114957 (5070.136014965214 IDR).

## Trades today

0 of 20 daily cap.

## Live trading / real capital

The snapshot has no field asserting live-trading or real-capital enablement; the only policy record is "cleared the compliance policy: paper_only, tradable_instrument, validated". OFF status is not directly verifiable from this file.
