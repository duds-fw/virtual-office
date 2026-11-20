# Broker-Dealer Compliance & Policy Check — 2026-11-20

**Scope:** daily compliance/policy observation of the simulated trading desk.
**Sources:** `state/business-snapshot.json` (`date` 2026-11-20, `generatedAt` 1795135630704 ≈ 2026-11-20 17:27 UTC); office rules in `docs/agency-decisions.md` (notably D8.1) and the risk limits carried in the snapshot itself.
**Nature of findings:** observations only. No code, configuration, order or state file was changed, and no follow-up tasks were raised.

## 1. Orders placed today and the risk approval they carried

**No orders were placed on the reporting date, 2026-11-20.** Evidence: `risk.tradesToday = 0`; both desk decisions for the day are `skipped` ("no entry signal", "already at target"); and no order in the book has a `createdAt` on 2026-11-20 — the most recent order, `ord_mwn41qbt001`, was created at 1795066166153 (≈ 2026-11-19 05:29 UTC), about 19 hours before the snapshot was generated. There are therefore no same-day orders and no same-day risk approvals to report.

For completeness, the entire current order book was reviewed: **24 orders**, all `status: filled`, `source: desk`, `type: market`. Every one carries a `riskApproval` with `checkedAt`, an empty `warnings` array and a `measured` exposure record. Only one carries an explicit promoted-strategy endorsement:

| Order | Trade | Risk approval |
|---|---|---|
| `ord_mwn41qbt001` | IWM sell, reduce-only (exit), 0.02848748 units, notional 140,465.24 IDR | `warnings: []`; `measured`: post-position 0% of NAV, post-gross/leverage 0.150, post-open-positions 1, `tradesToday: 0`. `backingStrategy`: `IWM-mean_reversion-entry1-5-period10`, `promotedAt` 1795066165915, `promotedBy` `quality_assurance`; mirrored in `strategyId` / `strategyPromotedAt`. |

The remaining 23 orders carry a risk approval (`warnings: []` plus measured pre/post exposure) but no `backingStrategy` field.

## 2. Refused orders and the rule that refused them

**None.** No order has `status` refused, rejected or blocked; the snapshot contains no refusal, rejection, denial or violation field, and no rule-based refusal record. All 24 orders reached `filled`. There is consequently no refusal rule to cite.

## 3. Orders that opened risk without a promoted strategy

**None.** No order opened new risk on 2026-11-20 (no trades were placed). Across the full order book, the only orders that reference strategies recorded as *not* promoted are three reduce-only exit sells, which close or reduce exposure rather than open it:

| Order | Exit | Strategy referenced as not promoted |
|---|---|---|
| `ord_mwk6t684001` | XOM sell | `XOM-trend-fast30-slow40` ("orphan exit: strategy … is not promoted") |
| `ord_mwe95qfj003` | GLD sell | `GLD-momentum-lookback30-threshold0` (orphan exit) |
| `ord_mwe95qen001` | NVDA sell | `NVDA-mean_reversion-entry1-period20` (orphan exit) |

The one open position (AAPL, 0.02179094 units, 140,194.68 IDR, 15.02% of NAV, unrealised −652.70 IDR) is backed by `AAPL-trend-fast10-slow20`, whose strategy record shows `status: promoted`. Stated plainly: **no order opened risk without a promoted strategy.**

## 4. Gaps between the snapshot and the office's own rules

All configured risk limits were within bounds and are **not** gaps: kill switch off; leverage 0.150 < 2; gross 15.02% < 100%; drawdown 6.65% < 25%; open positions 1 < 6; trades today 0 < 20; largest order notional ≈ 15.04% of NAV < 20% `maxOrderNotionalPct` and > 5,000 IDR `minNotionalIdr`; daily loss 0 < 5%. The following **three** gaps were found:

1. **Promotion/demotion event ledger is empty.** `promotions: []` and `demotions: []` at snapshot level, although 13 strategies carry `promotedAt`/`demotedAt` histories, two strategies (`IWM-mean_reversion-entry1-5-period10` at 1795135630498 and `AAPL-trend-fast10-slow20` at 1795135630494) were re-promoted seconds before the snapshot, and the three orphan exits imply prior demotions. The promotion state is evidenced only inside individual strategy and order records, so the snapshot has no self-consistent, top-level promotion/demotion audit trail. Related: the endorsement on `ord_mwn41qbt001` cites `promotedAt` 1795066165915, which does not match that strategy's current `promotedAt` 1795135630498.

2. **Backing-strategy evidence is recorded on only 1 of 24 orders.** Twenty-three orders have a risk approval with `warnings: []` and measured exposure but no `backingStrategy`, `strategyId` or `strategyPromotedAt`, so promoted-strategy backing cannot be evidenced from the snapshot for those orders.

3. **Positions were carried under strategies recorded as not promoted.** The three orphan-exit orders show that XOM, GLD and NVDA exposure was held while the owning strategies were unpromoted. The exits reduced/closed that exposure, but the snapshot records no corresponding demotion events (see gap 1), so the decision path that opened and then abandoned those positions is not reconstructible from this snapshot alone.

## 5. Standing disclosure

This office is an **AI research and simulated-trading organisation**. It is **not** a licensed broker, investment adviser or fund manager, and it does not present itself as one. Per D8.1, international standards and licensed frameworks are used only as design references and control themes; the office is not certified to any standard, no conformity or compliance claim is made, and no independent audit has been performed. This report is an internal observation, not regulatory or professional advice.

**Summary:** 24 orders reviewed; 0 placed on 2026-11-20; 0 refused; 0 opened risk without a promoted strategy; 3 gaps found; 0 risk-limit breaches.
