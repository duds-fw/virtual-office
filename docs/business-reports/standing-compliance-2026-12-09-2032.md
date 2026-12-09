# Standing compliance patrol — 2026-12-09 20:32

Source: `state/business-snapshot.json` (`generatedAt` 1796819537954).

## Orders, refusals, kill switch
Kill switch `false`. 30 orders, all `filled`; no rejected order and every `riskApproval.warnings` is empty. `refusals: []`, `refusalCount: 0`. Four decisions were skipped (`already at target` ×2, `no entry signal` ×2). Five "orphan exit" orders (XMRUSD, IWM, XOM, GLD, NVDA) are risk-reducing closes: each has `reduceOnly` set and `postPositionPctOfNav` of 0; no unbacked risk was opened.

## Hard limits — observed vs limit
Max position 0.15004697345052484 vs 0.2; gross exposure 0.30288753293333226 vs 1; leverage 0.30288753293333226 vs 2; drawdown 0.08925408134529669 vs 0.25; open positions 2 vs 6; trades today 1 vs 20; largest order 151,693.69 IDR vs the 20% order cap; smallest order 5,070.14 IDR vs the 5,000 IDR floor. No limit breach shown.

## Promoted strategies
Four promoted: `GLD-momentum-lookback30-threshold0`, `IWM-mean_reversion-entry1-5-period10`, `AAPL-trend-fast10-slow20`, `XMRUSD-mean_reversion-entry2-period30`. All clear the five office criteria; `XMRUSD-mean_reversion-entry2-period30` is closest to its ceiling at 23.6% drawdown but remains inside 25%.

## Live trading / real capital
Capital is recorded as 1,000,000 IDR simulated, with fills priced in IDR. No broker connection, live routing, or real-capital funding evidence appears in the snapshot.

## One-line report
No compliance violation: 30 filled orders, empty refusals and warnings, kill switch off, all observed limits inside bounds, and the five orphan exits are verified risk-reducing closes rather than unbacked entries.