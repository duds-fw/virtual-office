# Standing Compliance — 2026-11-06 18:40

All **live risk limits are currently met**: drawdown 6.49% vs 25% cap, leverage 0.75 vs 2, gross 75% vs 100%, 5 open positions vs 6, each position ~15% vs 20% cap, 2 trades today vs 20, daily change −4.85% vs −5% limit. Kill switch off; NAV IDR 935,051.25 on IDR 1,000,000 capital.

**Boundary to watch:** daily change (−4.85%) sits within but very close to the 5% daily-loss limit; one more losing fill today trips the limit.

**Promotion/compliance flags** (worth noting, not yet a breach of live limits): four strategies carry `status: promoted` while their own `notes` state out-of-sample Sharpe below the 0.5 floor — XLE-trend-fast10-slow20 (−0.11), XOM-trend-fast10-slow30 (0.18), XOM-trend-fast15-slow20 (0.32), XOM-trend-fast10-slow40 (0.34). XLE-trend validation says “all five criteria met” while its promotion note says “OOS sharpe −0.11 is below 0.5” — the same record contradicts itself. Two of these were validated by `quality_assurance` rather than `out-of-sample-validation`. IWM-mean_reversion (IWM position) is in live exposure; JPM-mean_reversion is promoted but never traded (see below).

**Refusals/orders on the desk:** seven “already at target” skips (XLE, XOM×3, GLD, NVDA, IWM) — routine, no action needed; one “below the notional floor” skip for JPM-mean_reversion-entry1-period30 — i.e. a promoted strategy has no live exposure. Top-up fills were small (NVDA IDR 7,769.75, XOM IDR 5,383.52) but clear the IDR 5,000 min-notional floor. GLD is short (−1.00 target weight) — intended hedge/momentum per the promoted GLD strategy.

**No blocking order or refusal to escalate**; standing compliance is **clear** subject to: (a) proximity to daily-loss limit, and (b) reconciliation of the four promoted-but-below-floor strategies and the XLE record contradiction before next promotion review.
