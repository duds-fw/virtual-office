# Standing Portfolio Report — 2026-11-27 03:45 WIB

**Measured from**

- `state/business-snapshot.json` — `date` 2026-11-27, `generatedAt` 1795722195796 (epoch ms) = 2026-11-26T19:43:15.796Z = 2026-11-27 02:43 WIB.
- `state/business-market.json` — `date` 2026-11-27, `generatedAt` 1795722195784 = 2026-11-26T19:43:15.784Z, `gaps`: [].
- Money in IDR. Weights are % of NAV 933,129.87. Refusals this tick: 0 (`refusals` empty, `refusalCount` 0).

## 1. Capital

| Line | Value | Source |
|---|---|---|
| Capital | 1,000,000.00 | `capital.amount` |
| NAV | 933,129.87 | `account.nav` |
| Cash | 933,411.28 | `account.cash` — 100.03% of NAV; it exceeds NAV by the 281.41 net short |
| Gross exposure | 284,509.04 | `account.gross` — 30.49% of NAV |
| Net exposure | -281.41 | `account.net` — -0.03% of NAV |
| Leverage | 0.3049 | `account.leverage` (gross ÷ NAV) |
| Realised P&L | -63,738.22 | `account.realizedPnl` |
| Fees paid | 6,919.48 | `account.feesPaid` |
| Drawdown | 6.687% | `account.drawdownPct` — 66,870.13 of the 1,000,000 capital |
| Open positions | 2 | `account.openPositions` |

P&L bridge, exact: 1,000,000.00 − 63,738.22 (realised) − 6,919.48 (fees) + 3,787.57 (unrealised: +1,266.44 AAPL, +2,521.14 GLD) = **933,129.87**. The realised trading loss is 95.3% of the 66,870.13 decline, fees are 10.3%, and the open book is a net gain of +3,787.57.

Limit headroom (`risk.limits`): gross 30.49% vs `maxGrossExposurePct` 1.0; leverage 0.305 vs `maxLeverage` 2.0; drawdown 6.69% vs `maxDrawdownPct` 0.25 (26.7% of the ceiling used); largest position 15.26% vs `maxPositionPct` 0.2; 2 of `maxOpenPositions` 6; `tradesToday` 0 of `maxDailyTrades` 20; `minNotionalIdr` 5,000; `maxOrderNotionalPct` 0.2; `killSwitch` false.

## 2. Exposure

| Symbol | Market | Side | Units | Price IDR | Value IDR | % NAV | Unrealised IDR |
|---|---|---|---|---|---|---|---|
| AAPL | equities | buy | 0.02179093985297899 | 6,521,692.78 | 142,113.82 | 15.23% | +1,266.44 |
| GLD | etfs | sell | 0.023709775007278763 | 6,005,760.45 | 142,395.23 | 15.26% | +2,521.14 |
| **Gross** | | | | | **284,509.04** | **30.49%** | **+3,787.57** |

Concentration by family, open book: equities 142,113.82 long (15.23% of NAV); ETFs 142,395.23 short (15.26%, net −15.26%); indices 0; FX 0; crypto 0; Monero 0; futures 0. Long 15.23% against short 15.26% — 99.90% of gross is offset, net −281.41.

Market universe (`business-market.json`, 29 instruments): equities 8 (AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM); ETFs 6 (SPY, QQQ, IWM, XLK, XLE, GLD); indices 2 (COMP, NDX); FX 5 (EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD); crypto 3 (BTCUSDT, ETHUSDT, SOLUSDT); Monero 1 (XMRUSD); futures 4 (BTCUSDT-PERP, ETHUSDT-PERP, CL, GC). Untradable, 3 of 29: **NVDA** ("move of 31.5% on 2026-11-23 is beyond what a stocks can do"), **CL** ("30.5% of expected sessions missing", 116 bars), **GC** ("no cached series", 0 bars). The book holds nothing in the other five families.

## 3. One risk — rule churn, not the open book

The open book is 99.90% offset and is carrying +3,787.57 unrealised. The loss is in the closed trades: **28 orders traded 3,459,740.28 IDR of notional — 12.16× the 284,509.04 IDR gross exposure and 3.46× the capital — and paid 6,919.48 IDR of fees, exactly 0.20% of notional.** 4 of those 28 orders (550,076.38 IDR, 15.9% of all turnover) were `reduceOnly` "orphan exit" orders, each fired after its strategy was demoted:

- XOM: demoted 1794889407125 → exit 1794889407172 (2 s), notional 137,832.88.
- IWM: demoted 1795243670044 → exit 1795243670217 (73 s), notional 135,833.29.
- NVDA: demoted 1794261521868 → exit 1794530555375 (3.1 days), notional 135,009.24.
- GLD: demoted 1794261521867 → exit 1794530555407 (3.1 days), notional 141,400.98.

The IWM round trip cost 4,564.30 IDR (4,012.94 price + 551.36 fees) on 275,679.52 IDR of notional — 0.46% of capital — and the rule was re-promoted at 1795722195574 and skipped with "no entry signal". The flip is fed by stale promotion evidence: `promotions` holds **50 records for 3 rules** (16 for AAPL-trend-fast10-slow20, 17 for GLD-momentum-lookback30-threshold0-02, 17 for IWM-mean_reversion-entry1-5-period10) — three records per 10-minute cycle from 1795712529668 to 1795722129715, each rule carrying one frozen reason text; those reasons quote a 297-bar measurement ending 2026-11-17 while the same snapshot's validation blocks record the 303-bar re-measurement ending 2026-11-25 with different numbers (AAPL sharpe 1.1508918475855954 vs 1.17; IWM held-out 1.2032 vs 0.81). The file carries no per-order P&L, so the -63,738.22 realised cannot be apportioned between signal and churn.

## 4. One opportunity — the promoted Monero rule the book never funded

`XMRUSD-mean_reversion-entry2-period30` is promoted (1795376571514, by out-of-sample-validation), validation pass on 724 bars (2024-12-02 → 2026-11-25): sharpe 1.072 (floor 1), held-out sharpe 1.434 (floor 0.5), 81 trades (floor 30), 29 held-out trades (floor 10), drawdown 23.58% (ceiling 25%); total return +100.99% (1,000,000 → 2,009,851.43), CAGR 27.55%, hit rate 49.4%, sortino 0.713. The instrument is the cleanest in the universe: XMRUSD `tradable: true`, kraken, 724 bars, 0 missing sessions, `longestHole` 0, last 517.21, ret5d +13.60%. The desk skipped it this tick ("no entry signal"), so the book carries 0.00% Monero, 0.00% crypto, 0.00% FX, 0.00% indices and 0.00% futures while 4 of 6 position slots sit empty, 933,411.28 IDR of cash is idle and 0 of 20 daily trades are used. Caveats: 23.58% drawdown is 94.3% of the 25% ceiling, sortino 0.713 is the lowest of the five promoted rules, and there is no entry signal to size yet.

## 5. One action

**QA: make the promotion write idempotent per measurement, and promote from the same record the desk demotes from.** Spec, effective the next tick:

1. Key each promotion on (strategyId, measured bar range, measured metrics) and write a record only when that key is new; store the bar range on the record. Today the writer emits 50 records for 3 rules — three per 10-minute cycle — with frozen 297-bar reason text while the validation block it writes in the same tick carries 303-bar numbers.
2. QA and the desk must read one measurement: no rule may be promoted on one bar range and demoted on another. The promotion reason for each of AAPL-trend-fast10-slow20, IWM-mean_reversion-entry1-5-period10 and GLD-momentum-lookback30-threshold0-02 must be regenerated from the same candidate record the desk's re-measurement used.
3. Interim guard until 1–2 ship: the desk must not open a position in a strategy promoted less than one tick ago, and must not re-enter a demoted strategy in the tick of its demotion. This blocks the IWM pattern that cost 4,564.30 IDR on a 275,679.52 IDR round trip.

This does not hold back the opportunity in §4: XMRUSD is not in the re-promotion loop (promoted 1795376571514, no demotion), so its first entry may proceed on its own signal and does not need to wait for 1–2. Sized at the target weight every other desk order in this file uses (15% of NAV = 139,969.48 IDR = 0.0147551 XMRUSD at the 9,486,148.61 IDR mark, derived from the implied rate 18,341.00 IDR/USD: AAPL 6,521,692.78/355.58 and GLD 6,005,760.45/327.45), the book goes to gross 424,478.52 (45.49% of NAV), leverage 0.4549, cash 793,441.80, 3 of 6 positions, all limits satisfied. The board should note the side effect: net exposure moves from −281.41 to +139,688.07 (14.97% of NAV long), the first directional net exposure this book has carried.

## What the file does not support

- **Capital** is fully supported.
- **Exposure**: positions and family buckets are supported; the files carry no sector field, no notional for instruments the book does not hold, and the market file has no IDR prices, so the universe can be counted and gated but not valued.
- **Risk**: no per-order or per-fill P&L (the realised −63,738.22 cannot be apportioned between signal and churn), no NAV or daily-return series (no VaR and no daily-loss figure against `maxDailyLossPct` 0.05), and no correlation data, so the AAPL–GLD spread figure is arithmetic and not a measured correlation.
- **Opportunity**: XMRUSD has no order in the file, so its IDR mark and unit count are derived, not stated; the file does not show that XMRUSD is uncorrelated to AAPL or GLD; and there is no entry signal as of this snapshot, so no entry exists to size today.
- **Action**: the promotion writer's code path is in neither file, so the ownership assignment cannot be confirmed from these two files; the promotion floors quoted above (sharpe 1, held-out sharpe 0.5, 30 trades, 10 held-out trades, drawdown 25%) come from the strategies' own validation notes, not from a criteria file.

## Accepted with one correction

The acceptor re-read this report against the snapshot and the registry before closing the task. Every figure checked held — the P&L bridge to the cent, the 20.0000 bps fee rate, the 12.16x turnover-to-gross multiple, the 550,076.38 IDR of orphan-exit notional, the four demotion-to-exit intervals, the IWM round trip at 4,564.30 IDR, and the XMRUSD validation block (724 bars, sharpe 1.072, held-out sharpe 1.434, 29 held-out trades, drawdown 0.2358) — with two exceptions, both corrected in place above: the promotion log holds **50** records, not 51 (16 for AAPL, 17 for GLD-02, 17 for IWM), and they arrive **three per 10-minute cycle**, not one every 600,000 ms, starting at 1795712529668. The **substance of the finding is confirmed and unchanged**: the promotion reason text is frozen at the 297-bar measurement ending 2026-11-17 while the validation block written in the same tick records the 303-bar re-measurement ending 2026-11-25 with different numbers.
