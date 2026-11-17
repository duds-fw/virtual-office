# Compliance & Policy Check — 2026-11-17

**Verdict: gap** — no trading breach today (0 orders, every limit inside bounds), but the promotion ledger contradicts its own demotions and the snapshot records no refusals.

Desk: Virtual Stockbroker Company — simulated instruments, simulated fills (paper only).
Evidence: `state/business-snapshot.json` (date 2026-11-17). Authority: `docs/agency-decisions.md` (D1–D11).

## 1. Orders placed today — none
- Orders created on 2026-11-17: **0**. Orders total **21**, fills total **21** (every order `filled`).
- `tradesToday` **0 / 20** (`maxDailyTrades`); kill switch **off**.
- Desk run today: 4 decisions, all `skipped` — IWM and JPM "no entry signal", AAPL and XOM "already at target". Promotions today: **0** (`promotions: []`).
- Consequence: no order today carries a risk approval or a strategy promotion.
- Most recent order is `ord_mwg5m68m001` (XOM buy, 0.04524 units, 140,797.52 IDR), created ~2.7 days before the snapshot. It carried a risk approval with 0 warnings: postPosition 15% of NAV, postGross 30.09%, postLeverage 0.30, postOpenPositions 2, and reason `XOM-trend-fast30-slow40` (status `promoted`).

Account: NAV 938,368.55 IDR, cash 655,926.73, gross 282,441.81 (30.1%), drawdown 6.16%, fees 5,241.61, 2 open positions.

## 2. Orders refused — none refused today
All 21 orders are `filled`, `decisions` holds only the four skips, and the snapshot has no refused/rejected collection. "None refused today" is therefore the absence of a refusal, not a recorded verification of one — see G2.

## 3. Open risk without a promoted strategy — none
Check performed: for each open position, the reason string of the most recent fill in that symbol was resolved to a strategy `status`.

| Position | Value (IDR) | Opening order / strategy | Strategy status |
|---|---|---|---|
| AAPL | 141,644.29 | `ord_mwd8hwod005` · AAPL-trend-fast10-slow20 | promoted |
| XOM | 140,797.52 | `ord_mwg5m68m001` · XOM-trend-fast30-slow40 | promoted |

Result: **0 positions and 0 orders opened risk on an unpromoted strategy.** Caveat: positions carry no `strategyId`, so the link is inferred from order text (G5).

## 4. Gaps and ambiguities
Snapshot limits: maxPositionPct **20%**, maxGrossExposurePct **100%**, maxLeverage **2x**, maxDrawdownPct **25%**, maxDailyLossPct **5%**, maxOpenPositions **6**, maxDailyTrades **20**, maxOrderNotionalPct **20%** (minNotionalIdr 5,000). Measured: gross 30.1%, leverage 0.30, drawdown 6.16%, 2/6 positions, 0/20 trades, largest order 15.01% of NAV, largest post-position 15% — all inside.

- **G1** `agency-decisions.md` contains no risk-limit, promotion or licensing clause (D1–D11 govern the board, pipeline, budget, version control). The eight limits above are engine state with no ratified authority and no named owner for changing them.
- **G2** Refusal path unobservable: 21/21 filled, every `riskApproval.warnings` empty, no refusal array — nothing shows the risk gate can refuse.
- **G3** Validation contradicts demotion: XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, XOM-trend-fast10-slow40 and XOM-trend-fast15-slow20 all hold `validation.result: "pass"` while `demotedAt` is set with a note naming the failing metric (oos Sharpe 0.17, -0.03, 24 trades, 0.40). XLE-10/20's validation notes cite Sharpe 1.81/2.26 on 61/14 trades, not its own recorded 1.95/0.17 on 43/17.
- **G4** Demotion without actor: XOM-trend-fast15-slow20 has `demotedAt` set and `demotedBy: null`; promoter identity is mixed (`quality_assurance` vs `out-of-sample-validation`, which is not a roster role).
- **G5** No position provenance: `positions[]` has no `strategyId`/`orderId`, so §3 is inferable only from free-text order reasons.
- **G6** Verdict ledger incomplete: XLE-trend-fast10-slow30 (oos Sharpe -1.66) and CL-mean_reversion-entry1-period10 both sit at `validation: null` and appear in neither `decisions` nor `demotions`.
- Residual (not a gap): largest recorded intraday move was -4.85% on the IWM entry, leaving 0.15pp of headroom under the 5% daily-loss limit.

## 5. Licensing
This office is **not** a licensed broker, investment adviser or fund manager, and does not present itself as one. Trading is simulated only — strategy notes record the policy `paper_only, tradable_instrument, validated`, consistent with D8.1/D8.2: "The office is not certified to any standard and no clause may be presented as evidence of conformity." No compliance claim is created by this report.
