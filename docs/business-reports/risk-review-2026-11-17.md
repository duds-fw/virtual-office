# Risk & Exposure Review — 2026-11-17

**Verdict: see §6.** Every numeric hard limit is inside bounds; one limit has no
recorded measurement. Trading is simulated only (paper fills).

Source: `state/business-snapshot.json` (`generatedAt` 1794875569800, date
2026-11-17). Cross-checked against `compliance-2026-11-17.md` and
`positions-2026-11-17.md`. Values below are read from the snapshot; anything
derived is marked *derived* and shows its arithmetic.

Account: NAV **938,368.55 IDR**, cash 655,926.73, gross 282,441.81, net
282,441.81, leverage 0.30099, drawdown 6.163%, fees 5,241.61, 2 open positions.
Peak NAV is not recorded; 1,000,000 IDR is `capital.amount` and is the implied
high-water mark (*derived*: 938,368.55 / (1 − 0.06163) = 1,000,000).

## 1. Hard limits

| Limit | Cap | Current | Headroom | Status |
|---|---|---|---|---|
| Single instrument | 20% NAV | 15.1% NAV (AAPL, the larger) | 4.9 pp | PASS |
| Whole book (gross) | 100% NAV | 30.1% NAV (282,441.81) | 69.9 pp | PASS |
| Leverage | 2.0x | 0.301x | 1.699x | PASS |
| Drawdown | 25% | 6.16% | 18.84 pp | PASS |
| Daily loss | 5% | not recorded | not recorded | PASS — unverified (see note) |
| Open positions | 6 | 2 | 4 | PASS |
| Trades per day | 20 | 0 | 20 | PASS |
| Single order | 20% NAV | 15.01% (largest recorded, `orderPctOfNav` 0.150135) | 4.99 pp | PASS |

Per-instrument: AAPL 141,644.29 = 15.09% NAV, XOM 140,797.52 = 15.00% NAV;
together 282,441.81 = 30.10%. AAPL is the binding single-instrument exposure.

Note on daily loss: the snapshot carries no account-level daily-P&L or
day-start-NAV field, so the current value is **not recorded**. Observable: 0
orders today (`tradesToday` 0), so no loss was realised; the only in-day
unrealised move is AAPL +796.91. The limit is treated as PASS on absence of
activity, not on a measurement — a reporting gap, not a breach. Drawdown is
measured from the implied 1,000,000 high-water mark; the 25% ceiling puts the
NAV floor at 750,000 IDR.

## 2. Exposure analysis — the two open positions

| Symbol | Units | Mark (IDR) | Value (IDR) | % NAV | Unrealised |
|---|---|---|---|---|---|
| AAPL | 0.02179094 | 6,500,146.15 | 141,644.29 | 15.1% | +796.91 (+0.57%) |
| XOM | 0.04523739 | 3,112,414.55 | 140,797.52 | 15.0% | 0.00 (0.00%) |

Gross exposure 282,441.81 IDR = 30.1% of NAV. Net equals gross exactly
(282,441.81), so the book is 100% long with no offsetting short: there is no
hedge inside the portfolio. The only risk absorber is cash, 655,926.73 = 69.9%
of NAV.

**Concentration and correlation.** Both positions are single-name US equities
(`market: "equities"` for both) and they are the *entire* gross exposure — 100%
of invested capital in two US large-cap names, one asset class, one market, one
currency. XOM is energy and AAPL technology, so idiosyncratic drivers differ,
but both carry full US-equity beta: a market-wide or risk-off move hits both in
the same direction at close to full size, with no short leg to offset it. Two
names is thin diversification in absolute terms — one name is 15% of NAV, the
pair 30%. The book is equally weighted (15.1% / 15.0%); what is *not*
diversified is the shared equity-market factor, 30.1% of NAV, unhedged.

## 3. Stress scenario — simultaneous 5% adverse move on both positions

A 5% fall in both AAPL and XOM at the same time, with no other change:

| Item | Value (IDR) |
|---|---|
| AAPL loss (141,644.29 × 5%) | −7,082.21 |
| XOM loss (140,797.52 × 5%) | −7,039.88 |
| Total loss (282,441.81 × 5%) | **−14,122.09** |
| NAV after (938,368.55 − 14,122.09) | **924,246.45** |
| Drawdown after (*derived*, vs 1,000,000) | **7.58%** |
| Drawdown before | 6.16% |
| Change in drawdown | +1.42 pp |

- The scenario costs 1.51% of NAV. The 5% daily-loss limit equals 46,918.43 IDR
  of NAV, so this stress consumes ~30% of that limit without breaching it.
- Drawdown moves from 6.16% to 7.58%, leaving 17.42 pp of headroom to the 25%
  ceiling and NAV 174,246.45 IDR above the 750,000 floor.
- A simultaneous 20% move on both (*derived*: −56,488.36) gives NAV 881,880.18
  and drawdown 11.81% — still inside every limit. The 30% gross book, not the
  quality of the positions, is what makes the limits hard to breach.

## 4. Recommended risk actions for the next desk run

Advisory only — no orders were placed or authorised by this review.

1. **Do not add to AAPL.** At 15.1% NAV it is the binding single-instrument
   exposure; a further ~32% AAPL rally would reach the 20% trigger
   (187,673.71 IDR, AAPL above ≈8,613,600), so no top-up without a trim.
2. **Cap any new position at 15% NAV**, matching the largest order actually
   approved (15.01%). Staying at 15% keeps two full positions plus a third
   inside the 20% single-instrument cap with room for mark-to-market drift.
3. **Treat the two-name book as one equity-factor bet** when sizing the next
   entry. A third position should diversify the factor (different market or
   asset class) rather than add a third US large-cap, otherwise gross rises
   while effective diversification does not.
4. **Keep the cash buffer.** 69.9% cash is the only offset to an unhedged
   30.1% long book; spending it down to raise gross would remove the sole
   absorber in the stress case in §3.
5. **Fix the daily-loss measurement before it is relied on.** No daily-P&L or
   day-start-NAV field exists, so the 5% limit cannot be evidenced. A position
   should not be opened on the strength of a limit that cannot be measured.
6. **Sequence against position slots.** 2 of 6 used, 0 of 20 trades today — no
   limit constrains the next run; enter on signal, not on available capacity.

## 5. Open questions

- Daily-loss current value unmeasured (§1 note); inferred from zero activity.
- `positions[]` has no `strategyId`/`orderId`; links inferred from order text (G5).
- Eight limits are engine state with no ratified authority or owner (G1).

## 6. Verdict

**Verdict: GREEN — all measured limits inside bounds (gross 30.1%, leverage
0.30x, drawdown 6.16%, 2/6 positions, 0/20 trades, largest instrument 15.1%),
a simultaneous 5% adverse move on both positions costs 14,122.09 IDR and takes
drawdown only to 7.58%, but the 5% daily-loss limit is not recorded anywhere in
the snapshot and that measurement gap must be closed.**
