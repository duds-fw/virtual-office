# Standing Compliance Patrol — 2026-12-11 12:00

Scope: routine patrol (no shell commands; file-read only). Source: `/home/stocks/state/business-snapshot.json`.

## Recent orders (last 5)
| Order | Symbol | Side | Status | Risk approval | Reduce-only | Warnings |
|---|---|---|---|---|---|---|
| ord_mwd8hwod005 | AAPL | buy | filled | present (checked 1794468977581) | null | none |
| ord_mwd8hwme003 | AAPL | sell | filled | present (checked 1794468977505) | true | none |
| ord_mwbrmhnn001 | XOM | sell | filled | present (checked 1794380171745) | true | none |
| ord_mw9t6cic001 | AAPL | buy | filled | present (checked 1794261845460) | null | none |
| ord_mw5whdjb015 | IWM | sell | filled | present (checked 1794025534151) | true | none |

## Notable findings
- No order or refusal worth noting: all 5 recent orders `filled` with `riskApproval` present and `warnings: []`.
- Reduce-only orders (AAPL sell, XOM sell, IWM sell) correctly flagged `reduceOnly: true`; risk-reducing path observed.
- No kill-switch activation (`killSwitch: false`). No limit-breach evidence in sampled approvals (max post-gross 60.2% of NAV < 100% limit; tradesToday within 20/day).
- No real-capital, live-broker, or external-publishing evidence observed in snapshot.

**Verdict: CLEAR** — recent orders carry risk approvals, no warnings/breaches/refusals observed; boundaries (simulated only) intact.
