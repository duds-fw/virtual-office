# Position and portfolio review — 2026-11-27

Source: `state/business-snapshot.json` (generated 2026-11-27, generatedAt 1795737730170). All figures below come from that file. The desk trades **simulated capital only**; no real money is involved.

## Headline

**Both open positions have a promoted strategy behind them — there is no orphan position in the book.** AAPL stands on `AAPL-trend-fast10-slow20`; GLD stands on `GLD-momentum-lookback30-threshold0`.

The drawdown is not sitting in the open book. It is realized: −63,738.22 IDR of realized PnL plus 6,919.48 IDR of fees over 28 orders, partly offset by +3,787.57 IDR of open profit.

| account | value |
|---|---|
| starting capital | 1,000,000 IDR |
| NAV | 933,129.87 IDR (drawdown 6.69%) |
| cash | 933,411.28 IDR |
| gross exposure | 284,509.04 IDR (0.305x NAV, limit 2x) |
| net exposure | −281.41 IDR — the two legs almost exactly offset |
| realized PnL | −63,738.22 IDR |
| fees paid | 6,919.48 IDR |
| unrealised (both positions) | +3,787.57 IDR |

Loss bridge: 1,000,000 − 63,738.22 − 6,919.48 + 3,787.57 = 933,129.87.

## Position 1 — AAPL long

- **Size:** long 0.02179093985297899 units, mark 6,521,692.78, value 142,113.82 IDR = **15.23% of NAV** (limit 20%).
- **Promoted strategy:** `AAPL-trend-fast10-slow20` (AAPL 10/20 trend, equities) — status `promoted`, promoted 2026-11-27 by quality_assurance, never demoted.
- **Why it is open:** opened by `ord_mwd8hwod005` (buy, reason "AAPL-trend-fast10-slow20: target weight 1.00") filled at 6,463,575.25 for 140,847.38 IDR. The desk skipped it today with reason "already at target" — the 10/20 trend signal still reads long, so the target weight stands and the position stays.
- **Unrealised:** **+1,266.44 IDR** (+0.90% on the 140,847.38 entry notional).
- **Close when:**
  1. **Signal.** `AAPL-trend-fast10-slow20` target weight changes sign (10-bar fast MA crosses below the 20-bar slow MA) → sell all 0.02179093985297899 units at market. Precedent: `ord_mwd8hwme003`, reason "target weight changed sign".
  2. **Limit.** Sell limit **6,463,575.25** — the entry fill price. Breakeven exit; below this the leg stops covering its own entry.
  3. **Hard stop.** Sell limit **5,664,156** = 6,463,575.25 × (1 − 0.1236806841735733), the strategy's own measured max drawdown of 12.37%. Caps the loss at ~17,423 IDR on the 140,847.38 entry notional.

## Position 2 — GLD short

- **Size:** short 0.023709775007278763 units, mark 6,005,760.45, value 142,395.23 IDR = **15.26% of NAV** (limit 20%).
- **Promoted strategy:** `GLD-momentum-lookback30-threshold0` (GLD 30-bar momentum, ETFs) — status `promoted`, promoted by out-of-sample-validation; the record was re-measured 2026-11-27 (validation `pass`, held-out Sharpe 1.63). Attribution is explicit: the most recent GLD order, `ord_mwu2xtwj001`, carries `backingStrategy.id = GLD-momentum-lookback30-threshold0`.
- **Why it is open:** the short was built by two sells under that strategy — `ord_mwokutrj005` (0.022847996072243058 @ 6,120,721.98 = 139,846.23) and `ord_mwu2xtwj001` (0.0008617789350357057 @ 5,883,337.14 = 5,070.14). Total short entry notional **144,916.37 IDR**, weighted entry **≈6,112,094 per unit**. The desk skipped it today: "already at target" (target weight −1.00 × 15% NAV).
- **Unrealised:** **+2,521.14 IDR** (+1.74% on the 144,916.37 entry notional).
- **Close when:**
  1. **Signal.** GLD 30-bar momentum rises to **≥ 0** (the strategy's threshold), flipping target weight to 0 → buy to cover all 0.023709775007278763 units at market.
  2. **Limit.** Buy-to-cover limit **6,112,094** (144,916.37 ÷ 0.023709775007278763) — cover at breakeven.
  3. **Hard stop.** Cover if GLD trades above **6,959,702** = 6,112,094 × (1 + 0.13867715265174424), the strategy's measured max drawdown of 13.87%. Caps the short's loss at ~20,100 IDR.

## Risk state and closing constraints

Kill switch off; limits in force: one instrument 20% of NAV, book 100% of NAV, leverage 2x, drawdown 25%, a day may not lose 5%, at most 6 open positions, 20 trades a day, one order 20% of NAV, minimum notional 5,000 IDR. In force: 2 of 6 positions, 0 of 20 trades today, leverage 0.305x. One order cap = **186,625.97 IDR**, so each position closes in a single reduce-only order (142,113.82 and 142,395.23). Closes are risk-reducing and must not be blocked.

Book-level trigger for both legs: **NAV below 886,473** (933,129.87 × 0.95) breaches the 5% daily-loss limit → close both; NAV below 750,000 (1,000,000 × 0.75) breaches the 25% drawdown limit → flatten the book.

## Findings

1. **No orphan positions.** Every open position maps to a promoted strategy, as required by the risk engine.
2. **Two GLD momentum strategies are promoted on the same symbol.** `GLD-momentum-lookback30-threshold0-02` (threshold 0.02) is promoted but has **no order in the book**; it only appears in the decisions list ("already at target"). The whole short is therefore attributed to `GLD-momentum-lookback30-threshold0` on the strength of one order field. If the desk intends -02 to co-hold the short, the snapshot does not record it.
3. **`IWM-mean_reversion-entry1-5-period10` is promoted but holds nothing.** The IWM long was closed by `ord_mwq1q9c9009` as an "orphan exit" while the strategy was demoted; the strategy was re-promoted today, and the desk skipped it — "no entry signal". No exposure, no defect.
4. **The loss came from churn, not from the open book.** 28 orders produced 6,919.48 IDR of fees and −63,738.22 IDR of realized losses; the two surviving positions carry +3,787.57 IDR.
