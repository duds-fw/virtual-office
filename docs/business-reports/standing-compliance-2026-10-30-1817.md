# Standing Compliance Report — 2026-10-30 (18:17)

**Verdict: CLEAR — no limit breach.** Kill switch off. Account: leverage 0.74x (max 2), gross 74.2% (max 100%), drawdown 0.0014% (max 25%), realized daily loss 3.68% of capital (max 5%), open positions 5/6.

**Near-limit warnings worth noting**
- GLD sell `ord_mvu0iw87003`: near_max_gross — gross would have reached 80.7% of NAV vs 100% limit (filled; transient exposure).
- JPM sell `ord_mvsg6886001`: near_max_position — JPM would have hit 20.0% of NAV vs 20% limit; reduce-only; filled, post-position 19.96%.
- Daily trade cap at limit: 20/20 trades today; further same-day entries will be refused until reset.

**Other checks**
- All 19 orders filled; no rejected/refused orders. All notionals ≥ IDR 5,000 and ≤ 15% of NAV (max order notional 20%).
- Position weights: JPM 14.5%, XOM 15.0%, XLE 15.0%, NVDA 14.9%, GLD 14.9% (short) — all ≤ 20%.
- No wash-sale or unauthorized short flags: only GLD held short; six strategies promoted per QA evidence.

Broker-dealer compliance: no escalation required.
