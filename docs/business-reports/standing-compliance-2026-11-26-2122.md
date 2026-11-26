# Standing compliance patrol — 2026-11-26 21:22 (office clock)

Verdict: hard-limit posture PASS; promotion-proof completeness FAIL — the on-order proof gap persists and the orderless promotion ledger grew again this tick.

## Orders and refusals
- 28 orders in the snapshot, all `status: filled`, every one carrying `riskApproval` with `warnings: []`; no new order at 21:22, so nothing new to escalate on the order side.
- `refusals: []`, `refusalCount: 0`, `risk.tradesToday: 0` — no refusal worth noting; five decisions are `skipped` (three "already at target", two "no entry signal").
- 11 `reduceOnly` exits are all filled with empty warnings — risk-reducing orders were never blocked; all 11 omit `orderPctOfNav` (proof-field gap, unchanged).

## Hard limits (code-enforced, measured)
- One instrument <=20% NAV: AAPL buy IDR 142,113.82 (15.23%), GLD sell IDR 142,395.23 (15.26%) — PASS.
- Whole book <=100% NAV: gross IDR 284,509.04 (30.49% of NAV 933,129.87) — PASS.
- Leverage <=2x: 0.3049 — PASS; drawdown <=25%: 6.69% — PASS; max day loss <=5%: net -IDR 281.41 (~0.03% of NAV) — PASS.
- At most 6 positions: 2 open — PASS; 20 trades/day: 0 today — PASS; one order <=20% NAV: max measured `orderPctOfNav` 0.15014 — PASS.

## Promotion gate and proof
- 16 of 17 risk-opening orders still lack on-order promotion proof: only one carries `backingStrategy`; the second `backingStrategy` record sits on a reduceOnly exit — FAIL, unchanged from 21:12.
- Six demoted strategy records still show `validation.result: "pass"` alongside a nested `refused` promotion record; those nested refusals were refreshed to 2026-11-26T13:22:09Z (21:22 office clock) — data inconsistency persists, timestamp changed this tick.
- Orderless promotion ledger keeps growing: the IWM / GLD-momentum-...02 / AAPL trio was appended again at 21:22 (epoch 1795699329xxx), after the 21:12 baseline of six prior plus three; ledger now holds 52 entries, none matched by a new order — FAIL.
- Backed positions: both open positions map to promoted strategies (AAPL-trend-fast10-slow20; GLD-momentum-lookback30-threshold0 / -02); the older GLD record is one of the demoted-but-pass records, so that backing is not clean.

## Change and boundaries
- Since 21:12: orders, refusals, positions, tradesToday and limit headroom are unchanged; three new orderless promotion entries and refreshed nested-refusal timestamps are the only snapshot-visible changes.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF; this office is not a licensed broker/adviser and this patrol is not advice.
