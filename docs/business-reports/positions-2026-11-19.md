# Positions and portfolio review — 2026-11-19

Snapshot: `state/business-snapshot.json` (generated 2026-11-19). Simulated capital only; no orders were placed by this review.

## Account

| Item | Value |
|---|---|
| NAV | IDR 933,314.11 |
| Cash | IDR 653,164.74 |
| Gross exposure | IDR 280,149.37 (30.02% of NAV) |
| Leverage | 0.30x |
| Realised P&L | IDR −60,151.40 |
| Fees paid | IDR 5,797.36 |
| Drawdown | 6.67% |
| Open positions | 2 (of 6 allowed) |
| Trades today | 0 (of 20 allowed) |

## Open positions

### AAPL — long, strategy `AAPL-trend-fast10-slow20` (promoted 2026-11-19, QA)

- Units 0.02179093985297899 at entry IDR 6,463,575.25 (fill `ord_mwd8hwod005`, reason "AAPL-trend-fast10-slow20: target weight 1.00"); last price IDR 6,429,747.61.
- Value IDR 140,110.24 — 15.01% of NAV.
- Unrealised IDR −737.14 (−0.52% on the IDR 140,847.38 cost).
- Why it is open: 10/20 trend crossover. The 10-day average is above the 20-day average, so the rule's target weight is +1.00 and the desk buys 15% of NAV. Today's desk decision was "skipped — already at target", so the signal still fires and the size is unchanged.
- What would close it: the fast average crossing back below the slow one (target weight changes sign → sell), demotion of `AAPL-trend-fast10-slow20` (the engine then forces an orphan exit), or the drawdown/daily-loss limits biting.

### IWM — long, strategy `IWM-mean_reversion-entry1-5-period10` (promoted 2026-11-19, QA)

- Units 0.028487483323457154 at entry IDR 4,915,812.55 (fill `ord_mwlnh9en003`, reason "IWM-mean_reversion-entry1-5-period10: target weight 1.00"); last price IDR 4,915,812.55.
- Value IDR 140,039.13 — 15.00% of NAV.
- Unrealised IDR 0 (0.00%); the position is carried at its fill price.
- Why it is open: 10-bar mean reversion with a 1.5σ entry band. Price traded ~1.5 standard deviations below the 10-period mean, so the rule's target weight is +1.00 and the desk buys 15% of NAV. Today's desk decision was "skipped — already at target".
- What would close it: reversion to the mean (target weight changes sign → sell), demotion of the strategy (orphan exit), or a risk-limit event. Caveat on the strategy itself: QA re-validation notes ~110% turnover and a small out-of-sample sample (20 held-out trades), so the signal is high-turnover.

## FINDINGS

1. **No open position lacks a promoted strategy.** Both AAPL and IWM sit behind strategies the snapshot marks `"status": "promoted"`, and each opening fill's reason names exactly that strategy id. The only two promoted strategies in the book are `AAPL-trend-fast10-slow20` and `IWM-mean_reversion-entry1-5-period10`; the other eleven are `"research"`. The engine's behaviour is visible in history: XOM, GLD and NVDA positions were bought under strategies that were later demoted and closed with reason "orphan exit: strategy \"…\" is not promoted". `refusals` is empty and `refusalCount` is 0, so nothing was blocked today.
2. **Concentration — within the cap but not comfortable.** The code sets `maxPositionPct: 0.2` — "one instrument may not exceed 20% of NAV". Each open position is at 15.0% (15.01% AAPL, 15.00% IWM), i.e. 5.0 points of headroom per instrument. Because the desk sizes entries at 15% of NAV, one more 15% add to either symbol would be refused (it would take the instrument to 30%). The two names are unrelated (equity trend vs ETF mean reversion), so this is not single-theme concentration; the gross book is 30.02% of NAV against `maxGrossExposurePct: 1.0` — "total notional may not exceed 100% of NAV".
3. **The nearest limit is the 20% per-instrument cap** (and the 20% per-order cap that sizes these entries: `maxOrderNotionalPct: 0.2` — "one order may not exceed 20% of NAV"; both opening orders measured 15.0% of NAV). Everything else has wide margin: leverage 0.30x against `maxLeverage: 2.0`; drawdown 6.67% against `maxDrawdownPct: 0.25` — "peak-to-trough NAV loss that stops new risk"; 2 of `maxOpenPositions: 6`; 0 of `maxDailyTrades: 20`; minimum notional IDR 5,000 vs a smallest position far above it. For the daily rule — `maxDailyLossPct: 0.05`, "a day may not lose more than 5% of NAV" — the latest measured daily change in the snapshot is −0.51% (at the IWM fill); the snapshot does not carry a fresh same-day figure, so today's number is unmeasured here.

## What I would watch

- Whether AAPL's 10/20 crossover survives: it is the larger drawdown contributor of the two and would flip the position out on a fast/slow cross.
- Whether IWM's price mean-reverts to its 10-bar mean, and whether the ~110% turnover of that strategy starts to show in fees (IDR 5,797.36 paid so far).
- The two 15% weights sitting 5 points under the 20% per-instrument cap — any signal that wants a second tranche in either name would hit the cap, and I would want that refusal rather than a concentration breach.
- The drawdown path (6.67%) against the 25% hard stop, and the four demoted-or-research strategies still on the books' watch list for a future promotion round.

No order is proposed.
