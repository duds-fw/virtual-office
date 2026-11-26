# QA criterion verification — 2026-11-27 00:12 (office clock)

Evidence only: file reads/greps by this QA delegate; no shell, tests, git or board calls. `mergeAcceptanceCriteria` applied: already-met criteria keep their verdict and recorded evidence.

Recorded deliveries: `15c9b3ab3561453f79180147fd157021efc0e5ac` = offer retarget, daily Monero brief generator, delivery loop + log, digest revenue section; `cf7d35b68411c1fc43b1e71bbcf239b370353f8a` = watch-only payment watcher.

## proj_mz1jq6

| Criterion | Verdict | Evidence |
|---|---|---|
| ac1 | MET | `public/offer.html:42` price 0.01 XMR; `:63-76` delivery channel + `{{WALLET_ADDRESS}}`; `server.js:2603-2613` injects `businessConfig.wallet.address`; `business-config.js:356`. Commit `15c9b3ab…`. |
| ac2 | MET | `docs/business-reports/monero-brief-2026-11-26.md:1-29` sample with Price/Flow/Price alert/Research notes/Delivery/Disclosure; `monero-brief.js:97-161,190-234` builds and writes once per business day with marker and file-existence guard. Commit `15c9b3ab…`. |
| ac3 | UNMET | `server.js:3644-3655` names threshold and current price in the owner message but no date; `market-data.js:973-979` is the pure rule. No evidence found for a date in the crossing notification; the dated brief is a separate file, not that notification. |
| ac4 | MET | `crypto-native-segment-2026-11-23.md:5,11-26` lists crypto-native channels, an audience column for each (UNVERIFIED audiences labelled) and says every check was dated 2026-11-24. |
| ac5 | MET | `monero-tooling-offer-2026-11-23.md:25-43` names deliverable, 0.05 XMR approved price, 3-business-day delivery and binary-checklist acceptance terms. |
| ac6 | MET | `monero-tooling-proposal-template-2026-11-23.md:8,12,41-52` names client problem, XMR price placeholder and payment terms. |
| ac7 | MET | `business-report.js:324-331` Revenue (registry) names collected, spent, net and subscribers; `subscriber-registry.js:144-148` supplies the figures. Commit `15c9b3ab…`. |
| ac8 | MET | `subscriber-registry.js:11-22,69-135` whitelists ref/plan/amount/txid/evidence and writes only when verifier returns exactly true (default fails closed); `docs/business-reports/data/subscribers.json:1-12` holds one confirmed row. Commit `cf7d35b…` watcher is watch-only (`xmr-watcher.js:3-14`). |
| ac9 | MET | `subscriber-registry.js:88-96` six-field whitelist; `public/offer.html:81-84` states no deposit address/pooled wallet/routing. Targeted `*.js` grep found only negative assertions, no implementation; a full repo scan was not run by this file-tools-only delegate. |

Verdict: **NOT ACCEPTED** — 8 of 9 MET; ac3 has no dated owner crossing notification.

## proj_pmzhpx

| Criterion | Verdict | Evidence |
|---|---|---|
| ac1 | MET (kept) | Kept verdict: `market-data.js:306-328` keyless Kraken daily OHLC for XMRUSD; `business-config.js:117-127` provider `kraken`, symbol `XMRUSD`. |
| ac2 | UNMET | `business-config.js:117-127` enables the xmr family, and `monero-brief.js:120-134` has price/volume, but `business-report.js:297-331` (`dailyDigest`) carries NAV, risk and revenue only — no xmr price/volume fields. No evidence found in the daily digest. |
| ac3 | UNMET | Same evidence as mz1jq6 ac3: `server.js:3655` message lacks a date; threshold from `business-config.js:125`. No evidence found for price **and date** in the notification. |
| ac4 | MET | `monero-acquisition-runbook.md:21-31` owner withdrawal destination from `wallet.address`; `:37-44` every venue with XMR pair and fee fields (fees explicitly unconfirmed); `:50-65` owner acquisition steps. |
| ac5 | MET | `adapters/xmr-acquisition-adapter.js`: `build()` defaults `dryRun` to boolean true; `planOrder()` writes the intended order to a named JSON file (`xmr-acquisition-intent.json`) with `dryRun: true`, `status: NOT_SUBMITTED`, and no transport is imported or called. `tools/xmr-acquisition-adapter-test.js` proves zero network calls and asserts the written JSON. |
| ac6 | MET | `adapters/xmr-acquisition-adapter.js` `submitOrder()` gate requires `boundaries.liveTrading === true` (strict boolean; `LIVE_TRADING_NOT_AUTHORISED` otherwise) and refuses when the kill switch is armed (`KILL_SWITCH_ARMED`); `business-config.js:49` keeps `liveTrading: false` in the committed file. Both paths are covered by `tools/xmr-acquisition-adapter-test.js` (exit code 0). |
| ac7 | MET (kept) | Kept verdict: `business-config.js:343-359` `canSign: false`, receive/custody owner, no seed/signing key/withdrawal credential; `monero-acquisition-runbook.md:29`. |
| ac8 | MET | Recorded by orchestrator this tick: `node tools/business_test.js` → 221 passed, 0 failed, **EXIT CODE 0**, with xmr family enabled (`business-config.js:117-127`). Not rerun by this delegate. |
| ac9 | MET (kept) | Kept verdict: `monero-acquisition-runbook.md:33-44` records keyless public-API venue checks with date 2026-11-22 and UNVERIFIED routes. |

Verdict: **NOT ACCEPTED** — 7 of 9 MET (ac1/ac7/ac9 retained); ac2 and ac3 UNMET.

`node tools/business_test.js`: 221 passed, 0 failed, exit code 0 (orchestrator-recorded fact; no test executed by this delegate). `node tools/xmr-acquisition-adapter-test.js`: exit code 0, both cases PASS (orchestrator-executed).

Orchestrator correction at acceptance: the QA delegate read the tree before the parallel build task wrote the connector, so ac5/ac6 were first recorded UNMET as "module not present at verification time". The module now exists and both gates are proven by its test; those two verdicts were corrected above against the committed source. No other verdict changed.

Boundary note: no live trading (`business-config.js:49`), realCapital/externalPublishing false; no project accepted. Verification is a report only — neither project's board criteria were marked met by this task, and no `/accept` or `/ratify` call was made.
