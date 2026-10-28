# Compliance and Policy Check — 2026-10-29

**Task role:** broker_dealer_compliance
**Date:** 2026-10-29 (business date)
**Sources:** `/home/stocks/state/business-snapshot.json`,
`/home/stocks/virtual-office/docs/agency-decisions.md`,
`/home/stocks/virtual-office/docs/business-mandate.md`,
`/home/stocks/virtual-office/docs/business-reports/positions-2026-10-29.md`,
`/home/stocks/virtual-office/docs/business-reports/risk-model-2026-10-29.md`

## Orders placed today and risk approval

Four market orders were recorded for 2026-10-29, all with `status: filled` and an
attached risk approval. Every approval carried `warnings: []`, and no order exceeded
the 20% per-instrument/per-order cap, the 100% gross cap, the 2x leverage cap, the
5% daily-loss guard, the six-position cap or the twenty-trade cap at the time of entry.

| Order | Symbol / market | Side / units | Notional IDR | Risk approval measured |
|---|---|---|---:|---|
| `ord_mvse2ah5015` | JPM / equities | buy 0.05 | 80,000.00 | 8.00% of NAV; post-position 8.00%; post-gross 8.00%; leverage 0.08x; 1 open position, 0 trades before |
| `ord_mvse2akv017` | XLE / etfs | buy 0.058694 | 149,976.00 | 15.00% of NAV; post-position 15.00%; post-gross 23.00%; leverage 0.23x; 2 open positions, 1 trade before |
| `ord_mvse507r001` | XLE / etfs | buy 0.080135 | 99,355.42 | 8.66% of measured NAV; post-position 15.00%; post-gross 41.59%; leverage 0.42x; 2 open positions, 2 trades before; `reduceOnly` false |
| `ord_mvse508p003` | XOM / equities | buy 0.052635 | 172,127.89 | 15.00% of measured NAV; post-position 15.00%; post-gross 56.60%; leverage 0.57x; 3 open positions, 3 trades before |

Net result: book value IDR 1,146,976.29, cash IDR 497,537.77, gross exposure
IDR 649,438.52 (56.62%), leverage 0.566x, three open positions, drawdown 0.00%,
kill switch off, four trades taken against a twenty-trade daily cap.

## Orders refused and the rule that refused them

None. The ledger contains no refused order for 2026-10-29. The data-integrity refusal
recorded on 2026-10-28 for `XOM-trend-fast10-slow30` (XOM, gap of 5.2% on
2026-04-01) cleared today: `data-check-2026-10-29.md` records 28 of 28 instruments
as tradable with no failed instruments, so XOM was ordered and filled without a
data-ground refusal. Desk decisions recorded in the snapshot that skipped
`desk_promoted` (XLE) and `XOM-trend-fast10-slow30` (XOM) on "already at target"
are rebalancing decisions, not refusals of an attempted order.

## Orders that opened risk without a promoted strategy

One: `ord_mvse2ah5015`, JPM, entered by the office harness (`reason: harness`,
`source: office`) and currently worth IDR 305,182.74 (26.61% of NAV), with no promoted
strategy, no thesis and no exit rule behind it. The other three fills are attributable
to promoted statuses: XLE to `desk_promoted` (type momentum, lookback 20, threshold 0)
and XOM to `XOM-trend-fast10-slow30`, which was independently validated by
`quality_assurance` on 290 bars. `desk_promoted` therefore runs at target weight even
though its `promotedAt`, `promotedBy`, metrics and validation fields are null; this is
an audit-lineage exception rather than an absence of a promoted status.

## Gaps found

1. JPM is an orphan position: risk opened by a harness fill with no strategy governance,
   no exit rule and an unmanaged mark-to-cash gain of IDR 225,182.74. Positions report
   flags it for owner/product-manager reconciliation or liquidation.
2. Concentration is now unmanaged after entry. JPM has drifted to 26.61% of NAV against the
   20% single-name limit, while `max_position_pct` is enforced only at order time; the desk
   limit is also exceeded as a mark-to-market drift, not an order breach.
3. Promotion lineage is incomplete. `desk_promoted` carries promoted status with null
   metadata, and `strat_test_good` and `proposed` carry `promoted` despite missing or
   implausible evidence; construction report recommends retirement/audit actions.
4. Four risk rules are untested in live use (`max_daily_loss`, `max_daily_trades`,
   `max_gross_exposure`, `max_leverage`), leverage is a dead alias of the gross cap, the
   80% warning thresholds have never emitted and `peakNav` advances only on daily mark. No
   limit has ever fired; this is a coverage gap, not proof of safety.
5. Traditional futures (crude, metals, index futures) have no keyless market data feed in
   scope; the adapter is wired but disabled and reported as an open gap rather than
   covered by a proxy contract.
6. XOM has only 2.34 percentage points of drawdown headroom against the 25% ceiling, on 32
   trades/18 out-of-sample trades, so small-sample and regime risk remain elevated.

## Regulatory posture

This office is not a licensed broker, investment adviser or fund manager and does not
present itself as one. All activity is simulated research against a fixed capital of
1,000,000 IDR, with no live broker connectivity, no order-placing credentials, no real
capital and no external client money. Nothing in this report should be read as an
execution record for a regulated client account; results should be treated as internal
model and simulated (paper-trading-equivalent) evidence until independently reviewed.
