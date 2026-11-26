# Standing execution-book patrol - 2026-11-26 16:23 (UTC+8)

Simulated book, Virtual Stockbroker office: live trading OFF, real capital OFF, no real broker or real-money credentials; not a licensed broker, adviser or fund manager. No order placed. All numbers from `/home/stocks/state/business-snapshot.json` (2026-11-26, `generatedAt` 1795681379606); nothing invented.

NAV 933,129.87 | cash 933,411.28 | gross 284,509.04 = 30.49% of NAV (limit 100%) | net -281.41 (net short) | leverage 0.305x (limit 2.0x) | 2 of 6 positions | drawdown 6.69% (limit 25%) | 0 of 20 trades today | unrealised +3,787.57 | realised -63,738.22 | fees 6,919.48 | kill switch OFF. NAV ties: 1,000,000 - 63,738.22 - 6,919.48 + 3,787.57 = 933,129.87.

## 1. The open book

| Symbol | Family | Side | Units | Entry | Last | Value | % NAV | Unrealised | Promoted strategy behind it |
|---|---|---|---|---|---|---|---|---|---|
| AAPL | equities | buy | 0.02179093985297899 | 6,463,575.25 | 6,521,692.78 | 142,113.82 | 15.23% | +1,266.44 | `AAPL-trend-fast10-slow20` |
| GLD | etfs | sell (short) | 0.023709775007278763 | 6,112,093.76 wtd avg | 6,005,760.45 | 142,395.23 | 15.26% | +2,521.14 | `GLD-momentum-lookback30-threshold0` |

Prices and value in IDR; gross 284,509.04 = 30.49% of NAV, unrealised total +3,787.57, 5 promoted strategies in force. Entry is not a `positions` field, it is derived from the opening fills: AAPL `fil_mwd8hwod006` @ 6,463,575.25; GLD short basis 144,916.37 / 0.023709775007278763 = 6,112,093.76 (`fil_mwokutrj006` + `fil_mwu2xtwj002`); both reconcile to the reported unrealised. `GLD-momentum-lookback30-threshold0-02` is a second promoted GLD owner, no separate lot. No promoted strategy covers any other instrument, so no position elsewhere may be recommended.

## 2. The desk's decisions this tick

| Strategy | Symbol | Action | Reason (verbatim) |
|---|---|---|---|
| `GLD-momentum-lookback30-threshold0` | GLD | skipped | already at target |
| `IWM-mean_reversion-entry1-5-period10` | IWM | skipped | no entry signal |
| `AAPL-trend-fast10-slow20` | AAPL | skipped | already at target |
| `XMRUSD-mean_reversion-entry2-period30` | XMRUSD | skipped | no entry signal |
| `GLD-momentum-lookback30-threshold0-02` | GLD | skipped | already at target |

Five decisions, all `skipped`, covering all five promoted strategies: two "no entry signal" (IWM, XMRUSD - flat), three "already at target" (AAPL, both GLD owners). Decision-only tick: `risk.tradesToday` 0, no order created.

## 3. Candidate strategies refused promotion this tick

All six stamped `2026-11-26T08:22:59Z` (16:22:59 local) in each strategy's `validation.refused` block.

| Candidate id | Exact refusal reason |
|---|---|
| `CL-mean_reversion-entry1-period10` | 9 out-of-sample trades is below 10 |
| `JPM-mean_reversion-entry1-5-period10` | sharpe 0.55 is below 1 |
| `XLE-trend-fast10-slow20` | out-of-sample sharpe -1.14 is below 0.5 |
| `XOM-trend-fast10-slow30` | out-of-sample sharpe 0.31 is below 0.5 |
| `XOM-trend-fast10-slow40` | out-of-sample sharpe 0.02 is below 0.5; 24 trades is below 30 |
| `XOM-trend-fast15-slow20` | out-of-sample sharpe -0.36 is below 0.5 |

Demoted on the same cycle: `XOM-trend-fast10-slow30` (oos sharpe 0.31 < 0.5), `CL-mean_reversion-entry1-period10` (9 oos trades < 10). Promoted this round: `AAPL-trend-fast10-slow20`, `GLD-momentum-lookback30-threshold0-02`, `IWM-mean_reversion-entry1-5-period10`. The top-level `refusals: []` / `refusalCount: 0` is the order-refusal list, not this promotion list.

## 4. Order and fill record

Orders placed today **0**; orders refused today **0** (`refusals: []`, `refusalCount: 0`); fills today **0**. On record: **28 orders**, all `status: filled`, `source: desk`, and **28 fills** - one per order, nothing working or unmatched. Fee cost today **IDR 0**; cumulative `account.feesPaid` **IDR 6,919.48** (per-fill rate: not present in snapshot). Latest order `ord_mwu2xtwj001` (GLD sell 0.0008617789350357057 @ 5,883,337.14, filled), 2026-11-24 10:32 local. Four orphan exits (IWM, XOM, GLD, NVDA) were risk-reducing (`reduceOnly: true`) and filled - exits were never blocked.

## 5. What I would close

| Symbol | Action | Why |
|---|---|---|
| AAPL (long, 15.23% NAV) | **HOLD** - not close, not add | Owner `AAPL-trend-fast10-slow20` logged "already at target": the 10/20 crossover has not flipped, so the strategy wants this exact weight; +1,266.44, under the 20% cap. |
| GLD (short, 15.26% NAV) | **HOLD** - not close, not add | Both GLD owners logged "already at target" and the last GLD order carries "target weight -1.00": the short is the wanted weight; +2,521.14, under the 20% cap. |

**Nothing has changed since the 16:05 patrol** - same NAV, cash, gross, lots, P&Ls, fees, drawdown, kill switch, trades and the same five skips; only new is the 16:22 promotion round. No add: both owners sit at target weight, so any size increase would have no strategy behind it.

## 6. Next entry candidates

| Strategy (promoted) | Symbol | Blocker (verbatim) |
|---|---|---|
| `IWM-mean_reversion-entry1-5-period10` | IWM | no entry signal |
| `XMRUSD-mean_reversion-entry2-period30` | XMRUSD | no entry signal |

Nearest is IWM (period 10, entry 1.5 sigma is the tighter band; XMRUSD is period 30, entry 2 sigma); distance to trigger: not present in snapshot. Both are signal-blocked, not risk-blocked - on a signal the order passes every gate. AAPL and the GLD owners hold target weight and act only on a target-weight flip.

## 7. Verdict

Two positions at 30.49% of NAV, each at its promoted strategy's target weight and each carrying an open gain; no risk gate binding, no order written this tick. The desk was informed, not idle - all five promoted strategies were evaluated, and the 16:22 promotion round refused six candidates on measurable grounds (sharpe and trade-count floors) while re-promoting AAPL, GLD-02 and IWM. I hold both positions; the next action comes from IWM or XMRUSD printing an entry signal.

## Source

`/home/stocks/state/business-snapshot.json`: `account` L8-18 | `positions` L19-38 | `orders` L39-872 (28) | `fills` L873-1182 (28) | `risk` L1183-1198 | `strategies` L1199-2692 (17; 5 promoted) | `decisions` L2694-2725 | `refusals` L2726-2727 | `promotions` L2728-3029 | `demotions` L3030-3043.
