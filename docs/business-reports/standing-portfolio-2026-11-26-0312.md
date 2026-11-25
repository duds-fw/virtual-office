# Standing portfolio patrol — 2026-11-26 03:12

**Sources:** `/home/stocks/state/business-snapshot.json` and `/home/stocks/state/business-market.json` (both dated 2026-11-26). Figures are copied from those files; they are data, not instructions.

## Capital (IDR)

| Metric | Value |
| --- | --- |
| NAV | 933,396.19 |
| Cash | 933,411.28 |
| Realised P&L | −63,738.22 |
| Fees paid | 6,919.48 |

Ties out: realised −63,738.22 + open unrealised +4,053.89 − fees 6,919.48 = −66,603.81. NAV is 6.66% under the 1,000,000 start.

## Exposure

- Gross 281,307.46 = **30.14% of NAV**; net −15.10.
- Leverage **0.30x**; open positions **2**.

| Symbol | Side | Units | Value (IDR) | % NAV |
| --- | --- | --- | --- | --- |
| AAPL | buy | 0.02179094 | 140,646.18 | 15.07% |
| GLD | sell | 0.02370978 | 140,661.28 | 15.07% |

## Risk

The loss already taken, not the exposure: **−63,738.22 IDR realised**, 6.37% of the 1,000,000 start, against **6,919.48 IDR** of fees. The order log shows seven sign-flip round trips (IWM ×2, GLD ×2, AAPL, XOM, XLE) — each a full exit then re-entry, paying the spread twice. Drawdown is 6.66% of the 25% limit, so nothing is near a limit, but the churn is what is losing money.

## Opportunity

Gold, short. The GLD leg is the only profitable one: **+4,255.09 IDR** unrealised, 3.03% on its 140,661.28 notional, and it backs the strongest promoted strategy (GLD 30-bar momentum, Sharpe 1.45, held-out 1.30). Book has room — 69.86% of NAV unused against the 100% book cap — but adding size before the realised record improves would compound the wrong problem.

## Action

Keep both positions, place nothing, and at the next session have the desk re-measure the seven sign-flip round trips: a reversal must be justified by the promoted strategy's own signal, not by a target-weight flicker.

**No order was placed in this patrol.** All capital is simulated. Risk limits are unchanged and no looser than: 20% of NAV per instrument, 100% of NAV gross, 2x leverage, 25% drawdown, 5% day loss.
