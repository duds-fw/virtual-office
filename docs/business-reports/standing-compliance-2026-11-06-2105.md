# Standing compliance report — 2026-11-06 21:05

Source snapshot: `/home/stocks/state/business-snapshot.json` (generated 1793970294718). Capital IDR 1,000,000; NAV IDR 935,051.25; cash IDR 523,032.56; gross IDR 701,116.89; leverage 0.7498; drawdown 6.49%; realized PnL -6,731.66; fees 2,713.33; open positions 5.

## Risk-limit status — no breaches
- Kill switch: off.
- Gross exposure 74.98% of NAV < 100% limit; leverage 0.75 < 2.
- Per-position weights 14.6–15.5% < 20% cap; open positions within slot cap (5/6).
- Drawdown 6.49% < 25%; intraday NAV change -4.85% sits just inside the 5% daily-loss cap.
- Trades today 2 < 20; all filled orders above the IDR 5,000 min-notional floor.

## Order / refusal worth noting
1. **JPM-mean_reversion-entry1-period30 (promoted) is un-actionable**: latest desk decision records `skipped / below the notional floor` (minNotionalIdr 5,000). A freshly promoted strategy cannot be traded at current capital — operational gap; action item for sizing/capital allocation.
2. **XLE-trend-fast10-slow20 and XOM-trend-fast15-slow20 promoted with OOS Sharpe below the 0.5 floor** (stored metrics -0.108 and 0.318; both carry promoted-notes admitting the shortfall). Validation rows passed, but below stated out-of-sample criterion — policy deviation to audit, not a risk breach.
3. **Validation/metrics mismatch**: validation notes claim OOS Sharpe 2.257 for XLE 10/20 and 0.608 for XOM 15/20, while stored metrics show -0.108 and 0.318 respectively. Evidence files referenced but not re-checked here; recommend re-validation before further capital commits.
4. **Borderline daily loss**: intraday change -4.85% is 0.15pp from the 5% cap on a -6,731 realized-PnL day — monitor; no action required.
5. Note: three promoted trend strategies target XOM simultaneously (10/30, 15/20, 10/40) and two target GLD (momentum 30/0 plus GLD positions). Overlay concentration, but combined positions stay inside the 20%-per-symbol cap.

## Bottom line
No kill-switch or hard-limit breach in this snapshot. One refusal (JPM below notional floor) leaves a promoted strategy untraded, and two promotions sit below the OOS-Sharpe floor with validation notes disagreeing with stored metrics — both worth audit before the next stand. Otherwise compliant.
