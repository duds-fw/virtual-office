# Standing execution-book patrol — 2026-11-26 16:04 WIB

Source: `state/business-snapshot.json` (generated 2026-11-26 09:02:39 UTC / 16:02 WIB). `openPositions` = 2, so these two rows are the whole book. Average price is not a snapshot field; it is the fill-weighted entry cost from the snapshot's own orders and fills.

| Position | Units | Avg → Last (IDR) | Value (IDR) | % NAV | Unrealised P&L |
|---|---|---|---|---|---|
| AAPL long (equities) | 0.02179093985297899 | 6,463,575.25 → 6,521,692.78 | 142,113.82 | 15.23% | +1,266.44 (+0.90%) |
| GLD short (etfs) | 0.023709775007278763 | 6,112,093.76 → 6,005,760.45 | 142,395.23 | 15.26% | +2,521.14 (+1.74%) |

Account: NAV 933,129.87; cash 933,411.28; gross 284,509.04 (30.49% of NAV); realised −63,738.22; fees 6,919.48; drawdown 6.69%; 0 trades today; kill switch off; 0 risk refusals.

**Standing strategy and last desk decision**

- **AAPL** — `AAPL-trend-fast10-slow20` (10/20 trend, promoted 2026-11-26 by quality assurance). Last decision: **skipped, "already at target"** (rule target +1 = the long held).
- **GLD** — `GLD-momentum-lookback30-threshold0` (30-bar momentum) and `GLD-momentum-lookback30-threshold0-02` (30-day momentum, +2%), both promoted. Last decision for both: **skipped, "already at target"** (rule target −1 = the short held).
- Desk run: every rule skipped — GLD and AAPL "already at target", IWM and XMRUSD "no entry signal"; no order, no refusal.

**AAPL — hold.** Rule exit: the 10/20 crossover flips target weight to −1 and the desk sells. Thesis break if I act first: a fall back to the average cost 6,463,575.25 (−0.90% from last), where I cut and bank ≈ 0 instead of +1,266.44 — about 1,266.44 IDR worse than letting the rule run; each further 100,000 IDR fall costs ≈ 2,179 IDR. Closing reduces risk: it removes 142,113.82 IDR of long (15.23% of NAV), taking gross to 15.26%. No add: a new entry needs a fresh rule signal, a promoted strategy and risk-engine approval.

**GLD — hold.** Rule exit: 30-bar momentum turns positive, target weight flips to +1, the desk covers. My concrete trigger is the average short entry 6,112,093.76 (+1.74% from last): covering there banks ≈ 0 and gives back the whole +2,521.14, so I cover below that level if momentum has not flipped; each 100,000 IDR rally costs ≈ 2,371 IDR of P&L. Closing reduces risk: it removes a 15.26% short whose loss is unbounded above, taking gross to 15.23%.

**Change since the previous patrol: nothing has changed** — same two positions, same promoted strategies, no fill since 2026-11-24 02:34 UTC, 0 trades today, every desk rule skipped at the last run.

**Limits (fixed in code, not raisable).** One instrument ≤ 20% of NAV (AAPL 15.23%, GLD 15.26%); whole book ≤ 100% of NAV (30.49%); leverage ≤ 2x (0.30x); drawdown ≤ 25% (6.69%); a day may not lose 5% (no loss today); at most 6 open positions (2); 20 trades a day (0); one order at most 20% of NAV.

A risk-reducing order is never blocked by the risk engine; an order that opens risk needs a promoted strategy behind it. No order may be placed without the deterministic risk engine approving it first. The office is in simulated trading only.

Simulated capital. No live broker, no real money.
