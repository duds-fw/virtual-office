# Open Positions & Portfolio Review — 2026-12-06

**Desk:** trader_execution · simulated capital only (1,000,000 IDR); no live broker, no real capital, no external publishing.
**Sources:** `state/business-snapshot.json` (date 2026-12-06, generated 2026-12-05T20:20:49Z = 03:20 Asia/Jakarta) and `state/business-market.json` (same date). All figures are read from those two files.

## 1. The book

| Item | Value |
|---|---|
| NAV | **926,880.24 IDR** |
| Cash | 926,880.24 IDR |
| Gross (committed notional) | 278,401.40 IDR = **30.04% of NAV** |
| Net | 0 (one short, one long) |
| Realised P&L (cumulative) | −63,926.09 IDR (−6.39% of capital) |
| Fees paid (cumulative) | 9,193.67 IDR |
| Unrealised P&L (both legs) | 0.00 IDR |
| Drawdown | 7.31% (ceiling 25%) |
| Open positions | **2 of 6** |
| Trades today | **0 of 20** |
| Kill switch | **off** (`risk.killSwitch: false`) |

1,000,000 − 63,926.09 (realised) − 9,193.67 (fees) + 0 (unrealised) = 926,880.24 = NAV = cash: open notional is carried as committed exposure for the limits, not as a cash debit. The two legs are equal at 139,200.70 IDR each.

## 2. The eight hard limits, measured

| # | Limit | Ceiling | Measured | Headroom | Verdict |
|---|---|---|---|---|---|
| 1 | One instrument ≤ 20% NAV | 185,376.05 | GLD 15.02%, XMRUSD 15.02% | 4.98 pp / 46,175.35 IDR | **CLEAR** |
| 2 | Book ≤ 100% NAV | 926,880.24 | 30.04% (278,401.40) | 69.96 pp / 648,478.84 | **CLEAR** |
| 3 | Leverage ≤ 2x | 2.00x | 0.30x | 1.70x | **CLEAR** |
| 4 | Drawdown ≤ 25% | 25% | 7.31% | 17.69 pp | **CLEAR** |
| 5 | No day loss > 5% | −5% | 0.00% today (no fills, no re-mark) | 5.00 pp | **CLEAR** |
| 6 | ≤ 6 open positions | 6 | 2 | 4 | **CLEAR** |
| 7 | ≤ 20 trades a day | 20 | 0 | 20 | **CLEAR** |
| 8 | One order ≤ 20% NAV | 20% | largest of the last 30 orders 151,693.69 IDR (`ord_mw2yqwkb005`, GLD buy) = 15.82% of NAV then | 4.18 pp | **CLEAR** |

**Nothing is near a limit and nothing is breached.** Tightest is limit 1: 15.02% against 20% — 46,175.35 IDR of notional, a 33.17% adverse move before breach. Limit 5 reads 0.00% because today had no fills and no re-mark; the last daily change in the file is −0.82% (`ord_mx9uqthk011.riskApproval.measured.dailyChangePct`, 2026-12-05), itself two days stale.

## 3. The book at a glance

| # | Symbol | Market family | Side | Units | Entry (IDR) | Mark (IDR) | Notional (IDR) | % NAV | To 20% limit | Unrealised |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | GLD | ETFs (nasdaq) | sell | 0.0217992519 | 6,385,572.37 | 6,385,572.37 | 139,200.70 | 15.02% | 4.98 pp / 46,175.35 IDR | 0.00 |
| 2 | XMRUSD | crypto (kraken) | buy | 0.0269305882 | 5,168,869.67 | 5,168,869.67 | 139,200.70 | 15.02% | 4.98 pp / 46,175.35 IDR | 0.00 |

Both instruments are `tradable: true`. Both entries are exactly the 2026-12-04 close (GLD 346.91 USD, XMRUSD 280.81 USD) at 18,407 IDR/USD — still the last close the office holds (`to: 2026-12-04`, `ageDays: 2`).

## 4. GLD short

**Backing strategy `GLD-momentum-lookback30-threshold0`** — promoted (`"status": "promoted"`, snapshot line 1642; `"symbols": ["GLD"]`; momentum, params `{lookback: 30, threshold: 0}`; `promotedAt` 2026-12-06T20:20:48Z by quality_assurance; validation pass).

**Decision and fill:** order `ord_mx9uqtf0007` (reason `"target weight -1.00"`) → fill `fil_mx9uqtf0008`, 2026-12-05T03:27:42.444Z, 0.0217992519 units @ 6,385,572.37 IDR, notional 139,200.70; risk approval `warnings: []`, `backingStrategy.id` = the strategy above. The prior short was closed 45 ms earlier by `fil_mx9uqtdr006` at the same price, so this is the fresh −1.00 target weight, not a roll.

**Unrealised 0.00 IDR.** Mark = entry because no session has closed since the fill (last close 2026-12-04; the fill was struck at that close on 2026-12-05). It does **not** mean the leg is flat or riskless — the office has not re-priced it and the mark is two sessions stale. The desk's real result is realised −63,926.09 plus fees 9,193.67; the open legs add 0.00.

**What would close it.** The record carries **no stop, no target, no exit level** (params `{lookback: 30, threshold: 0}` only), so no price forces the leg out. Only: (1) momentum target-weight flip −1.00 → +1.00 (`"target weight changed sign"`, as on `ord_mx9uqtdr005`); (2) **demotion** — demoted twice before (2026-11-11 by `desk-remeasurement`), and a demotion orphans the leg, closed as `"orphan exit"` (`ord_mwe95qfj003`); (3) **limit breach** at 185,376.05 IDR, 46,175.35 IDR away (33.17% adverse move); (4) a book-level kill (25% drawdown, 5% day loss, kill switch), which takes the whole book.

## 5. XMRUSD long

**Backing strategy `XMRUSD-mean_reversion-entry2-period30`** — promoted (`"status": "promoted"`, snapshot line 2612; `"symbols": ["XMRUSD"]`; mean_reversion, params `{period: 30, entry: 2}`; `promotedAt` 2026-12-06T20:20:48Z by qa; validation pass, sharpe 1.13 floor 1, held-out sharpe 1.60 floor 0.5, 82 trades floor 30, 30 held-out trades floor 10, drawdown 23.6% ceiling 25%).

**Decision and fill:** order `ord_mx9uqthk011` (reason `"target weight 1.00"`) → fill `fil_mx9uqthk012`, 2026-12-05T03:27:42.536Z, 0.0269305882 units @ 5,168,869.67 IDR, notional 139,200.70; risk approval `warnings: []`, `backingStrategy.id` = the strategy above.

**Unrealised 0.00 IDR.** Same cause: the mark equals the entry because no close has printed since 2026-12-04. It does **not** mean the long is unmarked and therefore safe. XMRUSD's −21.42% session was the move that *produced* the 2026-12-04 close, so the fall happened **before** the entry and is already inside the 5,168,869.67 entry price — not a loss on this leg. What 0.00 does not say is what has happened since: no bar after 2026-12-04 is recorded, so for a continuously traded instrument any move since is unmeasured, not zero. Read the leg as a long into a market −31.05% over five bars and −40.34% over twenty, marked two sessions ago.

**What would close it.** The record carries **no stop, no target, no exit level** (params `{period: 30, entry: 2}` only), so nothing in the record forces the leg out. Only: (1) mean-reversion target-weight flip 1.00 → −1.00 (`"target weight changed sign"`, as on `ord_mx1fabgw005`); (2) **demotion** — `demotedAt: null` today, so nothing stands against it now, but a demotion orphans the leg and triggers the orphan-exit close; (3) **limit breach** at 185,376.05 IDR, 46,175.35 IDR away; (4) a book-level kill. Its own measured drawdown is 23.6% against a 25% ceiling — the least comfortable promoted record in the book on that measure.

## 6. Orphan check — no position without a promoted strategy

**No orphan position exists today; both open positions are backed by a promoted strategy.**

| Position | Symbol | Backing strategy | `status` in `strategies` | `symbols` |
|---|---|---|---|---|
| 1 | GLD | `GLD-momentum-lookback30-threshold0` | `"promoted"` (line 1642) | `["GLD"]` |
| 2 | XMRUSD | `XMRUSD-mean_reversion-entry2-period30` | `"promoted"` (line 2612) | `["XMRUSD"]` |

Both opening fills name the backing strategy in their risk approval (`warnings: []`). The risk engine refuses to open a position without a promoted strategy, and the book agrees: the other two promoted strategies (`IWM-mean_reversion-entry1-5-period10`, `AAPL-trend-fast10-slow20`) are flat. Nothing open without a promoter; nothing promoted holding a position it should not.

## 7. The desk's decisions today

All four entries in `decisions` are `skipped`; no order was placed today (`tradesToday: 0`):

| strategyId | symbol | action | reason |
|---|---|---|---|
| `GLD-momentum-lookback30-threshold0` | GLD | skipped | already at target |
| `IWM-mean_reversion-entry1-5-period10` | IWM | skipped | no entry signal |
| `AAPL-trend-fast10-slow20` | AAPL | skipped | no entry signal |
| `XMRUSD-mean_reversion-entry2-period30` | XMRUSD | skipped | already at target |

Caveat: the snapshot keeps only these four most recent entries, so **none created the open positions** — the two "already at target" decisions say the desk wants the existing −1.00 and +1.00 target weights to stand, which is why both legs are held. The decisions that opened the legs survive only in the order and fill records above.

## 8. Closing calls

- **GLD short — HOLD.** Promoted `GLD-momentum-lookback30-threshold0` still wants the −1.00 target weight; 15.02% of NAV, 46,175.35 IDR to the limit; unrealised 0.00 on a stale mark. Close only on a momentum sign flip, a demotion, or a limit breach.
- **XMRUSD long — HOLD.** Promoted `XMRUSD-mean_reversion-entry2-period30` still wants the +1.00 target weight; 15.02% of NAV, same headroom; unrealised 0.00 on a stale mark, the −21.42% session inside the entry price, not a loss on the leg. Close only on a mean-reversion sign flip, a demotion, or a limit breach.
- **Book — no action.** All eight hard limits CLEAR, nothing near, nothing breached; kill switch off; 2 of 6 positions and 0 of 20 trades used today.

## 9. Open questions for the record

1. **Marks are two sessions stale** — `avgPriceIdr == priceIdr` on both legs; the unrealised 0.00 is a measurement artefact, not evidence the book is unchanged.
2. **No price-based exit on either leg** — both promoted records carry only signal params, so a limit breach or a demotion is the only hard close trigger.
3. **Decision log is short** — the 2026-12-05 decisions that opened the two legs are not in the snapshot.
4. **Unrelated data:** `CL` is `tradable: false`, `GC` has no cached series; no position depends on either, so both legs are executable if a close is needed.

*Simulated capital only. The office is not a licensed broker, adviser or fund manager; live trading, real capital and external publishing are off.*
