# Standing Portfolio Patrol — 2026-11-26 11:12

Source: state/business-snapshot.json and state/business-market.json, generated 2026-11-26 11:12. Paper only — live trading OFF, real capital OFF, external publishing OFF.

## 1. CAPITAL

| Item | Value (IDR unless noted) |
|---|---|
| NAV | 933,396.19 |
| Cash | 933,411.28 |
| Gross exposure | 281,307.46 |
| Gross % of NAV | 30.14% |
| Leverage | 0.3014x |
| Drawdown | 6.66% |
| Realised P&L | -63,738.22 |
| Fees paid | 6,919.48 |
| Open positions | 2 |
| Trades today | 0 |

Desk: 6 decisions, all skipped (no entry signal / already at target); 0 orders today, 0 risk-engine refusals, kill switch off. The promotion ledger carries 4 records stamped this cycle (AAPL 10/20, GLD 30-momentum +2%, IWM mean-reversion, XOM 10/30); 5 candidate promotion refusals recorded at 2026-11-26T03:12:09Z.

Headroom to the hard limits:
- 20% per instrument: GLD short 15.07% (AAPL 15.07%), 4.93 pp / 46,017.96 IDR free
- 100% of NAV, whole book: gross 30.14%, 69.86 pp / 652,088.73 IDR free
- 2x leverage: 0.3014x, 1.6986x free
- 25% drawdown: 6.66%, 18.34 pp free
- 5% loss a day: no account-level daily-change field — not measurable; latest per-order dailyChangePct -0.00% (ord_mwu2xtwj001)
- 6 open positions: 2 open, 4 free
- 20 trades a day: 0 used, 20 free
- 20% of NAV per order: no order this cycle, 186,679.24 IDR unused

## 2. EXPOSURE

By position:
- AAPL buy, US Equities: 140,646.18 IDR, 15.07% of NAV, unrealised -201.20 IDR
- GLD sell, US ETFs: 140,661.28 IDR, 15.07% of NAV, unrealised +4,255.09 IDR

By family:
- US Equities: 140,646.18 IDR (15.07%)
- US ETFs: 140,661.28 IDR (15.07%)
- Equity Indices, FX, Digital Assets spot, Monero, Futures: 0.00 IDR (0.00%) each
- Total gross: 281,307.46 IDR (30.14%)

Net exposure -15.10 IDR (0.00% of NAV): the long and the short are near-perfectly offset. Zero exposure in indices, FX, spot crypto, Monero and futures — XMRUSD is promoted with no entry signal, CL is untradable (51 missing sessions of 116 bars), GC has no cached series. The top-level `gaps` ledger is empty, so it is not evidence of completeness while CL and GC stay untradable.

## 3. ONE RISK

**XMRUSD-mean_reversion-entry2-period30 drawdown margin.** Measured max drawdown 23.58% against the 25% ceiling the office applies to strategies — 1.42 points of headroom, the narrowest margin against any hard limit in the system (next: XOM-trend-fast10-slow30 at 22.66%, 2.34 points). The 23.58% sits in the in-sample leg (held-out 11.20%). The strategy is promoted and re-validated this cycle and holds no position, so the margin becomes book risk the moment a signal opens it.

## 4. ONE OPPORTUNITY

**IWM-mean_reversion-entry1-5-period10.** Re-promoted this cycle on 302 bars: Sharpe 1.53, held-out 0.81, 70 trades, 22 held-out, max drawdown 4.37% — the lowest of the six promoted strategies — and IWM holds no position (desk: no entry signal). Capacity is not the constraint: 933,411.28 IDR in cash, 2 of 6 slots, 0 of 20 trades, gross 30.14% of a 100% cap. Observation only; its recorded caveat is ~114% turnover on a 22-trade held-out sample.

## 5. ONE ACTION

**Re-measure XMRUSD-mean_reversion-entry2-period30 on the current 723-bar series and decide keep-promoted or demote before the next desk cycle.** 23.58% against 25% is the one place where a single re-measurement can cross a hard limit, and with no XMRUSD signal today the call rests on measurement alone. Measure and decide only — no orders, live trading OFF, real capital OFF, external publishing OFF.

## 6. VERDICT

Inside every measurable limit with wide headroom; the only tight margin is the XMRUSD strategy's 1.42 points, and today's book is two offset positions with no trades.
