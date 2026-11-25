# Standing Reconciliation — 2026-11-25 14:52

**Task**: `task_0qi5fx` (owner fin, phase Monitoring)  
**Source**: `/home/stocks/state/business-snapshot.json` (read-only; `date=2026-11-25`, `generatedAt=1795621929868`)

## Account Bridge (snapshot fields)

| Field | Value (IDR) |
|---|---:|
| Capital | 1,000,000.00 |
| NAV (`account.nav`) | 933,396.1854083331 |
| Cash (`account.cash`) | 933,411.2827094197 |
| Net (`account.net`) | -15.097301086614607 |
| Gross (`account.gross`) | 281,307.4552336553 |
| Leverage (`account.leverage`) | 0.30138054947223897 |
| Realized PnL | -63,738.22499143033 |
| Fees Paid | 6,919.480564493683 |
| Drawdown % | 6.660381459166692% |
| Open Positions | 2 |

## Reconciliation Checks

| Check | Computed | Snapshot | Result |
|---|---:|---:|---|
| Position value sum vs gross | 281,307.45523365526 | 281,307.4552336553 | **PASS** (float epsilon) |
| Cash + net vs NAV | 933,396.18540833309 | 933,396.1854083331 | **PASS** (float epsilon) |
| Gross / NAV vs leverage | 0.30138054947223897 | 0.30138054947223897 | **PASS** |
| Position count vs `openPositions` | 2 | 2 | **PASS** |
| Unrealized PnL sum (positions) | 4,053.890964256732 | `account.net` = -15.097301086614607 | **MISMATCH / SEMANTICS FLAG** — position unrealized sum != `account.net`; field semantics unclear from snapshot alone, not asserted as accounting defect |

## Position Detail

| Symbol | Market | Side | Units | Price IDR | Value IDR | Unreal PnL IDR |
|---|---|---|---:|---:|---:|---:|
| AAPL | equities | buy | 0.02179093985297899 | 6,454,342.03 | 140,646.17896628432 | -201.20054166931698 |
| GLD | etfs | sell | 0.023709775007278763 | 5,932,628.05 | 140,661.27626737094 | 4,255.091505926049 |

## Counts / Integrity

- Orders: **29** (all `filled`). Fills: **29**. Orders/fills count aligned.
- Decisions: **7** (6 skipped, 1 refused: `CL-mean_reversion-entry1-period10` "data integrity: 30.7% of expected sessions missing"). `refusals=[]`, `refusalCount=0` while a decision is refused — **metadata inconsistency**.
- Strategies: **14** total; promoted=7, research=7 by status.
- Risk: `killSwitch=false`, `tradesToday=0`, limits present.

## Metadata Defects

1. **Promotions log duplication/noise**: `promotions` contains 50 entries with repeated identical strategy promotions across many timestamps; audit trail is noisy and may overstate promotion events.
2. **Demotion/state inconsistency**: `demotions=[]` but multiple strategies carry `demotedAt`/`demotedBy` while currently `status=promoted` (e.g., `XOM-trend-fast10-slow30`, `IWM-mean_reversion-entry1-5-period10`, `GLD-momentum-lookback30-threshold0-02`, `CL-mean_reversion-entry1-period10`, `AAPL-trend-fast10-slow20` show prior demotion fields with later promotion).
3. **Validation refusal residue**: several research strategies have `validation.result=pass` but also `validation.refused.failures` populated (e.g., `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`) — contradictory validation metadata.
4. **Decision/refusal counter mismatch**: one refused decision recorded, but top-level `refusals` empty and `refusalCount=0`.

## Verdict

**No cash/position/NAV bridge mismatch detected** in core accounting fields (NAV, cash+net, gross, position values, leverage, count). **Metadata defects present** requiring hygiene/semantics review (promotion log duplication, demotion array inconsistency, validation refusal residue, refusal counter mismatch, `account.net` vs unrealized-sum semantics).