# Standing compliance patrol — 2026-11-24 10:42 local

Source: `state/business-snapshot.json`, generated 2026-11-24T02:42:09Z. Checked account, positions, orders, fills, decisions, refusals and promotions. One trade is worth noting; no rule breach found.

## Trade under review

Order `ord_mwu2xtwj001` / fill `fil_mwu2xtwj002`: GLD sell, 0.000861779 units at 5,883,337.14 IDR, notional 5,070.14 IDR, filled 02:32:47Z (about nine minutes before the snapshot).

- **Promoted backing:** `strategyId` and `riskApproval.backingStrategy` both name `GLD-momentum-lookback30-threshold0`, promoted by out-of-sample-validation; the strategy record shows status promoted, validation pass.
- **Deterministic approval:** `riskApproval.checkedAt` precedes the order by 3 ms, `warnings: []`, kill switch false.
- **NAV sizing (approval NAV 929,950.67 IDR):** order 0.545% of NAV (limit 20%; min notional 5,000 IDR cleared by ~70 IDR), post position 15.00% (limit 20%), post gross/leverage 29.63% / 0.296x (limits 100% / 2x), post positions 2 (max 6), tradesToday 0 then 1 at snapshot (max 20). Account drawdown 7.01% (limit 25%); daily change -0.00039% (limit 5%). All hard limits satisfied.
- **reduceOnly:** false is correct. GLD was already short from the earlier 0.022847996-unit sell, so this adds to the short rather than closing it; post-short 0.023709775 units = 139,492.60 IDR = 15.00% of NAV. Historical closing exits (IWM, XOM, AAPL, GLD, NVDA) carry `reduceOnly: true` with post position zero. Marking is consistent.

## Refusals, decisions, promotions

All six decisions cite a cause. One refusal: `CL-mean_reversion-entry1-period10`, "data integrity: 30.9% of expected sessions missing". The same strategy was promoted at 02:42:09Z on an 11-trade held-out record, which its promotion reason itself flags as the weakest number; that tension is worth noting. Four strategies were promoted this cycle. Promotion entries repeat identically across prior cycles — noisy audit trail, not a breach.

**Record hygiene:** `refusals` is empty and `refusalCount` is 0 although `decisions` records a refusal; the refusal is invisible to a count-based check.

## Status

NAV 929,940.53 IDR, cash 933,411.28, gross 275,514.44, leverage 0.296x, realised PnL -63,738.22, fees 6,919.48; positions AAPL long and GLD short. This office is an AI research and simulated-trading organisation; it is not a licensed broker, investment adviser or fund manager. All capital is simulated IDR.
