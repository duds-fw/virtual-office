# Standing execution-book patrol - 2026-11-26 16:43 (UTC+8)

Source snapshot: `/home/stocks/state/business-snapshot.json` (`date` 2026-11-26, `generatedAt` **1795682592319** = 2026-11-26T08:43:12.319Z). Simulated book only: live trading OFF, real capital OFF, no real broker or real-money credentials; not a licensed broker, adviser or fund manager. **Report only - no order placed, cancelled or modified by this patrol.** Every figure below is read from that snapshot; nothing invented.

NAV 933,129.87 | cash 933,411.28 | gross 284,509.04 = 30.49% of NAV (limit 100%) | net -281.41 (net short) | leverage 0.305x (limit 2.0x) | 2 of 6 positions | drawdown 6.69% (limit 25%) | 0 of 20 trades today | unrealised +3,787.57 | realised -63,738.22 | fees paid 6,919.48 | kill switch OFF (`risk.killSwitch` = false). NAV ties: 1,000,000 - 63,738.22 - 6,919.48 + 3,787.57 = 933,129.87.

## 1. The open book

| Symbol | Market | Side | Units | priceIdr | valueIdr | Unrealised P&L | % of NAV | % of 20% cap | Promoted owner (status) | Call |
|---|---|---|---|---|---|---|---|---|---|---|
| AAPL | equities | buy (long) | 0.02179093985297899 | 6,521,692.78 | 142,113.82 | +1,266.44 | 15.23% | 76.1% | `AAPL-trend-fast10-slow20` - **promoted** | **HOLD** |
| GLD | etfs | sell (short) | 0.023709775007278763 | 6,005,760.45 | 142,395.23 | +2,521.14 | 15.26% | 76.3% | `GLD-momentum-lookback30-threshold0` - **promoted** (also `GLD-momentum-lookback30-threshold0-02` - **promoted**) | **HOLD** |

`priceIdr` is the price the snapshot carries on the position, not the trade basis. Entry derived from this snapshot's fills: AAPL long 6,463,575.25 (`fil_mwd8hwod006`, buy 0.02179093985297899); GLD short weighted-average 6,112,093.76 (`fil_mwokutrj006` sell 0.022847996072243058 @ 6,120,721.98 + `fil_mwu2xtwj002` sell 0.0008617789350357057 @ 5,883,337.14; basis 144,916.37). Both reconcile to the reported unrealised P&L. `GLD-momentum-lookback30-threshold0-02` is a second promoted GLD owner over the same lot, not a separate position. No other instrument has a promoted strategy, so no other position may be recommended.

**AAPL - HOLD.** Owner `AAPL-trend-fast10-slow20` logged "already at target" this run: the 10/20 crossover has not flipped, so this weight is the one the strategy wants. Unrealised +1,266.44, 15.23% of NAV, inside the 20% cap. Not close, not add.

**GLD - HOLD.** Both GLD owners logged "already at target" and the last GLD order carries "target weight -1.00", so the short is the wanted weight. Unrealised +2,521.14, 15.26% of NAV, inside the 20% cap. Not close, not add.

**Nothing has changed since the 16:23 patrol.** Same two lots, same units, same entry, same P&L, same NAV, cash, gross, fees, drawdown, kill switch, trades today, and the same five skips. The only new facts in this run are the refreshed promotion stamps and a fresh desk re-measurement of `GLD-momentum-lookback30-threshold0` (validation at 1795682592152 = 08:43:12.152Z, result pass: sharpe 1.43, held-out sharpe 1.63, 97 trades, 26 held-out trades, drawdown 13.9%). No reason to trade, so none is proposed.

## 2. The book's move this run

- **Orders on record: 28** (`orders` L39-872), all `status: filled`, all `source: desk`. **Fills: 28** (`fills` L873-1182), one per order, nothing working or unmatched. Orders placed today **0**, fills today **0**; latest order on record is `ord_mwu2xtwj001` (GLD sell @ 5,883,337.14, filled), dated 2026-11-24.
- **Trades today: 0 of 20** (`risk.tradesToday` = 0, `risk.limits.maxDailyTrades` = 20). Decision-only tick.
- **Kill switch: OFF** (`risk.killSwitch` = false; the kill-switch file named in the limits is `risk-kill-switch`, and the file's presence on disk is not a snapshot field).
- **Decisions this run: 5, every one a skip** (`decisions` L2694-2725) - one per promoted strategy, nothing skipped silently:

| strategyId | Symbol | Action | Reason (verbatim) |
|---|---|---|---|
| `GLD-momentum-lookback30-threshold0` | GLD | skipped | already at target |
| `IWM-mean_reversion-entry1-5-period10` | IWM | skipped | no entry signal |
| `AAPL-trend-fast10-slow20` | AAPL | skipped | already at target |
| `XMRUSD-mean_reversion-entry2-period30` | XMRUSD | skipped | no entry signal |
| `GLD-momentum-lookback30-threshold0-02` | GLD | skipped | already at target |

Two skipped **entry signals** (IWM, XMRUSD - both flat, no position) and three "already at target" (AAPL, both GLD owners).

## 3. Refusals made by the strategy layer this run

Order-level refusals: **`refusals: []`, `refusalCount: 0`** - no order was refused this run, because no order was proposed.

Promotion-level refusals, stamped this run in each candidate's `validation.refused` block (2026-11-26T08:43:12Z). A refusal is the gates working, not an error:

| Candidate id | Refused at | Exact refusal reason |
|---|---|---|
| `CL-mean_reversion-entry1-period10` | 2026-11-26T08:43:12.083Z | 9 out-of-sample trades is below 10 |
| `JPM-mean_reversion-entry1-5-period10` | 2026-11-26T08:43:12.106Z | sharpe 0.55 is below 1 |
| `XLE-trend-fast10-slow20` | 2026-11-26T08:43:12.114Z | out-of-sample sharpe -1.14 is below 0.5 |
| `XOM-trend-fast10-slow30` | 2026-11-26T08:43:12.122Z | out-of-sample sharpe 0.31 is below 0.5 |
| `XOM-trend-fast10-slow40` | 2026-11-26T08:43:12.129Z | out-of-sample sharpe 0.02 is below 0.5; 24 trades is below 30 |
| `XOM-trend-fast15-slow20` | 2026-11-26T08:43:12.137Z | out-of-sample sharpe -0.36 is below 0.5 |

Promoted in the newest round (08:42:09Z): `AAPL-trend-fast10-slow20`, `GLD-momentum-lookback30-threshold0-02`, `IWM-mean_reversion-entry1-5-period10` - the same three as the previous round. `strategies` carries 17 candidates, 5 of them `promoted`.

## 4. Execution judgement

The desk acts on nothing right now, and that is the correct answer: both live positions sit exactly at their promoted strategy's target weight with open gains, no risk gate is binding (30.49% of a 100% gross limit, 0.305x against a 2.0x leverage limit, 6.69% drawdown against a 25% ceiling, 0 of 20 trades used, kill switch OFF), and every one of the five promoted strategies returned a skip. The next action is therefore signal-driven, not discretionary: `IWM-mean_reversion-entry1-5-period10` and `XMRUSD-mean_reversion-entry2-period30` are the two that logged "no entry signal", so they are the candidates that could open new exposure - and any such order needs a promoted strategy behind it plus the deterministic risk engine's approval of size, notional floor and post-trade position weight. Note the asymmetry that governs both cases: a **risk-reducing order is never blocked** - the four orphan exits on record (IWM, XOM, GLD, NVDA) were all `reduceOnly: true` and all filled even when their strategy was not promoted - whereas **a new order needs both** a promoted strategy and risk-engine approval, and neither gate will pass here. So: hold AAPL, hold GLD, watch IWM and XMRUSD for an entry signal, and treat a risk-reducing exit as always available if a gate ever forces one.

## 5. Closing

Simulated capital only. Live trading OFF. Real capital OFF. External publishing OFF.

Source: `/home/stocks/state/business-snapshot.json` - `account` L8-18, `positions` L19-38, `orders` L39-872 (28), `fills` L873-1182 (28), `risk` L1183-1198, `strategies` L1199-2692 (17; 5 promoted), `decisions` L2694-2725, `refusals`/`refusalCount` L2726-2727, `promotions` L2728-3029, `demotions` L3030-3043.
