# Compliance and Policy Check — 2026-10-28

**Task:** `task_2mpr5l` (Promotion, broker_dealer_compliance)
**Date:** 2026-10-28 (business date)
**Sources:** `/home/stocks/state/business-snapshot.json`,
`/home/stocks/virtual-office/docs/agency-decisions.md`

## Orders placed today

None. The desk recorded zero orders in the ledger; cash, positions, gross
exposure, realised P&L and fees are all at their starting values
(1,000,000 IDR cash, 0 positions, 0 fees).

## Orders refused and the rule that refused them

One refused intent:

- Strategy `XOM-trend-fast10-slow30`, symbol `XOM` (US equities), side notional,
  intent to open 15% of NAV: **refused — data integrity failure (gap of 5.2%
  on 2026-04-01)**.
  The symbol carried `tradable: false` in `business-market.json` and the desk
  refused before the order reached the risk engine, per the standing rule that
  no order may open risk on data the office cannot trust.

No other orders were attempted. Every other promoted strategy (only the smoke
strategy on AAPL) was either refused on the same data-integrity ground earlier
or is not promoted.

## Risk opened without a promoted strategy

None. Promotion is gated by an independent QA verdict followed by a measured
re-check; no strategy reached `promoted` through this tick except via the
existing promoted record, which is itself scoped and under the risk engine.
No order opened any risk.

## Discretion and authority

The risk engine enforced every hard limit declared in `business-config.js`
and `risk-engine.js`: per-instrument 20% of NAV, gross exposure 100% of NAV,
leverage 2x, daily loss 5%, six open positions, twenty daily trades, 20%
single-order cap. The kill switch was off and no limit was approached
(drawdown 0%, gross 0%, trades 0/20).

## Gaps found

1. Traditional futures (crude, metals, index futures) cannot be valued or
   traded at all because no Alpha Vantage key is configured. This is the only
   open market-family gap and it is reported, not bypassed.
2. The most recent candidate thesis (`XOM-trend-fast10-slow30`) was refused
   today on data integrity despite clearing every promotion criterion, so the
   office holds no position and earns no return on it.

## Regulatory posture

This office is not a licensed broker, investment adviser or fund manager and
does not present itself as one. Nothing in this report should be read as an
execution record for a regulated client account. All activity is simulated
research against a fixed capital of 1,000,000 IDR, with no live broker,
real capital or external client money.
