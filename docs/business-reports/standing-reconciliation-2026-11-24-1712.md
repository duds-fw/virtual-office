# Standing settlement patrol — reconciliation 2026-11-24 17:12

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` **1795511529790**. All amounts below are **simulated IDR**.

**Clear report: no cash or position mismatch found.**

Account: NAV 928,144.25; cash 933,411.28; gross 282,488.57; net -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees paid 6,919.48; open positions 2.

## What was checked

- **NAV bridge:** capital 1,000,000 + realised -63,738.22 − fees 6,919.48 + net unrealised -1,198.04 = 928,144.25 (agrees to <0.01). Net unrealised is AAPL -2,236.61 plus GLD +1,038.57.
- **Cash vs NAV:** cash exceeds NAV by 5,267.03, exactly the absolute net short. NAV = cash + net exposure = 933,411.28 − 5,267.03 = 928,144.25. Short-sale proceeds sit in cash, so the long is cash-funded while the short leg reduces net exposure; no unexplained cash remains.
- **Gross/net:** 138,610.77 + 143,877.80 = 282,488.57 gross; 138,610.77 − 143,877.80 = -5,267.03 net; leverage 282,488.57 / 928,144.25 = 0.3044x; drawdown (1,000,000 − 928,144.25) / 1,000,000 = 7.19%.
- **Positions (2, matching `openPositions`):** AAPL long 0.021790939852979 units, mark 6,360,935.76, value 138,610.77 (14.93% NAV), unrealised -2,236.61; GLD short 0.023709775007279 units, value 143,877.80 (15.50% NAV), unrealised +1,038.57. Units tie exactly to fills: AAPL's open 0.02179094 is its single unclosed buy; GLD's short is 0.022848 + 0.000862 from two unclosed sells. Position marks differ from last fill prices (AAPL 6,463,575.25; GLD 5,883,337.14) — a mark-to-market change, not a settlement mismatch.
- **Orders/fills:** 28 orders, all `market` and `filled`; 28 fills, 28 distinct fill IDs and 28 distinct `orderId` references. Every order has one matching fill with identical symbol, side, units and price; no duplicate, orphan, missing or partial fill. Newest fill remains `fil_mwu2xtwj002` at 02:32:47Z against `ord_mwu2xtwj001`; **no new order or fill since the prior intake**.
- **Fees:** only aggregate `feesPaid` 6,919.48 is recorded. No fill carries a fee field, so per-fill fees are not available and no per-fill attribution is invented.
- **Decisions (7):** 6 skipped — 3 "no entry signal" (XOM, IWM, XMRUSD) and 3 "already at target" (GLD-momentum-lookback30-threshold0, AAPL, GLD-momentum-lookback30-threshold0-02); 1 refused — CL-mean_reversion-entry1-period10, "data integrity: 30.9% of expected sessions missing". `refusals` is empty and `refusalCount` is 0; the refusal appears only in `decisions`.
