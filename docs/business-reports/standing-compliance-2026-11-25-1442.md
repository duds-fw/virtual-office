# Standing Compliance Patrol — 2026-11-25 14:42

**Task:** `task_6n5itk` (Review, owner bdc, proj_x81hja)  
**Source:** `/home/stocks/state/business-snapshot.json` (date `2026-11-25`, generatedAt `1795621329869`)

## Simulated book / live-trading confirmation
- **Simulated/paper book indicated; live trading OFF (no contrary evidence).** Snapshot shows no live broker/execution flags; promoted strategies carry compliance notes `cleared the compliance policy: paper_only, tradable_instrument, validated` (e.g., `GLD-momentum-lookback30-threshold0`, `XMRUSD-mean_reversion-entry2-period30`, `GLD-momentum-lookback30-threshold0-02`).
- **Kill switch:** `risk.killSwitch=false` (`killSwitchFile=risk-kill-switch`).

## Key account / risk observations
| Metric | Value |
|---|---:|
| NAV | 933,396.19 IDR |
| Cash | 933,411.28 IDR |
| Gross exposure | 281,307.46 IDR (30.14% of NAV) |
| Net | -15.10 IDR |
| Leverage | 0.3014x |
| Realized PnL | -63,738.22 IDR |
| Fees paid | 6,919.48 IDR |
| Drawdown | 6.66% (limit 25%) |
| Open positions | 2 (limit 6) |
| Trades today | 0 (limit 20) |

Risk limits: maxPosition 20%, maxGross 100%, maxLeverage 2x, maxDrawdown 25%, maxDailyLoss 5%, maxDailyTrades 20, minNotional 5,000 IDR, maxOrderNotional 20%.

## Positions
- `AAPL` equities buy 0.02179094 @ 6,454,342.03 IDR, value 140,646.18 IDR, unrealised -201.20 IDR.
- `GLD` etfs sell 0.02370978 @ 5,932,628.05 IDR, value 140,661.28 IDR, unrealised +4,255.09 IDR.

## Orders / refusals
- **Recent order history:** 24 orders / 24 fills shown, all `status=filled`; each carries `riskApproval` with measured pre/post risk (reduce-only exits and promoted-strategy backing recorded where applicable).
- **Decision refusal (notable):** `CL-mean_reversion-entry1-period10` (`CL`) action `refused`, reason `data integrity: 30.7% of expected sessions missing`.
- **Refusal register:** `refusals=[]`, `refusalCount=0`; the CL refusal appears in `decisions` but not in the top-level refusals list — minor bookkeeping inconsistency to monitor.
- **Other decisions:** 6 skipped (`no entry signal` or `already at target`).

## Rule / limit concerns
- **No hard limit breaches observed.** Exposure, leverage, drawdown, position count, and daily trade count are within configured limits.
- **Data-integrity gate worked as intended:** CL trade was refused due to missing-session data quality (30.7%). Keep CL blocked until data integrity is restored/revalidated.
- **Bookkeeping watch:** decision-level refusal not mirrored in `refusals`/`refusalCount`; confirm intended schema semantics.

**Compliance status:** CLEAR (simulated book, kill switch off, no limit breaches; one data-integrity refusal correctly blocked).