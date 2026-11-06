# Broker-Dealer Compliance Review — 2026-11-06

Status: internal risk-desk memo only. The Virtual Office is not a licensed broker-dealer and does not hold itself out as one; this review covers its own simulated trading risk controls and is not regulatory advice.

## Orders placed today

None. Snapshot risk.tradesToday = 0; the latest fill was on 2026-11-05 (ord_mw2yqwl6007). No order was placed, filled, or refused on 2026-11-06.

## Open positions and carried risk approvals

- XLE buy 0.1249 (XLE-trend-fast10-slow20, promoted): approved 2026-11-05, ~15.00% of NAV, gross 60.75%, warnings none.
- XOM buy 0.0458 (XOM-trend-fast10-slow30, promoted): approved earlier run, ~15.00% of NAV, warnings none.
- NVDA buy 0.0404 (NVDA-mean_reversion-entry1-period20, promoted): approved 2026-11-04, ~15.01% of NAV, warnings none.
- GLD sell 0.0213 (GLD-momentum-lookback30-threshold0, promoted): approved 2026-11-05, ~15.00% of NAV, warnings none.

Active limits: position 20%, gross 100%, leverage 2x, drawdown 25%, daily loss 5%, 6 positions, 20 trades/day, minimum order 5,000 IDR.

## Orders refused today

None. No refused or errored order records appear in the snapshot; all historical order statuses are filled.

## Orders opening risk without a promoted strategy

None. Every order reason maps to a promoted strategy (XLE trend 10/20, XOM trend 10/30, NVDA mean reversion 20/1, GLD 30-day momentum). Research-only variants (e.g. XLE 10/30) generated no orders.

## Gaps

- No trading activity today; four positions remain open with unrealised losses and 4.15% NAV drawdown.
- XLE-trend-fast10-slow30 is still research status with negative out-of-sample Sharpe (-0.89); keep excluded from execution.
- No licensed broker, custody, KYC/AML, best-execution, or regulatory-capital control exists; the desk runs simulated limits only.
- Consult owner for any scope or budget change; do not exceed the 80-hour project budget.
