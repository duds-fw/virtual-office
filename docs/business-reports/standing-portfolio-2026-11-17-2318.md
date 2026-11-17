# Standing portfolio patrol — 2026-11-17 23:18

Snapshot: `state/business-snapshot.json` (2026-11-17) and `state/business-market.json` (2026-11-17).
Paper only. Live trading and real capital are OFF. All figures IDR.

## 1. Capital

| Measure | Value |
| --- | --- |
| NAV | 933,848.32 |
| Cash | 793,483.94 |
| Gross exposure | 140,364.38 |
| Gross % of NAV | 15.03% (leverage 0.150x) |
| Realised PnL | -60,151.40 |
| Fees paid | 5,517.28 |
| Drawdown | 6.62% (ceiling 25%) |

Unrealised PnL on the one open position: -483.00. NAV is 66,151.68 below the 1,000,000 start.

## 2. Exposure

- AAPL — long — notional 140,364.38 — 15.03% of NAV (per-instrument cap 20%).

Open positions: 1 of a maximum 6. Gross 15.03% of NAV against a 100% book cap and 2x leverage cap.
No limit is breached. Cash is 84.97% of NAV.

## 3. Risk — realised bleed from closed round-trips

The book is barely invested, yet capital is down: realised PnL -60,151.40 plus fees 5,517.28 =
**65,668.68 IDR of bleed, 7.03% of NAV**, with drawdown at 6.62% of the 25% ceiling. The loss is
not market drawdown on the open book (AAPL is -483.00); it is booked from closed positions, and
4 of the 20 orders in the ledger are "orphan exit" exits from strategies that were no longer
promoted (XOM-trend-fast30-slow40, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20).
Trading non-promoted strategies is the mechanism that produced the loss, and the desk still holds
the promoted set (IWM, JPM, AAPL) as the only permitted sources of entries.

## 4. Opportunity — redeploy idle cash into a promoted, validated strategy

Promoted **and** validated today: IWM-mean_reversion-entry1-5-period10 (sharpe 1.65, OOS 1.27,
67 trades / 20 OOS trades, max drawdown 4.4%), JPM-mean_reversion-entry1-5-period10 (sharpe 1.00,
OOS 1.92, 64 trades / 13 OOS trades, drawdown 5.2%), AAPL-trend-fast10-slow20 (sharpe 1.16,
OOS 1.69, drawdown 12.4%). All three were skipped today ("no entry signal" / "already at target").
With 793,483.94 IDR idle, one 15%-of-NAV position (140,000) in the JPM strategy lifts gross from
15.03% to ~30.06% of NAV — inside the 20% per-instrument cap, the 100% book cap, the 20% per-order
cap and 2x leverage — against a held-out drawdown of 2.34% and a held-out sharpe of 1.92.
JPM is tradable in the market snapshot (max move 4.66% against a 30% limit, age 1 day).
Rejected candidate: CL-mean_reversion-entry1-period10 (OOS sharpe 2.36) — status research,
validation null, and CL is untradable with 31% of sessions missing.

## 5. Action for the next business day

**Desk: open exactly one paper position of 15% of NAV (140,000 IDR) in
JPM-mean_reversion-entry1-5-period10 on its next entry signal, and open nothing else.**
Rationale: it is the only promoted and validated strategy whose symbol is tradable with a positive
20-day return (+1.40%), it puts the idle 84.97% of NAV to work without touching any limit, and it
keeps new turnover inside the promoted set so no further orphan exits are booked.
