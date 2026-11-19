# Compliance and policy check — 2026-11-19 (Promotion phase)

Sources: `state/business-snapshot.json` (generatedAt 1795056430665, the 10:47 desk pass), `state/portfolio.json`, `state/credentials.json`,
`state/strategies.json`, `business-config.js`, `risk-engine.js`, `business-desk.js`.
Simulated trading only; no real capital anywhere.

## 1. Boundary switches

| Control | Value | Where |
|---|---|---|
| `liveTrading` | `false` | `business-config.js:49` |
| `externalPublishing` | `false` | `business-config.js:55` |
| Live/real-money credentials | **none** | `state/credentials.json` holds only principal digests (owner, ux, rm, bdc, soc, po, ns) — no broker, no API key, no live token |
| Acceptance `ac_no_live` | met | `business-config.js:172-175` |

No file in the office contains a live-trading credential or a real-money order.
Nothing in this pass enables them.

## 2. Order and fill integrity

- 23 orders, 23 fills, **every order `status: "filled"`** — no partial, no open, no rejected.
- Order↔fill reconciliation: 0 mismatches (see `reconciliation-2026-11-19.md`).
- Refusals recorded: **0** (`state/portfolio.json` `refusals: []`). Refusal recording
  landed today in `1737ffb`; all 23 orders predate it, so 0 is a true zero, not a
  recording gap for this book.
- Desk decisions this snapshot: 2 × `skipped` ("already at target"), 0 errors.

## 3. Hard limits vs. what was actually approved

Compared against every order's own `riskApproval.measured` block:

| Limit | Ceiling | Worst measured | Verdict |
|---|---|---|---|
| One order | 20% of NAV | 16.33% (largest notional 152,374 IDR vs current NAV; max approved `orderPctOfNav` 15.01%) | **held** |
| Whole book gross | 100% of NAV | `postGrossPctOfNav` max 74.96% at approval; current 30.02% | **held** |
| Leverage | 2.0x | `postLeverage` max 0.75 | **held** |
| Open positions | 6 | `postOpenPositions` max 5; current 2 | **held** |
| Trades/day | 20 | 0 today (`risk.tradesToday` 0) | **held** |
| Drawdown | 25% | 6.67% current | **held** |
| Day loss | 5% | worst `dailyChangePct` on any approval −4.85% — **under the limit but within 0.15 pp of it** | **held; reported** |
| Promoted strategy behind risk | required | both open positions trace to promoted strategies (see §4) | **held** |

All 23 approvals carry empty `warnings`.

## 4. Promotion separation of duties

- Registry: 2 promoted (`IWM-mean_reversion-entry1-5-period10`,
  `AAPL-trend-fast10-slow20`), 11 research, 0 retired.
- Both promoted carry `validation.result: "pass"` with `validatedBy:
  "quality_assurance"` and an evidence path — validated before promotion, as required.
- Promotion history retained (`strategy.js history()`, added `1737ffb`): 0 events so far.
- Independent re-validation today (`validation-2026-11-19.md`) passes both; one fail
  verdict issued (`CL-mean_reversion-entry1-period10`, in-sample Sharpe 0.992 < 1.0)
  and **nothing was promoted by this pass**.

## 5. Findings carried forward (reported, not hidden)

1. **Historical approvals lack `backingStrategy`** — all 23 predate `1737ffb`; new
   approvals carry it. Timing artifact, not a live gap.
2. **Scaling-in bypass** (`risk-engine.js:104`): adding to an existing same-side
   position counts as `opens = 0`, so the promoted-strategy test does not run for a
   risk-increasing add. One historical order (`ord_mw4fm4wv009`, NVDA buy) is an
   example. Still open.
3. **`max_position_pct` on closes** (`risk-engine.js:189`) runs without a `reduces`
   guard: an exit from a position already above 20% would itself be refused,
   contradicting the "risk-reducing order is never blocked" promise. Not triggered
   today (no position above 20%). Still open.
4. **Leverage check is inert**: `postGross/nav` is compared to both the 1.0 gross and
   the 2.0 leverage ceiling, so the 2x line can never bind before the 100% line.
   Not triggered today (max 0.75). Still open.
5. **Day-loss −4.85%** seen on one approval — the closest approach to a hard limit
   in this book's history; recorded here so the owner sees it.

## 6. Verdict

**COMPLIANT for this snapshot.** Boundaries intact, no live credential exists, all
hard limits held on every approved order, both open positions are backed by
independently validated promoted strategies, 0 refusals, 0 mismatches. Findings 2–4
are enforcement gaps in `risk-engine.js` — open, none triggered today; they are
risk-engine work, not policy exceptions, and no limit is claimed looser than code
enforces.
