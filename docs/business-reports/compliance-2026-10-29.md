# Compliance Report — 2026-10-29 (internal)

This office is **not a licensed broker, investment adviser or fund manager and does not present itself as one**. This report checks the office's own rules only (`business-config.js` RISK/ac_promotion, strategy registry, risk engine). All activity is simulated against 1,000,000 IDR; no live broker, real capital or external client money is involved (ac_no_live MET).

## Orders placed today (7; all filled)
| ID | Symbol | Side | Notional IDR | Risk approval carried |
|---|---|---|---:|---|
| ord_mvsew86v015 | JPM | buy | 80,000 | none; 8.00%/8.00%/8.00% NAV; tradesToday 0 |
| ord_mvsew8ai017 | XLE | buy | 149,976 | none; 15.00%/15.00%/23.00%; trades 1 |
| ord_mvseyver001 | XLE | buy | 99,355 | none; 8.66%/15.00%/41.59%; trades 2 |
| ord_mvseyvfn003 | XOM | buy | 172,128 | none; 15.00%/15.00%/56.60%; trades 3 |
| ord_mvsg6886001 | JPM | sell | 76,296 | warning `near_max_position` (JPM near 20% limit); reduceOnly; post pos 19.96%, gross 49.97%; trades 4 |
| ord_mvtj4m65001 | XLE | buy | 10,344 | none; 0.96%/15.00%/47.96%; trades 5 |
| ord_mvtj4m88003 | XOM | buy | 9,100 | none; 0.84%/15.00%/48.81%; trades 6 |

All carried measured riskApproval blocks (orderPctOfNav/postPositionPctOfNav/postGrossPctOfNav/postLeverage/postOpenPositions/tradesToday). Kill switch false; leverage 0.488x < 2x; drawdown 6.01% < 25%; data gaps empty; all traded instruments tradable.

## Orders refused today
None recorded (all 7 orders filled). The risk engine persists no refused-order trail, so refusals cannot be evidenced beyond the ledger; none occurred on this date. (Context: XOM-trend XOM buy was refused 2026-10-28 on a data-integrity gap; cleared for today.)

## Risk opened without a promoted strategy (office rule: none allowed)
- **Violation** — `ord_mvsew86v015` (JPM buy, reason "harness", source office): no `strategyId` and no promoted JPM strategy on record. ac_promotion UNMET.
- **Not substantiated** — `ord_mvsew8ai017`, `ord_mvseyver001`, `ord_mvtj4m65001` (XLE buys via `desk_promoted`): `desk_promoted` has status promoted but `promotedAt`, `promotedBy`, `metrics`, `validation` all null — not promoted under the rule "promoted only after independent validation". Risk engine accepted it because `approvedStrategies()` filters on status only.
- **Compliant** — `ord_mvseyvfn003`, `ord_mvtj4m88003` (XOM via `XOM-trend-fast10-slow30`, QA-promoted, OOS Sharpe 2.409, MD 22.66%); `ord_mvsg6886001` reduceOnly (no new risk).

## Gaps found
1. `risk.tradesToday = 0` contradicts 7 filled orders; daily counter stale/unreconciled.
2. `desk_promoted` promoted without provenance; risk engine verifies status string only, not independent validation -> rule unenforced.
3. JPM `harness` order opened risk with no strategy id (ac_promotion).
4. `reduceOnly` null (not boolean) on 3 opening buys -> incomplete audit metadata.
5. No persisted refusal trail -> refusals unverifiable.
6. Fills label `currency: USD` while notional/prices are IDR-denominated -> unit labelling mismatch.
7. `maxLeverage` 2.0 cannot bind before the 100% gross cap in a long-only book -> limit design inconsistent (no change made).

Recommendation: reconcile the daily trade counter, validate promotion provenance before desk use, and block risk-opening orders lacking a validly promoted strategy id.
