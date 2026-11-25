# Standing portfolio patrol — 2026-11-25 02:52

- Start capital 1,000,000 simulated IDR. NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% NAV); net -5,267.03; realised P&L -63,738.22; fees 6,919.48; drawdown 7.19% (cap 25%).
- Exposure by family: equities 138,610.77 (14.93% NAV, long); ETFs 143,877.80 (15.50% NAV, short). 2 open positions; leverage 0.3044 (cap 2).

## Open positions (% NAV = valueIdr / account.nav)

| Symbol | Side | Value IDR | % NAV |
|---|---|---:|---:|
| AAPL | buy | 138,610.77 | 14.93% |
| GLD | sell | 143,877.80 | 15.50% |

- ID check: `XOM-trend-fast15-slow20` is XOM equities 15/20; XLE rules are `XLE-trend-fast10-slow20` and `XLE-trend-fast10-slow30`.

## Risk — promotion/refusal ledger integrity (exceeds any live limit breach)

- Caps: Sharpe >= 1, OOS Sharpe >= 0.5, trades >= 30, OOS trades >= 10, drawdown <= 25%, position <= 20%. Largest position GLD 15.50% (4.50 pp headroom); drawdown 7.19% vs 25%.
- Four records have `validation.result: "pass"` while also carrying `validation.refused` and `demotedAt`:
  - `XLE-trend-fast10-slow20` (XLE ETF trend 10/20, research): refused 2026-11-25T02:52:09.561Z "out-of-sample sharpe -0.75 is below 0.5" (measured -0.7466); demotedAt 1794261521858.
  - `XOM-trend-fast15-slow20` (XOM equity trend 15/20, research): refused 2026-11-25T02:52:09.600Z "out-of-sample sharpe -0.10 is below 0.5" (measured -0.1009); demotedAt 1794468977279.
  - `XOM-trend-fast10-slow40` (XOM research): refused 2026-11-25T02:52:09.587Z "out-of-sample sharpe 0.32 is below 0.5", "24 trades is below 30" (measured 0.3180, 24 trades); demotedAt 1794261521872.
  - `JPM-mean_reversion-entry1-5-period10` (JPM research): refused 2026-11-25T02:52:09.549Z "sharpe 0.55 is below 1" (measured 0.5488); demotedAt 1794977870840.
- Top-level `demotions: []`, `refusals: []`, `refusalCount: 0` disagree with those four nested refusals and demotions; a summary-only gate would treat all four as clean.

## Opportunity — research only, not a trade

- `IWM-mean_reversion-entry1-5-period10` (promoted): Sharpe 1.5276, OOS Sharpe 0.8070 over 22 held-out trades, max DD 4.37% (floors 1 / 0.5 / 10, cap 25%). IWM market +3.56% 1d, -2.64% 5d, -4.06% 20d, tradable; desk signal "no entry signal". Research only, not a trade.

## Action inside mandate

- Hold AAPL long and GLD short at current targets; place no order until a promoted strategy emits a fresh entry signal; re-check CL (30.9% sessions missing, tradable false) before any CL entry.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
