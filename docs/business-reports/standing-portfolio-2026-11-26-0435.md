# Standing Portfolio Patrol — 2026-11-26 04:35 UTC

Task `task_okfeft` · owner role `po` (Head of Portfolio Strategy) · desk run 2026-11-26T04:33:33Z.

Boundary: simulated capital only — live trading OFF, real capital OFF, external publishing OFF. This patrol observes and reports: it places no order and recommends no order.

## 1. CAPITAL

| Metric | Observed | Hard limit | Headroom (IDR) | Headroom (pp / units) |
|---|---|---|---|---|
| NAV | 933,129.87 | none | — | — |
| Cash | 933,411.28 | none | — | — |
| Gross | 284,509.04 (30.49% of NAV) | 933,129.87 (100% of NAV) | 648,620.82 | 69.51 pp |
| Leverage | 0.305x | 2x | 1,581,750.69 of gross | 1.695x (the 100% gross line binds first) |
| Net | −281.41 (−0.03% of NAV) | none | — | — |
| Drawdown | 6.687% (66,870.13 lost) | 25% | 183,129.87 (NAV floor 750,000) | 18.31 pp |
| Day change | **+0.5372% — the day is up** | −5% a day | 51,668.89 | 5.5372 pp |
| Realised P&L | −63,738.22 (−6.37% of capital) | none | — | — |
| Fees paid | 6,919.48 (0.69% of capital) | none | — | — |
| Open positions | 2 | 6 | — | 4 slots |
| Trades today | 0 | 20 | — | 20 trades |
| Kill switch | false (off; file `risk-kill-switch`) | — | — | — |

Reconciliation: NAV = capital 1,000,000 + realised −63,738.22 − fees 6,919.48 + unrealised 3,787.57 = 933,129.87. Drawdown is measured on the 1,000,000 capital base (1,000,000 − 933,129.87 = 66,870.13 = 6.687%). Gross ÷ NAV = leverage exactly. Campaign so far: 28 orders, 28 fills, none today.

Live strategy set (status `promoted`): AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0, GLD-momentum-lookback30-threshold0-02, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30. This run re-promoted AAPL (04:33:33.372Z), GLD-02 (04:33:33.409Z) and IWM (04:33:33.424Z), refused five candidates (four on out-of-sample Sharpe floors, JPM-mean_reversion-entry1-5-period10 on the 1.0 Sharpe floor) and recorded two demotions (XOM-trend-fast10-slow30, CL-mean_reversion-entry1-period10).

## 2. EXPOSURE

| Symbol | Market | Side | Units | Price (IDR/unit) | Value (IDR) | % of NAV | Unrealised P&L (IDR) |
|---|---|---|---|---|---|---|---|
| AAPL | equities | buy | 0.021791 | 6,521,692.78 | 142,113.82 | 15.23% | +1,266.44 |
| GLD | etfs | sell | 0.023710 | 6,005,760.45 | 142,395.23 | 15.26% | +2,521.14 |
| **Total gross** | | | | | **284,509.04** | **30.49%** | **+3,787.57** |

Family breakdown. Position side uses the `market` field on each position; family membership and instrument counts come from business-market.json.

| Family | `market` field | Instruments | Open | Value (IDR) | % of NAV |
|---|---|---|---|---|---|
| Equities | equities | 8 | 1 (AAPL) | 142,113.82 | 15.23% |
| ETFs | etfs | 6 | 1 (GLD) | 142,395.23 | 15.26% |
| Indices | indices | 2 (COMP, NDX) | 0 | 0 | 0.00% |
| FX | fx | 5 (EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD) | 0 | 0 | 0.00% |
| Digital assets | crypto | 3 (BTCUSDT, ETHUSDT, SOLUSDT) | 0 | 0 | 0.00% |
| Monero | xmr | 1 (XMRUSD) | 0 | 0 | 0.00% |
| Futures | futures | 4 (BTCUSDT-PERP, ETHUSDT-PERP, CL, GC) | 0 | 0 | 0.00% |

Integrity verdicts on the held names: AAPL tradable (303 bars to 2026-11-25, ageDays 1, no reasons); GLD tradable (303 bars to 2026-11-25, ageDays 1, no reasons). Market gaps: none recorded (`gaps: []`).

## 3. THE HARD LIMITS

Quoted from `risk.limits` in business-snapshot.json.

| Limit (code) | Value | Observed usage | Headroom |
|---|---|---|---|
| One instrument (`maxPositionPct`) | 20% of NAV | GLD 15.26%, AAPL 15.23% | 4.74 pp / 44,230.74 IDR (GLD) |
| Whole book (`maxGrossExposurePct`) | 100% of NAV | 30.49% | 69.51 pp / 648,620.82 IDR |
| Leverage (`maxLeverage`) | 2x | 0.305x | 1.695x / 1,581,750.69 IDR of gross, but the 100% gross line binds first |
| Drawdown (`maxDrawdownPct`) | 25% | 6.687% | 18.31 pp / 183,129.87 IDR |
| Daily loss (`maxDailyLossPct`) | 5% a day | +0.5372% — the day is up, the line is far away | 5.5372 pp / 51,668.89 IDR |
| Open positions (`maxOpenPositions`) | 6 | 2 | 4 slots |
| Trades a day (`maxDailyTrades`) | 20 | 0 | 20 trades |
| One order (`maxOrderNotionalPct`) | 20% of NAV | largest order 150,000 IDR, measured 15.01% of NAV then, 16.07% of today's NAV; latest order `ord_mwu2xtwj001` 5,070.14 IDR = 0.55% | 3.93 pp / 36,625.97 IDR |
| Minimum notional (`minNotionalIdr`) | 5,000 IDR | smallest order 5,070.14 IDR (`ord_mwu2xtwj001`) | 70.14 IDR above the floor (1.4%) |

Closest approach to any limit: the minimum-notional floor, 70.14 IDR (1.4%) above 5,000 IDR on `ord_mwu2xtwj001`. Closest approach among consumption limits: GLD at 15.26% of the 20% instrument line, 76.3% of the line used. The enforced set holds no per-position stop and no per-instrument daily cap; the only loss brakes are the portfolio drawdown line and the daily-loss line, both far away.

## 4. ONE RISK

**The GLD short is the book's largest single line, and no enforced limit stops it at position level.**

- Size: GLD sell, 142,395.23 IDR, 15.26% of NAV — the largest line, 4.74 pp / 44,230.74 IDR below the 20% instrument ceiling. It is the only short: against AAPL long 142,113.82 IDR (15.23%) the book nets to −281.41 IDR, so 284,509.04 IDR of gross risk (30.49% of NAV) sits in two names.
- It is still being added to: `ord_mwu2xtwj001`, sell GLD, 5,070.14 IDR (0.55% of NAV), filled 2026-11-24T02:32:47Z, carrying a −1.00 target weight from the promoted GLD momentum strategy.
- The number that makes it material: GLD's own record — 1-day +0.61%, 5-day −4.03%, 20-day −12.33%, largest recorded single move 10.27% (2026-01-30) against a 30% integrity ceiling. A single 10.27% reversal against the short is 14,630 IDR of mark (1.57% of NAV) on the line.
- Headroom left: 44,230.74 IDR (4.74 pp) to the instrument ceiling, 183,129.87 IDR (18.31 pp) to the drawdown ceiling. The brakes that would catch it are portfolio-level only.

## 5. ONE OPPORTUNITY

**IWM: a promoted, freshly re-validated strategy on a name with zero exposure, while 4 of 6 position slots and 69.51 pp of the gross line sit idle.**

- Capacity: IWM holds 0 IDR. The 20% instrument line gives it 186,625.97 IDR (20.00 pp) of headroom, and 4 of 6 open-position slots plus 20 of 20 daily trades are free.
- The strategy is live and re-validated in this run: `IWM-mean_reversion-entry1-5-period10`, status promoted, promoted 2026-11-26T04:33:33.424Z by quality_assurance — sharpe 1.52 (floor 1), held-out sharpe 0.81 (floor 0.5), 70 trades (floor 30), 22 held-out trades (floor 10), drawdown 4.4% (ceiling 25%).
- The market data supports it: IWM tradable, 303 bars (2025-09-15 to 2026-11-25), ageDays 1, no integrity reasons; last 268.87 USD, 1-day +0.65%, 5-day −0.46%, 20-day −4.42%.
- Measured, not predicted: this run's desk log records IWM as "skipped — no entry signal". The capacity is real and idle; the signal is absent.

## 6. ONE ACTION

**Place no order this tick. Let the promoted strategies act on their own signals and do not override them.**

1. The deterministic desk already swept: all five promoted strategies logged skips — AAPL, GLD-momentum-lookback30-threshold0 and GLD-momentum-lookback30-threshold0-02 "already at target"; IWM and XMRUSD "no entry signal". Nothing is queued.
2. Nothing needs rescuing: gross 30.49% of the 100% line, leverage 0.305x of 2x, drawdown 6.687% of 25%, 2 of 6 slots, 0 of 20 trades today, kill switch off, and no risk refusals recorded (`refusals: []`, `refusalCount: 0`).
3. The next executable desk step is the promoted IWM strategy's own entry, and it is bounded when it fires: at most 186,625.97 IDR on the instrument line, leaving 4 slots and 20 trades free. On the held lines GLD has 44,230.74 IDR (4.74 pp) and AAPL 44,512.16 IDR (4.77 pp) of room to the 20% ceiling.
4. Any order forced by this patrol would be a discretionary override of a promoted strategy, outside the patrol's observe-only boundary.

## 7. SOURCE

- `/home/stocks/state/business-snapshot.json` — date 2026-11-26, generatedAt 1795667613672 = 2026-11-26T04:33:33.672Z.
- `/home/stocks/state/business-market.json` — date 2026-11-26, generatedAt 1795667613660 = 2026-11-26T04:33:33.660Z; 29 instruments, `gaps: []`.
- Desk run: 2026-11-26T04:33:33Z — refresh, strategy sweep, promote, trade, snapshot.
- The day's change is not a field of the snapshot's account block; it is read from `portfolio.dailyChange()` through the office's own `node risk-engine.js report` (+0.5372% on 2026-11-26). The orchestrator corrected this line after the delegate wrote it as "not recorded".
- Every figure above is read from those two files. Where the state carries no value, this report says "not recorded" instead of estimating.
