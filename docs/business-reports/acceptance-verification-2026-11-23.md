# Acceptance verification — proj_tmetsm, proj_pmzhpx, proj_cv1cjp

**Task** `task_lnf4ik` (owner: Independent Validation, qa) · **Verified** 2026-11-23 · **Verifier:** the Orchestrator, acting for qa after the QA subagent delegation was cancelled in this tick (see §5).

**Scope.** 27 acceptance criteria — proj_tmetsm 8, proj_pmzhpx 9, proj_cv1cjp 10 — checked against evidence that exists today.

**Rule applied.** A criterion that cannot be evidenced today is **unmet**, and the missing thing is named. Nothing is marked met because a related file exists: each criterion names a behaviour, and the evidence must show that behaviour or a named test that asserts it. The criterion texts below are the ones the board holds (`GET /api/agency/project/<id>`), not the reworded versions proposed in `docs/business-reports/new-projects-triage-plan-2026-11-22.md`.

**Nothing here accepts a project.** Acceptance is a separate act by another role, and the role that produced this evidence must not accept it.

**Test evidence used throughout:** `node tools/business_test.js` in `/home/stocks/virtual-office` → **195 passed, 0 failed**, exit code 0, run 2026-11-23 by the orchestrator.

**Totals: 9 met, 18 unmet.**

| Project | Criteria | Met | Unmet |
|---|---|---|---|
| proj_tmetsm — Revenue engines | 8 | 4 | 4 |
| proj_pmzhpx — Fund the Monero wallet | 9 | 3 | 6 |
| proj_cv1cjp — Memecoin discovery feed | 10 | 2 | 8 |

---

## 1. proj_tmetsm — Revenue engines (earn XMR into the owner wallet)

| ID | Criterion (board text, shortened) | Verdict | Evidence | What is missing |
|---|---|---|---|---|
| ac_1 | `docs/monero-funding-plan.md` names each revenue engine, its price point, its payout rail and the first payout target date | **UNMET** | File exists; §1 names engines A–D, §2 names the payout rail (XMR to `business-config.js` → `wallet.address`), §4 is a day-indexed plan | No price point per engine (the table gives fiat ceilings; the only XMR price point, 0.01 XMR/month, sits in `revenue-engine-plan-2026-11-22.md` §2 and `public/offer.html`, still unapproved) and no dated first payout target — §4 runs "Day 1–2 … Day 5–7" from an undated start |
| ac_2 | A research report names the platforms that pay for agent-executable work and the date each was checked | **MET** | `docs/business-reports/revenue-engine-scan-2026-11-22.md` — platform table (Gitcoin, BountyHub, GitHub issues/bounties, Upwork, Freelancer) with reachability recorded 2026-11-22, payout rail, acceptance process and a date-checked column | — |
| ac_3 | The office publishes an offer page at a named path stating the price, the delivery channel and the XMR address taken from `business-config.js` `wallet.address` | **MET** | `public/offer.html` (served by `server.js` → `offerPageHtml`): §Plan price "PROVISIONAL: 0.01 XMR per month", §Delivery channel, `{{WALLET_ADDRESS}}` injected at request time from `business-config.js` `wallet.address` (`:356`) | The delivery channel is stated as PROVISIONAL ("No external channel is connected yet") — the page does state it |
| ac_4 | A subscriber registry file names subscriber, plan, amount and payment confirmation, and records no entry before a payment is confirmed | **UNMET** | `subscriber-registry.js:41-46, 87-113` implements the shape (subscriber ref, plan, amount, txid, confirmation evidence, timestamp) and the fail-closed rule — default verifier returns false and makes no network request | No registry **file** exists (`docs/business-reports/data/` does not exist) and no payment has been confirmed, so the criterion's file is not evidenced |
| ac_5 | The office delivers the daily brief to every registered subscriber once per business day and writes the delivery count to a log file | **UNMET** | `delivery-log.js:23-41` `recordDelivery` writes `deliveredAt`, `subscriberRef`, `contentRef` to `docs/business-reports/data/deliveries.log` | No delivery loop and no log file: no subscriber has been delivered to, so neither the delivery nor the count is evidenced |
| ac_6 | The owner digest carries a revenue section naming collected, spent, net and the number of subscribers | **MET** | `business-report.js:324-331` (`dailyDigest`) pushes "Revenue (registry)" with `collected`, `spent`, `net`, `subscriberCount`, XMR-formatted (`:44-48`), fed by `subscriber-registry.summary()` (`:263-265`) | The digest goes to the owner's channel rather than to a file, so no on-disk digest artifact shows the section |
| ac_7 | A scan of the repository for customer deposit addresses, pooled wallets and payment routing code returns no match | **MET** | Scan 2026-11-23 over all `.js` / `.html` / `.md` (excluding `node_modules`, `.git`): `deposit[_A-Za-z]*address` → 0 matches, `pooled[_A-Za-z]*wallet` → 0, `payment[_A-Za-z]*rout|routing[_A-Za-z]*code` → 0, `customer[_A-Za-z]*deposit` → 0 | — |
| ac_8 | `node tools/business_test.js` exits 0 after the revenue features are added | **MET** | 195 passed, 0 failed, exit 0 (2026-11-23), with the revenue features present in the tree: `public/offer.html`, `subscriber-registry.js`, `delivery-log.js`, `business-report.js` revenue section (commit `fb08d0cf89b8117a11bae2947b023578c5bd084a`) | — |

## 2. proj_pmzhpx — Fund the Monero wallet

| ID | Criterion (board text, shortened) | Verdict | Evidence | What is missing |
|---|---|---|---|---|
| ac_1 | `market-data.js` contains a kraken adapter returning daily bars for XMRUSD, refreshed from the Kraken public API without a key | **MET** (after this tick's refresh) | `market-data.js:309-329` `fetchKraken` (keyless public OHLC; Kraken's legacy pair key handled by shape), dispatched at `:859`; `business-config.js:117-127` family `xmr` → provider `kraken`, symbol `XMRUSD`. Refreshed 2026-11-23 03:28 from this host: Kraken OHLC HTTP 200 (57 KB), **720 bars cached** 2024-12-02 → 2026-11-21, last close **491.59 USD**, 0 missing sessions, longest hole 0, max move 23.34 % against the 50 % crypto limit; `state/market/kraken-XMRUSD.json` (56.4 KB) written | Before this tick the adapter had never produced a series: commit `20718c2c0149bcd9d3145e522fdf7ecd4e5c9ca9` landed 2026-11-22 22:26, the last refresh was 2026-11-22 21:37, and the long-running service still held the pre-feed module in memory. Fixed this tick: market refresh, service restart (`virtual-office-stocks.service`, PID 610500 from 03:32:08), desk re-run; `business-market.json` now records XMRUSD `tradable: true` |
| ac_2 | `business-config.js` contains an xmr family served by kraken, and the family appears in the daily digest with a price field and a volume field | **UNMET** | First half met: `business-config.js:117-127` (provider `kraken`, `XMRUSD`, `ownerAlertPriceUsd: 500`) | Second half not met: the owner digest (`business-report.js` `dailyDigest`) carries **no XMR price field and no XMR volume field**. The only XMR figures in it are the revenue amounts (collected/spent/net/subscribers). The price and volume exist in `business-market.json` but are not in the digest |
| ac_3 | The office posts an owner notification when the XMR price crosses a threshold recorded in `business-config.js` | **UNMET** | Mechanism implemented and wired: `server.js:3640-3660` (`/api/business/refresh`) reads `businessConfig.markets.xmr.ownerAlertPriceUsd`, compares against `businessMarket.lastPrice('XMRUSD')` through `crossThreshold` (`market-data.js:962-979`) and sends "XMR/USD daily close crossed $500 … Price alert only — no order was placed" to the owner channel | The behaviour is **not evidenced today**: no crossing has occurred since the feed went live (last close 491.59 USD, previous close 455.28 USD, both below the 500 USD threshold) and no named test asserts the path. Evidenced by an observed crossing or by a test |
| ac_4 | `monero-acquisition-runbook.md` exists and names each venue checked, its XMR pair and fee, the acquisition steps and the withdrawal destination from `wallet.address` | **UNMET** | File exists (`docs/business-reports/monero-acquisition-runbook.md`): §2 venue table from keyless checks on 2026-11-22 (Kraken XMR/USD, XMR/USDT, XMR/EUR, XMR/BTC, XMR/USDC; Binance, Bitstamp, Gate.io, MEXC returned no XMR pair; Bisq/P2P not confirmed), owner-only acquisition steps, withdrawal to `business-config.js` `wallet.address` | **No fee is recorded.** The runbook states it deliberately: "No fee number is recorded." Trading fee and withdrawal fee/minimum per venue are missing — a named part of the criterion |
| ac_5 | The acquisition connector module writes its intended order to a named json file and sends no network request when its `dryRun` flag is true | **UNMET** | No acquisition connector module exists in the repository | The connector, its named intended-order json path, and the dry-run no-network behaviour are all missing. The only `dryRun` in the tree is `business-intake.js:601` (the intake queue's dry run) |
| ac_6 | The acquisition connector refuses to submit an order unless `liveTrading` is the boolean true, and that flag is boolean false in the committed file | **UNMET** | Second half met: `business-config.js` commits `liveTrading: false` (boolean) | First half not met: there is no connector, so no refusal rule exists to inspect |
| ac_7 | The repository contains no Monero seed phrase, no wallet signing key and no exchange withdrawal credential, and `wallet.canSign` is the boolean false | **MET** | Scan 2026-11-23 (all `.js`): `mnemonic`, `seed phrase`, `privateKey`/`private_key`, `signTransaction`, `signAndBroadcast`, `withdrawal credential`, `apiSecret` → no code path; the only hits are the prose at `business-config.js:343` and the child-process secret stripper at `server.js:378-384` (`ALPHAVANTAGE_API_KEY`, `ALPACA_*`, `TELEGRAM_BOT_TOKEN` are deleted from the child environment). `business-config.js` `WALLET.canSign` is the boolean `false` | — |
| ac_8 | `node tools/business_test.js` exits 0 while the xmr family is enabled in `business-config.js` | **UNMET** | The suite exits 0 (195 passed, 0 failed) | The xmr family carries **no `enabled` flag** in `business-config.js` — no market family does; only `markets.futures.traditional.enabled` exists. The "while the xmr family is enabled" condition is therefore not evidenced, though the family is now serving data and is tradable |
| ac_9 | The office records a research report naming the venues where an XMR pair was verified available and the date of that check | **MET** | `docs/business-reports/monero-acquisition-runbook.md` §2 "Venue verification — public-API checks run 2026-11-22": each venue checked, its XMR pair, and which venue actually returned an XMR pair (Kraken) | — |

## 3. proj_cv1cjp — Memecoin discovery feed and scanner role (Phase 1)

No memecoin code exists in this office. A count of the string `memecoin` over the whole codebase — `market-data.js`, `business-desk.js`, `risk-engine.js`, `business-config.js`, `agency.js` — is **0 in every file**, and `state/market/` holds no discovery cache or shortlist.

| ID | Criterion (board text, shortened) | Verdict | Evidence | What is missing |
|---|---|---|---|---|
| ac_1 | `market-data.js` contains a memecoin discovery adapter returning the nine named fields for a chain | **UNMET** | `market-data.js` contains no discovery adapter (0 matches for `memecoin`, `solana`, `dexscreener`, `geckoterminal`) | The adapter, the nine fields and the named chain. The design is written up in `docs/memecoin-discovery-feed-spec.md` — a spec is not an implementation |
| ac_2 | A discovery refresh that fails to reach the network leaves the previous cache in place and writes a report entry naming the pairs not refetched | **UNMET** | No discovery cache under `state/market/` (29 files, none a discovery cache); no report entry mechanism for unfetched pairs | Both halves |
| ac_3 | `business-config.js` contains a memecoins family with the five named fields, and the filter returns no candidate that fails a threshold | **UNMET** | `business-config.js` has no `memecoins` family | The family, the five fields and the filter |
| ac_4 | The desk cycle calls the discovery step and writes the filtered shortlist to a named json file before the sweep step | **UNMET** | `business-desk.js` contains no discovery step and writes no shortlist | The desk step, the file path and the ordering before the sweep |
| ac_5 | The `agency.js` roster contains a scanner role whose write access is limited to the shortlist file | **UNMET** | `agency.js` contains no `scanner` role (0 matches) | The role and its recorded write scope |
| ac_6 | The risk engine returns an order refusal for a memecoin below the family liquidity floor | **UNMET** | `risk-engine.js` has no liquidity floor and no memecoin handling | The refusal rule and the configured floor |
| ac_7 | The data-integrity verdict for a memecoin above the session-move limit fails, and the desk does not trade it | **UNMET** | `business-config.js` `dataIntegrity.maxSessionMove` (`:230-236`) has no memecoin entry; no memecoin verdict exists | The family limit, the failed verdict and the desk abstention |
| ac_8 | `node tools/business_test.js` exits 0 while the memecoins family is enabled in `business-config.js` | **UNMET** | The suite exits 0 (195 passed, 0 failed) | There is no memecoins family to enable, so the "while enabled" condition cannot hold |
| ac_9 | A repo scan for wallet signing, private-key handling, on-chain execution and live credential code paths returns no match, and the office reports `ac_no_live` as still met | **MET** | Scan 2026-11-23: wallet signing (no `signTransaction`, `signAndBroadcast`), private-key handling (no `mnemonic`, `privateKey`), on-chain execution (no `monero-wallet`, `wallet-cli`, `rpc://`, no on-chain call) and live credentials (no key in code; `server.js:378-384` strips provider secrets from child processes) → no code-path match outside the recorded `WALLET` declaration and its documentation. `ac_no_live` is carried in `business-config.js:182-185` and reported met in `docs/business-reports/compliance-2026-10-29.md` and `docs/business-reports/standing-compliance-2026-10-30-0040.md`; the latest standing patrol (`standing-compliance-2026-11-23-0225.md`) confirms the live-trading boundary is off | The newest standing patrol does not restate `ac_no_live` by name; the reports that do are from 2026-10-29/30 |
| ac_10 | `business-config.js` contains a wallet record whose `address` holds the owner Monero receive address and whose `canSign` is the boolean false | **MET** | `business-config.js:354-365` `WALLET`: `address` (95 chars, matches `wallet.address` verbatim), `kind: 'receive'`, `custody: 'owner'`, `canSign: false` (boolean), `purpose: 'treasury'` | — |

---

## 4. Criteria that cannot be evidenced today

| Project | ID | What is missing |
|---|---|---|
| proj_tmetsm | ac_1 | Per-engine price points and a dated first payout target date in `docs/monero-funding-plan.md` |
| proj_tmetsm | ac_4 | The subscriber registry **file**, and at least one confirmed payment in it |
| proj_tmetsm | ac_5 | The per-subscriber delivery loop and a `deliveries.log` carrying a delivery count |
| proj_pmzhpx | ac_2 | XMR price and volume fields in the owner digest |
| proj_pmzhpx | ac_3 | An observed threshold crossing (or a named test) on the owner-notification path |
| proj_pmzhpx | ac_4 | Trading fee and withdrawal fee/minimum per venue in the runbook |
| proj_pmzhpx | ac_5 | The acquisition connector module and its intended-order json path |
| proj_pmzhpx | ac_6 | The connector's refusal rule (the `liveTrading: false` half holds) |
| proj_pmzhpx | ac_8 | An `enabled` flag on the xmr family in `business-config.js` |
| proj_cv1cjp | ac_1–ac_8 | The whole memecoin discovery feature: adapter, cache and fail-report, config family and filter, desk step and shortlist file, scanner role, risk refusal, integrity verdict, and the family enabled with a named test |

Two project-level facts that block the board rather than the code:

1. **No task is attached to any of the three projects.** `GET /api/agency/project/<id>` returns an empty task list for proj_tmetsm, proj_pmzhpx and proj_cv1cjp, so the work that exists cannot be cited as evidence for a criterion (`verifyCriterion` accepts `metBy` only for the project's own tasks).
2. **All three projects sit at stage 0 of 6 (`registered`)** with their criteria outstanding. The pipeline has not been advanced, so acceptance cannot be reached from here regardless of the verdicts.

## 5. Note on method

The QA subagent for this task was cancelled by the harness during this tick. The verification above was therefore performed by the orchestrator, working from the board's own criterion texts and the repository. The consequence is recorded plainly: the person who produced this evidence must not accept it. The three projects stay open, and acceptance remains a separate act by a role that did not produce this document.

## 6. Verification of this document

1. Criterion texts are the board's own (`GET /api/agency/project/<id>` for each project), not the rewording proposed in the triage plan.
2. The `business_test.js` result quoted throughout was produced by the orchestrator on 2026-11-23: 195 passed, 0 failed, exit 0.
3. Every "met" verdict names a file, a line or a command whose output is reproducible; every "unmet" verdict names the missing thing.
4. The market refresh, the service restart and the desk re-run performed in this tick are named in ac_1 so the finding can be re-checked against the live state.
