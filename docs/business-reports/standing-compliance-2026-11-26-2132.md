# Standing compliance patrol — 2026-11-26 21:32 (office clock)

VERDICT: Hard-limit posture PASS; promotion-proof completeness still FAIL — nothing material changed since the 21:22 patrol.

- Source: `state/business-snapshot.json` only; read-only patrol, no code changes, no orders placed.
- Orders: 28 total, all `filled`, each carrying `riskApproval.checkedAt` and empty `warnings`; no new order since 21:22 (latest `createdAt` 1795487567779). No order worth escalating beyond the proof gap below.
- Refusals: `refusals: []`, `refusalCount: 0` — no order or trade refused. Five decisions remain `skipped` (already at target / no entry signal), as in the baseline.
- Trades today: `risk.tradesToday` 0 of the 20/day cap; `risk.killSwitch` false.
- Order risk approval: all 28 orders were checked before fill; largest recorded `orderPctOfNav` ≈ 0.1500 (15%), inside the 20% single-order cap. Smallest notional 5,070 IDR is above the 5,000 IDR minimum.
- Risk-reducing orders: all 11 `reduceOnly: true` exits are filled with empty warnings; none blocked or refused — unchanged from baseline.
- Promotion gate on orders: only 2 of 28 orders carry on-order proof (`backingStrategy` + `strategyPromotedAt`: GLD-momentum-lookback30-threshold0 on the newest GLD sell and IWM-mean_reversion-entry1-5-period10 on one IWM exit). 16 of 17 risk-opening orders still lack on-order promotion proof — proof completeness FAIL, no improvement.
- Strategy-record inconsistency: six demoted records (XLE 10/20, XOM 10/30, XOM 15/20, XOM 10/40, JPM 1.5/10, CL 1/10) still show `validation.result: "pass"` while carrying nested `validation.refused` failures — data inconsistency unchanged.
- Promotion ledger: still orderless — the baseline's 52 entries (snapshot: 50 repeated promotion rows plus 2 demotions), all re-promotions of IWM / GLD-02 / AAPL with no match to any new order. No change in character.
- Positions: AAPL long 142,114 IDR (≈15.2% NAV) and GLD short 142,395 IDR (≈15.3% NAV), both under 20% per instrument; both symbols map to currently promoted strategies, but their opening orders did not carry on-order proof (AAPL `ord_mwd8hwod005`).
- Exposure check: NAV 933,130 IDR, gross 284,509 IDR ≈30.5% NAV (<100%); leverage 0.305x (<2x); 2 open positions (<6); drawdown 6.7% (<25%); net for the day −281 IDR (≈0.03% NAV, well inside the 5% max day loss). Realized PnL −63,738 IDR and fees 6,919 IDR are cumulative, not today's loss.
- Code-enforced limits, unchanged and never relaxed: one instrument ≤20% NAV, whole book ≤100% NAV, leverage ≤2x, drawdown ≤25%, max day loss 5%, at most 6 positions, 20 trades/day, one order ≤20% NAV.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF; not a licensed broker or adviser. This is paper-trading oversight only.
- Change summary from the snapshot alone: no new orders, no refusals, no trades today, same five skipped decisions, same proof gap and same strategy-record inconsistency. No compliance improvement to report.
