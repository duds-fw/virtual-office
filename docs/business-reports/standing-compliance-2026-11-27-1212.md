# Standing compliance patrol — 2026-11-27 12:12

Source: `state/business-snapshot.json` (date 2026-11-27).

## Events

- `killSwitch: false`; `refusals: []`, `refusalCount: 0`. All 28 recorded orders are `filled`; no rejection status appears. Latest GLD sell reason: "GLD-momentum-lookback30-threshold0: target weight -1.00". Earlier orphan exits quote "orphan exit: strategy \"IWM-mean_reversion-entry1-5-period10\" is not promoted" (also XOM, NVDA, GLD).
- Five current decisions are `skipped`: "already at target" (GLD twice, AAPL) and "no entry signal" (IWM, XMRUSD).
- Validation refusals logged 2026-11-27T04:12:09Z, verbatim: "out-of-sample sharpe -1.14 is below 0.5" (XLE 10/20); "out-of-sample sharpe 0.31 is below 0.5" (XOM 10/30); "out-of-sample sharpe -0.36 is below 0.5" (XOM 15/20); "out-of-sample sharpe 0.02 is below 0.5" and "24 trades is below 30" (XOM 10/40); "sharpe 0.55 is below 1" (JPM 1.5/10); "9 out-of-sample trades is below 10" (CL 1/10). Demotion reason: "promotion refused: out-of-sample sharpe 0.31 is below 0.5".

## Risk vs hard limits

One instrument ≤0.2 NAV: recorded `postPositionPctOfNav` 0.15; whole book ≤1: gross 284509.0441257006 against NAV 933129.8688008938 (latest `postGrossPctOfNav` 0.2962678051287789); leverage ≤2: 0.30489758568258585; drawdown ≤0.25: 0.06687013119910623; daily loss ≤0.05: latest `dailyChangePct` -0.000003869702596246478; open positions ≤6: 2; one order ≤0.2 NAV: largest recorded `orderPctOfNav` 0.1500450135040512. None breached.

## Trades today

`risk.tradesToday: 0` of `maxDailyTrades: 20`.

## Live trading and capital

The file records `capital.amount: 1000000` IDR, NAV 933129.8688008938 IDR, two positions (AAPL, GLD) and matching fills. It has no broker, venue, funding or live/paper-mode field, so it does not evidence real capital or live execution; one strategy note cites `paper_only`.
