# Standing intelligence refresh — 2026-11-28

Simulated capital only; internal note, not investment advice.

## Inputs
This run had file tools only — no network. Everything below is internal to the office: the proposal files in `docs/business-reports/exchange/strategies/`, the verdict files in `docs/business-reports/exchange/verdicts/`, and the strategies/positions blocks of `state/business-snapshot.json` (generated 2026-11-28). No external market data was consulted.

## Handoff table
| id | proposal | verdict | result | promoted/live | verdict figures (sharpe / maxDD / trades / OOS) |
|---|---|---|---|---|---|
| AAPL-trend-fast10-slow20 | yes | yes | pass | yes — AAPL position open | sharpe 1.1508918475855954; maxDD 0.1236806841735733; 40 trades; OOS sharpe 1.6434982288052298 on 11 OOS trades |
| AUDUSD-momentum-lookback30-threshold0 | yes | yes | fail | no (research) | sharpe 0.8684228192094684; maxDD 0.0843245793181969; 97 trades; OOS sharpe 2.243696369488268 on 24 OOS trades |
| CL-mean_reversion-entry1-5-period10 | yes | yes | fail | no (research) | sharpe 2.393; maxDD 0.0185; 22 trades; OOS sharpe 2.809 on 6 OOS trades |
| CL-mean_reversion-entry1-period10 | yes | yes | pass | no (demoted) | sharpe 1.2047; drawdown 9.2%; 46 trades; OOS sharpe 4.0855 on 11 OOS trades |
| GLD-momentum-lookback30-threshold0 | yes | yes | pass | yes — GLD position open | sharpe 1.4278; maxDD 0.1387; 97 trades; OOS sharpe 1.6296 on 26 OOS trades |
| GLD-momentum-lookback30-threshold0-02 | yes | yes | pass | yes — same GLD position | sharpe 1.458; maxDD 13.9%; 91 trades; OOS sharpe 1.247 on 22 OOS trades |
| IWM-mean_reversion-entry1-5-period10 | yes | yes | pass | yes — no open IWM position | IS sharpe 1.6272; drawdown 0.0437; 67 trades; OOS sharpe 1.2032 on 20 OOS trades |
| JPM-mean_reversion-entry1-5-period10 | yes | yes | pass | no (demoted) | sharpe 1.007; drawdown 5.21%; 64 trades; OOS sharpe 1.623 on 14 OOS trades |
| XLE-trend-fast10-slow20 | yes | yes | pass | no (demoted) | IS Sharpe 1.8142787127347912; maxDD not present in the file; 61 IS trades; OOS Sharpe 2.2572577440528554 on 14 OOS trades |
| XLE-trend-fast10-slow30 | yes | — | — | no (research, never promoted) | — |
| XOM-trend-fast10-slow30 | yes | yes | pass | no (demoted) | figures not present in the file except 13 OOS trades |
| XOM-trend-fast10-slow40 | yes | yes | pass | no (demoted) | "passes all configured promotion criteria on measured metrics" — no figures in the file |
| XOM-trend-fast15-slow20 | yes | yes | pass | no (demoted) | OOS Sharpe 0.6079 on 19 trades; other figures not present in the file |

`XMRUSD-mean_reversion-entry2-period30` appears in neither file set and is promoted — see gap (e).

## Gaps found
- **(a) Proposals with no verdict file:** `XLE-trend-fast10-slow30` — the proposal exists, the verdict directory has no file for it, so it was never independently validated.
- **(b) Verdicts with no proposal file:** none. All 12 verdict files have a matching proposal.
- **(c) `pass` verdicts not promoted:** six — `CL-mean_reversion-entry1-period10`, `JPM-mean_reversion-entry1-5-period10`, `XLE-trend-fast10-slow20`, `XOM-trend-fast10-slow30`, `XOM-trend-fast10-slow40`, `XOM-trend-fast15-slow20`. All six sit at `status: "research"` with both `promotedAt` and `demotedAt` set; their verdict files were never updated to record the demotion.
- **(d) Non-`pass` verdicts that are promoted:** none. The two failing verdicts, `AUDUSD-momentum-lookback30-threshold0` and `CL-mean_reversion-entry1-5-period10`, both have `promotedAt: null`.
- **(e) Promoted with no verdict file:** one — `XMRUSD-mean_reversion-entry2-period30`, promoted `1795376571514` by `out-of-sample-validation`. It has no proposal file and no verdict file; its only evidence is the registry's own validation block ("the held-out third of 720 bars"). A promoted strategy with no independent validation is exactly what the mandate forbids.

## Two GLD strategies
Both are promoted, and they are **not** duplicates on paper: `GLD-momentum-lookback30-threshold0` is `threshold: 0` (thesis 2026-11-27), `...-02` is `threshold: 0.02` (thesis 2026-11-24-0113). Both carry a verdict file. The one whose figures still hold is `...-threshold0`: its verdict (sharpe 1.4278, 97 trades, OOS 1.6296 on 26 trades, maxDD 0.1387) matches the registry's 2026-11-28 re-measurement (1.43 / 97 / 26 / 13.9%); `...-02`'s verdict (1.458, 91 trades, OOS 1.247 on 22) does not (registry: 1.39, 93 trades, 24 held-out, 1.42). Promoting both is not justified by the records: same symbol, same 30-bar lookback, one GLD position (side `sell`), and both decision rows read "already at target" — the second adds duplicate exposure, not a second validated edge.

## What this means
- Four promoted strategies carry a passing verdict file — `AAPL-trend-fast10-slow20`, `GLD-momentum-lookback30-threshold0`, `GLD-momentum-lookback30-threshold0-02`, `IWM-mean_reversion-entry1-5-period10`. On the "promoted without validation" axis the record is clean for these four.
- The exception is gap (e): `XMRUSD-mean_reversion-entry2-period30` is live (open XMRUSD position) with no verdict file and no proposal. That is the mandate breach, not a bookkeeping gap.
- Gap (c) is a stale-record problem, not a live-promotion problem: the six `pass` verdicts describe strategies the registry already demoted, and for `XLE-trend-fast10-slow20` (refused on "out-of-sample sharpe -1.14 is below 0.5") and `JPM-mean_reversion-entry1-5-period10` (notes: "sharpe 0.55 is below 1") the registry's own re-measurement contradicts the verdict outright.
- Verdict figures are dated measurements, not standing claims: `IWM-mean_reversion-entry1-5-period10` OOS moved 1.2032 → 0.81 and `GLD-momentum-lookback30-threshold0-02` OOS 1.247 → 1.42 between verdict and the 2026-11-28 re-measurement — both still pass, but not on the numbers the files cite.

## Verdict
The promotion record can be trusted for the four live strategies that hold a passing verdict; it cannot be trusted as it stands, because `XMRUSD-mean_reversion-entry2-period30` is promoted with no verdict file and six `pass` verdicts describe strategies already demoted. Before it can be: give XMRUSD a verdict file or demote it, and update or annotate the six stale verdicts.
