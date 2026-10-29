# Compliance Check — 2026-10-29

Source: `/home/stocks/state/business-snapshot.json` (generated 2026-10-29). Scope: orders, risk approvals, refusals, non-promoted risk openings, and control gaps. Values in IDR.

## Account / limit posture
- NAV 1,082,557; cash 554,198; gross 528,358; leverage 0.49; drawdown 6.0%; open positions 3; trades today 7/20.
- No kill switch active. Limits in force: max position 20%, max gross exposure 100%, max leverage 2.0, max drawdown 25%, max daily loss 5%, min notional 5,000, max order notional 20%.

## Orders and risk approvals (7 filled, 7 risk-approved)
| Order | Symbol | Side | Notional IDR | Status | Risk warnings |
|---|---|---|---|---|---|
| ord_mvtj4m88003 | XOM | buy | 9,100 | filled | none |
| ord_mvtj4m65001 | XLE | buy | 10,344 | filled | none |
| ord_mvsg6886001 | JPM | sell | 76,296 | filled | near_max_position (20% limit) |
| ord_mvseyvfn003 | XOM | buy | 172,128 | filled | none |
| ord_mvseyver001 | XLE | buy | 99,355 | filled | none |
| ord_mvsew8ai017 | XLE | buy | 149,976 | filled | none |
| ord_mvsew86v015 | JPM | buy | 80,000 | filled | none |

- Largest order notional was 15.0% of NAV (under the 20% cap). JPM sell was reduce-only and post-trade JPM sits at ~19.96% of NAV, leaving ~0.04 percentage points (≈433 IDR) of headroom; no new JPM buy may be approved.

## Refusals recorded
- None in the snapshot: every order shows `status: filled` with a populated `riskApproval`, and `risk.killSwitch` is false. There is no refused/blocked order or denial-reason record in state.

## Non-promoted risk openings
- `desk_promoted` (XLE) is marked `status: promoted` yet has `metrics: null`, `validation: null`, `promotedAt: null`, `promotedBy: null`; it still drove ~259.7k IDR of XLE exposure across three buys.
- `strat_test_weak_metrics` carries `validation.result: pass` while its notes document failure of all five thresholds (Sharpe 0.4, drawdown 40%, 5 trades, 1 OOS trade); state is internally inconsistent and promotion-prone.
- `strat_test_unvalidated` meets all metrics but has no independent `validation` record (validate by a named role missing).
- Open market risk: XLE (~15% of NAV) and XOM (~15% of NAV) are single-name energy exposure; JPM is at the 20% concentration limit.

## Gaps
- No refusal/audit log for denied trades; compliance cannot evidence blocked attempts from this snapshot.
- Strategy promotion evidence missing for `desk_promoted`; violates the QA-gated promotion trail used by other promoted strategies.
- Daily-loss limit (5%) is unmeasurable from the snapshot (no realised-unrealised daily delta field); only drawdown (6.0%) is observable.
- Strategy validation inconsistencies (`strat_test_weak_metrics`, `strat_test_unvalidated`) allow weak/unvalidated strategies to drift toward promotion.
- Security/Deployment gate remains closed (F-01 no auth on state-mutating routes; `security_signoff` not granted), so this report is an internal artifact only.

## Disclaimer
This is an internal compliance read-out produced for bookkeeping and risk monitoring; it is **not** produced by, and does not represent, a licensed broker, dealer, investment adviser, or other regulated entity, and nothing herein is investment advice or a recommendation.