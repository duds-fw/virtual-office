# Standing Compliance Patrol — 2026-12-10 14:09 UTC

**Scope:** routine between-intake compliance patrol (read-only). Source: `/home/stocks/state/business-snapshot.json`.

## Boundaries (confirmed)
- Live trading: **OFF** · Real capital: **OFF** · External publishing: **OFF**.
- Book is simulated (1,000,000 IDR mandate). Office is not a licensed broker/adviser/fund manager.

## Orders / refusals reviewed (most recent 10)
- **No refusals** recorded. No kill-switch blocks.
- Recent fills (all `status: filled`, risk-approved at time of order):
  - `ord_mxh12tmb005` AAPL sell 135,796 IDR — reduce-only, backed by promoted `AAPL-trend-fast10-slow20` (QA). OK.
  - `ord_mxh12tlc003` GLD sell 136,023 IDR — backed by promoted `GLD-momentum-lookback30-threshold0` (QA). OK.
  - `ord_mxh12tka001` GLD buy 141,282 IDR — reduce-only, backed by promoted `GLD-momentum-lookback30-threshold0`. OK.
  - `ord_mxh12*` / `ord_mxfxk0h9` AAPL buy 136,653 IDR — backed by promoted `AAPL-trend-fast10-slow20`. OK.
  - `ord_mxbb9tmy001` XMRUSD sell 122,594 IDR — **orphan exit** (strategy not promoted, `strategyId: null`) but **reduce-only** risk-reducing close; allowed by rule (risk-reducing orders never blocked). Documented, not a violation.
  - Earlier XMRUSD/AAPL/GLD orders: all risk-approved, backed by promoted strategies (qa/quality_assurance).

## Checks
| Check | Result |
|---|---|
| Sizing within 20% NAV per order | PASS (all ~15%) |
| Gross/leverage/drawdown within limits at approval | PASS (measured in riskApproval) |
| Promoted strategy backing for risk-opening orders | PASS (orphan exit was reduce-only) |
| Kill switch respected | PASS (off, no blocked orders) |
| No live broker / real-money credential use | PASS (simulated desk only) |

## Verdict
**CLEAR (one-line).** No order or refusal worth escalating; the only notable event is a documented reduce-only orphan exit (XMRUSD) which complied with the risk-reducing exception.
