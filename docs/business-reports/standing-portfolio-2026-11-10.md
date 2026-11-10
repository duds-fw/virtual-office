# Standing portfolio patrol — 2026-11-10

**NAV**: 935,074.18 IDR | **cash**: 662,156.05 IDR (70.8%) | **gross**: 565,256.19 IDR (60.5% of NAV) | **net**: 272,918.13 IDR | **drawdown**: 6.5% (limit 25%) | **open positions**: 4 of 6 (limit 6)

---

## Open positions

| Symbol | Side | Market | Notional IDR | Unrealised PnL IDR |
|--------|------|--------|--------------|-------------------|
| XOM | BUY | equities | 136,424.49 | -18,959.03 |
| NVDA | BUY | equities | 138,099.54 | -19,670.21 |
| GLD | SELL | etfs | 146,169.03 | -2,298.66 |
| AAPL | BUY | equities | 144,563.13 | +3,250.14 |

**Total unrealised**: -37,677.76 IDR

---

## Promoted strategies

No currently-promoted strategies are active on the 4 open positions:

- **XOM**: strategy `XOM-trend-fast10-slow30` status is `research`; demoted because out-of-sample Sharpe -0.20 is below the 0.5 floor.
- **NVDA**: strategy `NVDA-mean_reversion-entry1-period20` status is `research`; demoted because held-out Sharpe -0.63 is below 0.5 and in-sample Sharpe 0.57 is below 1.
- **GLD**: strategy `GLD-momentum-lookback30-threshold0` status is `research`; demoted because out-of-sample Sharpe 0.31 is below 0.5.
- **AAPL**: no strategy registered in the office's strategy menu.

---

## Risk limit proximity

| Limit | Current | Headroom | Status |
|-------|---------|----------|--------|
| Max drawdown | 6.5% | 18.5% | safe |
| Max gross exposure | 60.5% of NAV | 39.5% | safe |
| Max open positions | 4 of 6 | 2 slots | safe |
| Max leverage | 0.60 of 2.0 | 1.40 | safe |

No limits are binding. The nearest constraint is the per-position/order-notional cap at 20% of NAV (orders currently at ~15% post-weight).

---

## Desk pass

All 4 positions are open without new signals. No stops triggered, no promotion candidates. Risk non-triggered (killSwitch false, drawdown within cap). Standing positions unchanged.

---

**Standing portfolio 2026-11-10** — VERDICT: hold, no action. No promoted strategies active; positions within risk limits; no changes recommended this cycle.