# Standing Portfolio Patrol — 2026-11-26 04:50 UTC

Task `task_s111ke` · owner role `po` (Head of Portfolio Strategy) · desk run 2026-11-26T04:50:23Z.

Boundary: simulated capital only — live trading OFF, real capital OFF, external publishing OFF. This
patrol observes and reports: it places no order and recommends no order.

This instance was worked by the orchestrator, not by a delegate: the tick's three delegation slots
were spent on the two risk-engine items and the 04:35 patrol, and the board booked this instance at
04:42 when the 04:35 one closed.

## 1. CAPITAL

| Metric | Observed | Hard limit | Headroom (IDR) | Headroom (pp / units) |
|---|---|---|---|---|
| NAV | 933,129.87 | none | — | — |
| Cash | 933,411.28 | none | — | — |
| Gross | 284,509.04 (30.4898% of NAV) | 933,129.87 (100% of NAV) | 648,620.82 | 69.5102 pp |
| Leverage | 0.3049x | 2x | 1,581,750.70 of gross | 1.6951x (the 100% gross line binds first) |
| Net | −281.41 (−0.03% of NAV) | none | — | — |
| Drawdown | 6.6870% (66,870.13 below the 1,000,000 base) | 25% | 183,129.87 | 18.3130 pp |
| Day change | **+0.5372% — the day is up** | −5% a day | 51,668.89 | 5.5372 pp |
| Realised P&L | −63,738.22 (−6.37% of capital) | none | — | — |
| Fees paid | 6,919.48 (0.69% of capital) | none | — | — |
| Open positions | 2 | 6 | — | 4 slots |
| Trades today | 0 | 20 | — | 20 trades |
| Kill switch | off (file `risk-kill-switch` absent) | — | — | — |
| Risk refusals | 0 (`refusals: []`) | — | — | — |

Reconciliation: NAV = 1,000,000 capital + realised −63,738.22 − fees 6,919.48 + unrealised
3,787.57 = 933,129.87. Gross ÷ NAV is the leverage figure exactly (both are `postGross / nav` in
the engine). The day's change is not a field of the snapshot's account block; it is read from
`portfolio.dailyChange()` through `node risk-engine.js report` (+0.5372%).

## 2. EXPOSURE

| Symbol | Market | Side | Units | Mark (IDR/unit) | Value (IDR) | % of NAV | Unrealised P&L (IDR) |
|---|---|---|---|---|---|---|---|
| AAPL | equities | buy | 0.02179093985297899 | 6,521,692.78 | 142,113.82 | 15.2298% | +1,266.44 |
| GLD | etfs | sell | 0.023709775007278763 | 6,005,760.45 | 142,395.23 | 15.2600% | +2,521.14 |
| **Total gross** | | | | | **284,509.04** | **30.4898%** | **+3,787.57** |

| Family | `market` | Instruments | Open | Value (IDR) | % of NAV |
|---|---|---|---|---|---|
| Equities | equities | 8 | 1 (AAPL) | 142,113.82 | 15.2298% |
| ETFs | etfs | 6 | 1 (GLD) | 142,395.23 | 15.2600% |
| Indices | indices | 2 | 0 | 0 | 0.00% |
| FX | fx | 5 | 0 | 0 | 0.00% |
| Digital assets | crypto | 3 | 0 | 0 | 0.00% |
| Monero | xmr | 1 | 0 | 0 | 0.00% |
| Futures | futures | 4 | 0 | 0 | 0.00% |

29 instruments in the market file; `gaps: []`. Three of the 29 carry an integrity reason and are
not tradable: **NVDA** (a 31.5% move on 2026-11-23 is beyond what a stock can do), **CL** (30.5% of
expected sessions missing) and **GC** (no cached series). None of the three is held, and none is
named by a promoted strategy, so the book is unaffected.

## 3. THE HARD LIMITS

Quoted from `risk.limits` in business-snapshot.json, which is the block `business-config.js` ships
and `risk-engine.js` enforces.

| Limit (rule id) | Value | Observed usage | Headroom |
|---|---|---|---|
| One instrument (`max_position_pct`) | 20% of NAV = 186,625.97 | GLD 15.2600%, AAPL 15.2298% | 44,230.74 (GLD) / 44,512.16 (AAPL) — 4.7400 pp / 4.7702 pp |
| Whole book (`max_gross_exposure`) | 100% of NAV = 933,129.87 | 284,509.04 | 648,620.82 — 69.5102 pp |
| Leverage (`max_leverage`) | 2x | 0.3049x | 1.6951x — but gross and leverage are the same quantity, so the 100% gross line binds first and the 2x line cannot fire |
| Drawdown (`max_drawdown`) | 25% | 6.6870% | 18.3130 pp / 183,129.87 IDR |
| Daily loss (`max_daily_loss`) | 5% a day | +0.5372% (the day is up) | 5.5372 pp / 51,668.89 IDR |
| Open positions (`max_open_positions`) | 6 | 2 | 4 slots |
| Trades a day (`max_daily_trades`) | 20 | 0 | 20 trades |
| One order (`max_order_notional`) | 20% of NAV = 186,625.97 | none placed today; the largest order on record is 150,000 IDR (15.01% of NAV then, 16.07% of today's NAV) | 36,625.97 on a 20% order |
| Minimum notional (`min_notional`) | 5,000 IDR | smallest order on record 5,070.14 IDR | 70.14 IDR above the floor |

Closest approach to any limit: the notional floor, 70.14 IDR (1.40%) above 5,000 IDR on
`ord_mwu2xtwj001`. Closest approach among the consumption limits: GLD at 15.2600% of the 20%
instrument line, 76.3% of the line used.

## 4. ONE RISK

**The GLD short is the largest line in the book and only the portfolio-level brakes stand behind
it.**

- Size: GLD sell 142,395.23 IDR, 15.2600% of NAV — 44,230.74 IDR (4.7400 pp) below the 20%
  instrument ceiling. It is the book's only short, against AAPL long 142,113.82 IDR (15.2298%), so
  the book nets to −281.41 IDR while carrying 284,509.04 IDR (30.4898% of NAV) of gross risk in
  two names.
- What makes it material: GLD's own record — last 327.45 USD, 1-day +0.61%, 5-day −4.03%, 20-day
  −12.33%, and a largest single-session move of 10.27% on 2026-01-30 against a 30% integrity
  ceiling. A 10.27% adverse move on this short is 14,626 IDR of mark, 1.57% of NAV.
- Headroom left: 44,230.74 IDR to the instrument ceiling, 183,129.87 IDR to the drawdown ceiling,
  51,668.89 IDR to the daily-loss ceiling. There is no enforced per-position stop and no
  per-instrument daily cap: the only loss brakes in the code are the portfolio drawdown line and
  the daily-loss line, both far away, and the GLD momentum strategy that stands behind the leg adds
  to it whenever its own signal fires.
- What would change this: a close, or the 20% line binding (a 44,230.74 IDR move in the mark,
  4.74% against the short's entry).

## 5. ONE OPPORTUNITY

**648,620.82 IDR of gross capacity, 4 free position slots and 20 free trades are idle, against a
promoted strategy that was re-validated 15 minutes ago and has no signal.**

- Capacity: the 100% gross line leaves 648,620.82 IDR (69.5102 pp); the 20% instrument line gives
  a name with no position 186,625.97 IDR (20.00 pp); 4 of 6 position slots and 20 of 20 daily
  trades are free.
- The strategy behind it is live: `IWM-mean_reversion-entry1-5-period10`, status promoted,
  re-promoted in this run at 04:50:23Z by quality_assurance, measured on 303 bars to 2026-11-25 —
  sharpe 1.5225 (floor 1), out-of-sample sharpe 0.8070 (floor 0.5), 70 trades (floor 30), 22
  out-of-sample trades (floor 10), max drawdown 4.37% (ceiling 25%). IWM holds 0 IDR.
- The market data supports it: IWM tradable, 303 bars, ageDays 1, no integrity reasons, last
  268.87 USD, 1-day +0.65%, 5-day −0.46%, 20-day −4.42%.
- Measured, not predicted: the desk recorded IWM as "skipped — no entry signal" in this run. The
  capacity is real and idle; the signal is absent. `XMRUSD-mean_reversion-entry2-period30` (promoted,
  XMR +13.6% over 5 days) stands behind no position either.

## 6. ONE ACTION

**Place no order. Let the promoted strategies act on their own signals.**

1. The deterministic desk already swept twice this tick (04:33:33Z and 04:50:23Z): all five
   promoted strategies logged skips — GLD-momentum-lookback30-threshold0, GLD-momentum-lookback30-threshold0-02
   and AAPL-trend-fast10-slow20 "already at target"; IWM-mean_reversion-entry1-5-period10 and
   XMRUSD-mean_reversion-entry2-period30 "no entry signal". Nothing is queued.
2. Nothing needs rescuing: gross 30.4898% of the 100% line, leverage 0.3049x of 2x, drawdown
   6.6870% of 25%, the day up 0.5372%, 2 of 6 slots, 0 of 20 trades, 0 refusals, kill switch off.
3. The next executable desk step is a promoted strategy's own entry, and it is bounded when it
   fires: at most 186,625.97 IDR on the instrument line and 186,625.97 IDR on the order line.
4. Any order forced by this patrol would be a discretionary override of a promoted strategy,
   outside the patrol's observe-only boundary.

## 7. SOURCE

- `/home/stocks/state/business-snapshot.json` — date 2026-11-26, generatedAt 1795669823562 =
  2026-11-26T04:50:23.562Z.
- `/home/stocks/state/business-market.json` — date 2026-11-26, generatedAt 2026-11-26T04:50:23.550Z;
  29 instruments, `gaps: []`.
- `/home/stocks/state/portfolio.js` ledger via `node portfolio.js account` and
  `node risk-engine.js report` — NAV, the day's change and the per-position marks.
- Desk runs: 2026-11-26T04:33:33Z and 2026-11-26T04:50:23Z — refresh, strategy sweep, promote,
  trade, snapshot. 0 orders, 0 fills, 0 refusals in either.
- Delta against the 04:35 patrol (docs/business-reports/standing-portfolio-2026-11-26-0435.md):
  **nothing in the book moved.** The registry churned (AAPL, GLD-02 and IWM re-promoted by
  quality_assurance in the 04:50 run), the marks and the day's change are identical, and the desk
  decision log is the same five skips.
