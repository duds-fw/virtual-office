# Risk Model and Limit Review — 2026-12-02

Book: NAV 938,080.50 IDR (reconciled, 5/5 checks), gross 286,233.20 (30.51%), leverage 0.3046x on 285,762.60 IDR committed, drawdown 6.19% off the 1,000,000 peak, 2 positions (AAPL long 15.10%, GLD short 15.41%), 0 trades today, kill switch off. Five strategies promoted — GLD ×2 (`GLD-momentum-lookback30-threshold0` and `…-threshold0-02`), IWM, AAPL, XMRUSD; only AAPL and the first GLD strategy hold a position. Simulated capital only: no live broker, no real capital. Sources: `risk-engine.js` (rules at lines 195–358), `state/business-snapshot.json` (`risk.limits` 1282–1293, `positions` 20–41), `docs/business-reports/risk-2026-12-02.md`.

## Limits vs. book (all retained)

| Rule → enforcing code | Constant | Cap | Measured today | Headroom | State |
|---|---|---|---|---|---|
| `max_position_pct` L251 (+ L337 warn) | `maxPositionPct: 0.2` | 20% NAV = 187,616.10 | GLD 15.41%, AAPL 15.10% | 4.59pp / 43,019.52 IDR (GLD) | Exercised, 77% of cap |
| `max_order_notional` L220 | `maxOrderNotionalPct: 0.2` | 20% NAV = 187,616.10 | 0 orders today; largest opening order in window 150,000 = 15.99% | 4.01pp / 37,616.10 IDR | Never fired |
| `min_notional` L229 | `minNotionalIdr: 5000` | floor 5,000 | no order today; smallest opening order 5,070.14 | 70.14 IDR | Applied to all 30 fills |
| `max_gross_exposure` L265 (+ L343 warn) | `maxGrossExposurePct: 1` | 100% NAV = 938,080.50 | 286,233.20 = 30.51% | 69.49pp / 651,847.30 IDR | Measured, far |
| `max_leverage` L297 | `maxLeverage: 2` | 2.0x | 0.3046x | 1.6954x / 1,590,398.40 IDR | Never fired |
| `max_drawdown` L195 | `maxDrawdownPct: 0.25` | 25% → NAV 750,000 | 6.1919% | 18.81pp / 188,080.50 IDR | Never fired, no warning |
| `max_daily_loss` L205 (+ L353 warn) | `maxDailyLossPct: 0.05` | 5% → NAV 893,720.56 | −0.2847% | 4.715pp / 44,359.94 IDR | Never fired |
| `max_open_positions` L312 | `maxOpenPositions: 6` | 6 | 2 | 4 | Counted, far |
| `max_daily_trades` L325 | `maxDailyTrades: 20` | 20 | 0 | 20 | Never fired |

The 20% per-instrument cap is the only limit under meaningful load: GLD consumed 77.1% of it, 0.59pp short of the engine's own 80% warning line (`near`, L336). Every other limit is at least 2.5x from binding. Marks in this snapshot (AAPL 141,636.62, GLD 144,596.58) differ by <0.2% from the exposure review's (141,898.90 / 144,864.34); no conclusion changes.

## Rules fired vs. never tested

No risk rule fired: `violations: []`, `warnings: []`, `refusals: []`, and no order was offered today (`tradesToday: 0`). Never evidenced in the record: `max_drawdown`, `max_daily_loss`, `max_leverage`, `max_daily_trades`, `max_order_notional`, `max_gross_exposure`, and all three warning rules `near_max_position`, `near_max_gross`, `near_daily_loss` (L337–358). That is a coverage gap, not a safety proof — and from the record alone a rule that never fires and a rule that cannot fire are indistinguishable, which is why the accumulation case below is tested by reading the code rather than the history.

## Can the two GLD strategies breach the 20% cap by accumulating?

No, on the current code. The position rule is per **symbol**, not per strategy: `existing` is the stored GLD position and `postPositionValue = positionValue + notional` (L245–248), so the second strategy's order is measured against units the first already holds. The sides are not netted either — the check uses `Math.abs(existing.units * price.idr)` (L245), so a long GLD order against the existing short is added, not offset, making the check stricter than a net-exposure reading. Each individual order is separately capped at 20% of NAV (L220), so no single fill can jump the cap, and the symbol's remaining allowance is 43,019.52 IDR however it is split between `GLD-momentum-lookback30-threshold0` and `…-02`. What remains is drift, not accumulation: a rising GLD price lifts the short's absolute exposure, so GLD needs a ~29.8% adverse move with no order at all to reach 20% (20 ÷ 15.414), and the engine re-checks only when an order arrives.

## Control gaps

All checks are order-time. Drawdown, daily loss, order notional, position and gross are recomputed only inside `evaluate()`, so a mark-driven breach produces no refusal and no record until the desk submits something. Drawdown has no warning at all — `near()` covers only position, gross and daily loss (L337–358) — so 6.19% can become 25% silently while `tradesToday` is 0. `peakNav` advances only on the daily mark-to-market, so the drawdown figure is as fresh as the last mark. Both drawdown and daily loss sit inside `if (!reduces)` (L194), which is right for unwinding but means a breach is only ever surfaced by a non-reducing order.

The leverage rule does **not** read gross: it divides `acct.committedNotional` by NAV (L288–293), which today is 285,762.60 = Σ units × avgPrice, against gross 286,233.20 = Σ units × mark. The 11-02 review called leverage a "dead alias" and today's exposure review repeated that as Finding 1 against a `postGross / NAV` implementation; the code now on disk computes a distinct quantity, so the 2.0x cap is a live backstop that binds when a fallen book can no longer be unwound, and it tightens as NAV falls even with gross unchanged.

## Residual risk

The sharpest residual risk is a drawdown that accumulates with no order flow to catch it. Every brake in the engine is evaluated when an order is offered, the desk offered nothing today, and drawdown — the only limit that grows from mark-to-market alone — has neither a warning nor a scheduled check. A single position carrying a 23.6% backtest max drawdown (XMRUSD-mean_reversion-entry2-period30, currently zero exposure but promoted, 1.4pp under the 25% promotion ceiling) re-opening into a falling book would take the account from a comfortable 6.19% to the brake with no interim signal, and the 25% threshold at NAV 750,000 would then surface as a refusal on the next order rather than as a brake. Kill switch off and every figure here simulated, so the exposure is to simulated NAV credibility and to a promotion decision being taken on a stale risk picture — not to real capital.

## Findings (reported only — no limit, no code, no state changed)

- The leverage cap's basis changed between reviews (committed notional, not gross); the documentation for 11-02 and 12-02 still describes the gross alias and should be corrected before either is relied on.
- Drawdown, leverage, open-position and daily-trade limits have no early warning; only the refusal itself reports them.
- The 20% per-instrument cap is sound against accumulation and is the one limit actually exercised — 43,019.52 IDR of GLD allowance is all that stands between the book and its only binding ceiling.

File: /home/stocks/virtual-office/docs/business-reports/risk-model-2026-12-02.md — Verdict: all nine limits in force and correctly stricter than or equal to 20%/100%/2x/25%/5%/6/20; the GLD concentration cannot breach 20% by accumulation; six limits and all three warnings are untested; the sharpest residual risk is an order-flow-independent drawdown that no rule or warning observes.
