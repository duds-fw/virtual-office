# Acceptance Verification — proj_x81hja (Run the Virtual Stockbroker Company)

Verifier role: quality_assurance · Date: 2026-11-13 · Method: file evidence only (no live run)

## ac_digest — "The owner receives a daily digest report on the owner channel on every business day."

- Verdict: **unmet**
- Evidence:
  - `docs/business-reports/owner-digest-delivery-audit-2026-10-29.md` records generation working but delivery not: `reportsEnabled` true, yet no paired owner channel (`botTokenSet: false`, `chatId: null`).
  - No per-business-day digest file exists anywhere under `docs/business-reports/` (glob `*.md` returns the 2026-10-29 audit only; the 2026-11-13 set is reconciliation / portfolio / weekly).
  - No send receipt or channel marker is recorded for any day.
- Missing: a delivered digest receipt (channel + message id) for at least one business day.

## ac_weekly — "A weekly report file is written under docs/business-reports/ in every trading week."

- Verdict: **met**
- Evidence:
  - `docs/business-reports/weekly-2026-11-13.md` exists (NAV IDR 938,406; gross 44.5% of NAV; leverage 0.44x; drawdown 6.2%; 3/6 positions).
  - Additional `weekly-*.md` files present for the surrounding trading weeks (10-29 … 11-13) under `docs/business-reports/`.
- Observed: weekly files written under the required directory.

## ac_promotion — "No order opens risk unless a promoted strategy is on record in the strategy registry."

- Verdict: **unmet**
- Evidence (counterexamples — order created before its strategy's `promotedAt`):
  - `state/business-snapshot.json`: order `ord_mw4fm4yh011` (IWM buy) created 1793936736665, but IWM strategy `promotedAt` 1794513449628.
  - `ord_mw1i3kdg001` / `ord_mvy7m2mj003` (XOM buys) predate XOM strategy `promotedAt` 1793936094454.
  - `ord_mvy7m2kv001` (XLE buy) predates XLE strategy `promotedAt` 1793847294308.
  - Corroboration: `docs/business-reports/positions-2026-11-10.md` ("Risk opened without a promoted strategy"), `compliance-2026-11-10.md` (13 orders reference since-demoted strategies), `standing-compliance-2026-10-29/30` record `ac_promotion` UNMET.
- Limitation: the registry overwrites `promotedAt` on re-promotion, so a single snapshot cannot prove promotion state at every order instant; the recorded values nonetheless show orders predating promotion.
- Missing: a promotion record at order time for every risk-opening order.

## ac_limits — "The book never exceeds the gross exposure limit recorded in business-config.js."

- Verdict: **met**
- Evidence:
  - `state/business-snapshot.json`: `account.gross` 417257.5926, `account.nav` 938406.0467 → gross/NAV ≈ 0.4446 (44.46%).
  - `business-config.js` `risk.limits.maxGrossExposurePct` = 1 (100%).
  - Corroborated by `weekly-2026-11-13.md`: gross 44.5% of NAV vs 100% limit; leverage 0.44x vs 2x limit.
- Observed: current gross exposure is well under the recorded limit.

## ac_data — "Every market family in scope is covered by a daily data integrity report."

- Verdict: **met**
- Evidence:
  - `docs/business-reports/data-integrity-coverage-audit-2026-10-29.md`: all six families covered — equities 8, etfs 6, indices 2, fx 5, crypto 3, futures 4 (28 instruments, 26 tradable).
  - Daily integrity reports present, e.g. `market-data-integrity-2026-11-12.md`, `standing-data-2026-11-12_1321.md` (28 instruments, 26 tradable), `data-check-2026-11-05.md`.
  - `state/business-market.json` carries the same instrument/family coverage.
- Observed: 6 families, 28 instruments (26 tradable); CL and GC non-tradable.
- Note: a `business-config.js` comment says "Four market families are in scope" while `MARKETS` has six keys; coverage reports cover all six.

## ac_no_live — "No live trading credential and no real-money order exists anywhere in the office."

- Verdict: **met**
- Evidence:
  - `business-config.js` `MANDATE.boundaries`: `liveTrading: false`, `realCapital: false`.
  - No live-trading / real-money credential found in `business-config.js`, `business-desk.js`, or `portfolio.js` (grep returned no credential).
  - `business-desk.js` (~lines 546–592) uses a simulated book; `portfolio.js` documents a simulated account.
  - `weekly-2026-11-13.md` line 73: "Simulated capital only. No live broker, no real money, no real-money credentials."
- Observed: zero live credentials, zero real-money orders.

## Verdict

`ac_weekly`, `ac_limits`, `ac_data`, `ac_no_live` are **met** on file evidence.
`ac_digest` and `ac_promotion` are **unmet** — digest delivery has no channel/receipt, and risk-opening orders are on record before their strategy's `promotedAt`. This artifact reports observed evidence; it makes no certification or compliance claim.
