# New projects triage and plan — 2026-11-22

Triage and plan for `proj_cv1cjp` (memecoin discovery feed and scanner role, Phase 1
simulation only) and `proj_pmzhpx` (fund the Monero wallet: XMR acquisition path, price
monitoring, owner-authorized automation). Both are `registered` with typed binary
checklists and no sprint. **Every criterion in both projects is currently unmet.** This
document is the triage and the plan, not delivery and not acceptance.

Evidence base: `docs/memecoin-discovery-feed-spec.md`, `docs/data-providers.md`,
`business-config.js` (read-only), and the two projects' criteria and task records in
`state/agency.json`.

## 1. Checklist triage

Rule (P2): one criterion is one falsifiable sentence with one named evidence source.
A criterion that bundles file existence with behaviour, or two behaviours, is compound
and must be split before QA can mark it `met`/`unmet`.

### 1.1 proj_cv1cjp — ac_1..ac_10

| ID | Single binary? Evidence source | Verdict / precise rewording |
| --- | --- | --- |
| ac_1 | No. Bundles existence, nine fields, named chain. Evidence: `market-data.js` + a named test. | Compound. Reword: "A discovery adapter exported from `market-data.js` returns, for chain `solana`, a record with keys `pairAddress`, `tokenAddress`, `symbol`, `priceUsd`, `liquidityUsd`, `volume24h`, `priceChange24h`, `pairAgeMinutes`, `txns`, as asserted by a named test." |
| ac_2 | No. Two behaviours: cache retained, report written. Evidence: `state/market/` + report file. | Split into ac_2a: "A refresh whose fetch is forced to fail leaves the prior discovery cache file under `state/market/` byte-unchanged." ac_2b: "That refresh writes a report entry naming each pair it did not refetch." |
| ac_3 | No. Config declaration plus filter behaviour; "fails a threshold" unnamed. Evidence: `business-config.js` + filter test. | Split. Config: "A `memecoins` family declares `minLiquidityUsd`, `minVolume24hUsd`, `minPairAgeMinutes`, `maxPriceChange24h`, `maxCandidates`." Filter: "For each of those five fields, a candidate violating only that field is excluded by the filter." |
| ac_4 | No. Call, write, and ordering in one claim; "named json file" not named. Evidence: `business-desk.js` + test. | Reword: "The desk cycle writes the discovery shortlist to `state/market/memecoin-shortlist.json` before the sweep step in the same run, as asserted by a named test." The file name must be fixed in the sprint. |
| ac_5 | No. Role presence plus three negative write-access claims. Evidence: `agency.js` ROSTER. | Reword: "The `agency.js` ROSTER contains a `scanner` role whose `writePaths` equals exactly `['state/market/memecoin-shortlist.json']`." The single positive field makes the negatives falsifiable. |
| ac_6 | Yes, once the floor is named. Evidence: `risk-engine.js` + test. | Keep, but name the evidence: "With a memecoin liquidity below `memecoins.minLiquidityUsd`, the risk engine returns an order refusal, as asserted by a named test." |
| ac_7 | No. Verdict plus trade abstention. Evidence: integrity verdict file + desk state. | Split into ac_7a: "A memecoin whose 24h change exceeds `dataIntegrity.maxSessionMove.memecoin` gets a failed data-integrity verdict." ac_7b: "The desk places no order for that instrument." |
| ac_8 | Yes. Evidence: exit code of `node tools/business_test.js`. | Keep. "Enabled" must mean the family is committed with `enabled: true`. |
| ac_9 | No. Two claims, and the negative scan has no named pattern set. Evidence: documented repo scan + standing verdict. | Reword: "A repo scan using the four documented pattern sets (wallet signing, private-key handling, on-chain execution, live credential) returns no code-path match outside the recorded `WALLET` declaration and its documentation, and `ac_no_live` remains `met`." |
| ac_10 | No. Address value plus boolean type. Evidence: `business-config.js` `WALLET` record + test. | Reword: "`business-config.js` exports `WALLET` with `address` equal to the owner's recorded Monero receive address and `canSign` strictly `false` (boolean), as asserted by a named test." |

**Confirmation — ac_9 narrowing (requested by owner): correct.** The criterion forbids
wallet signing, private keys, on-chain execution and live credentials while allowing a
recorded receive address with `canSign: false`. That is consistent with `ac_no_live`
("no live trading credential and no real-money order exists anywhere in the office"):
a public receive address is not a credential and cannot move funds. `business-config.js`
records the address as `kind: 'receive'`, `custody: 'owner'`, `canSign: false` and states
this explicitly in its comment. The scan must therefore whitelist that record and its
docs, or it will produce false positives on the word "wallet".

### 1.2 proj_pmzhpx — ac_1..ac_9

| ID | Single binary? Evidence source | Verdict / precise rewording |
| --- | --- | --- |
| ac_1 | No. Adapter, daily bars, keyless refresh in one claim. Evidence: `market-data.js` + test. | Reword: "A `kraken` adapter exported from `market-data.js` returns daily bars for `XMRUSD` from the public Kraken API with no key, as asserted by a named test." |
| ac_2 | No. Config plus digest fields. Evidence: `business-config.js` + daily digest file. | Split into ac_2a: "An `xmr` market family served by `kraken` is declared in `business-config.js`." ac_2b: "The daily digest carries an XMR price field and an XMR volume field." |
| ac_3 | No. Threshold plus notification. Evidence: config + notify path + test. | Reword: "With a crossing threshold recorded in `business-config.js` and a bar that crosses it, the existing notify path posts one owner notification naming XMR and the crossing price." |
| ac_4 | No. Five bundled artefacts. Evidence: `docs/business-reports/monero-acquisition-runbook.md`. | Reword: "The runbook names each venue checked with its XMR pair, trading fee and withdrawal fee/minimum, and gives acquisition and withdrawal steps using the address from `business-config.js` `wallet.address`." |
| ac_5 | No. Write plus no-network. Evidence: connector module + named JSON file + stubbed transport test. | Reword: "Called with `dryRun: true`, the connector writes its intended order to `state/acquisition/intended-order.json` and makes zero outbound network calls." The file name must be fixed in the sprint. |
| ac_6 | No. Runtime guard plus committed value; "explicit owner authorization" is missing entirely. Evidence: connector + `business-config.js` + test. | Split. ac_6a: "The connector refuses an order unless `liveTrading` is the boolean `true` (strict equality)." ac_6b: "The committed `business-config.js` has `liveTrading: false`." Add ac_6c: "No order is sent without an owner authorization record for that order." |
| ac_7 | No. Negative scan plus field type. Evidence: documented repo scan + config. | Reword: "A repo scan returns no Monero seed phrase, wallet signing key or exchange withdrawal credential, and `WALLET.canSign` is strictly `false` (boolean)." |
| ac_8 | Yes. Evidence: exit code of `node tools/business_test.js`. | Keep, with the `xmr` family committed as enabled. |
| ac_9 | Yes, once the report path is named. Evidence: research report file. | Reword: "A research report at a named path lists each venue where an XMR pair was verified from this host and the date of that check." |

**Confirmation — custody and live path (requested by owner): accepted as a boundary.**
The office holds no key and no custody at any point: the wallet record is a destination
only, with `canSign: false`, and the runbook records what the owner must do by hand.
Live acquisition stays behind the owner's `liveTrading` flag (boolean `true` required,
strict equality) **and** requires explicit owner authorization before any order is sent;
the proposed ac_6c makes that second condition testable. In the committed file
`liveTrading` is boolean `false`, alongside `realCapital: false` and
`externalPublishing: false`.

## 2. Plans

### 2.1 proj_cv1cjp

Phase order: Research → Design → Development → Review → Deployment → Operations
(the project's registered phases).

- **Research** — verify a keyless Solana DEX endpoint (DexScreener primary,
  GeckoTerminal fallback) from this host; record the result in `docs/data-providers.md`
  using the existing provider-table format, including its failed-refresh behaviour.
  If neither is keylessly reachable, the family stays off and the gap is reported.
- **Design** — fix the shortlist file path, the nine adapter field names, the five
  thresholds plus `minTokensPriced`, and the `memecoin` session-move limit; write the
  split criteria above into the typed checklist.
- **Development** — adapter and cache namespace (ac_1, ac_2); `memecoins` family, filter
  and integrity/risk treatment (ac_3, ac_6, ac_7); desk discovery step before the sweep
  (ac_4); scanner role with the single write path (ac_5); boundary scan and wallet
  evidence (ac_9, ac_10).
- **Review** — QA marks each split criterion against its named evidence; `business_test.js`
  gate (ac_8). Product Owner accepts; do not self-accept (P7/P8).
- **Deployment / Operations** — local commit of any code deliverable with SHA in
  `deliverable.ref`; daily digest reports discovery failures and shortlist size.
- **Board mapping:** no criterion has an existing delivery task. New tasks to book:
  (a) discovery adapter + failed-refresh cache, se, 8h → ac_1/ac_2;
  (b) config family, filter, risk and integrity, se, 8h → ac_3/ac_6/ac_7;
  (c) desk discovery step and shortlist file, se, 4h → ac_4;
  (d) scanner role and restricted write path, build, 4h → ac_5;
  (e) boundary scan, wallet evidence and test gate, QA, 4h → ac_8/ac_9/ac_10.

### 2.2 proj_pmzhpx

Phase order: Planning → Analysis → Design → Development → Review → Deployment → Operations.

- **Planning / Analysis** — `task_vbu56v` (PO, 4h) produces this triage and sprint;
  `task_um32so` (BE, 8h) re-verifies venues and writes the runbook.
- **Design** — fix the intended-order JSON path, the price-alert threshold field and the
  owner-authorization record that gates any live order.
- **Development** — `task_ywrsz7` (se, 10h) delivers the Kraken adapter, the `xmr`
  family, digest fields, alerting and the test gate. New tasks: connector dry-run and
  order file (se, 8h) → ac_5; liveTrading guard, strict boolean checks and owner
  authorization record (se, 4h) → ac_6; boundary scan and `canSign` evidence (QA, 2h)
  → ac_7.
- **Review / Deployment / Operations** — QA verifies against evidence, PO accepts;
  venue report dated, digest carries the gap list when a venue goes dark.
- **Board mapping:** `task_um32so` → ac_4/ac_9; `task_ywrsz7` → ac_1/ac_2/ac_3/ac_8;
  `task_vbu56v` closes Planning only. Book the three new tasks above for ac_5/ac_6/ac_7.

## 3. Sprints

| Project | Sprint name and goal | Criteria / tasks closed | Rough capacity |
| --- | --- | --- | --- |
| proj_cv1cjp | "Memecoin Discovery 1" — keyless discovery to a filtered shortlist, no execution | ac_1..ac_10 via five new tasks (a)-(e) | ~28h of 60h budget |
| proj_pmzhpx | "Monero Funding 1" — XMR price monitoring, verified venue runbook, gated dry-run connector | ac_1..ac_9; `task_vbu56v`, `task_ywrsz7`, `task_um32so` plus three new tasks | ~36h of 40h budget (4+10+8+8+4+2) |

Estimates are the board figures (vbu56v 4h, ywrsz7 10h, um32so 8h); new-task hours are
planning estimates, not commitments.

## 4. Sequencing

1. Keep `sprint_clsykp` / Trading Cycle 1 on its normal cadence as the baseline; it owns
   `business-desk.js`, `risk-engine.js` and the standing reports both projects edit.
2. Run `proj_pmzhpx` first: `task_ywrsz7` (se) and `task_um32so` (BE/researcher) are
   already in progress and use different roles, so they can proceed in parallel. The
   adapter establishes the keyless-public-provider and failed-refresh pattern that
   `proj_cv1cjp` then reuses; the venue list fixes the connector's order shape.
3. Start `proj_cv1cjp` after `task_ywrsz7` lands. `build/se` is shared with the standing
   trading project and the revenue project, and both new projects edit `market-data.js`
   and `business-config.js`; one owner per file per commit avoids write collisions.
4. Neither project takes a gate slot or capital: both are simulation-only and
   boundary-safe (`liveTrading: false`, `realCapital: false`,
   `externalPublishing: false`). They sequence on shared role capacity and file
   ownership, not on budget or approval contention.

## 5. Risks and out of scope

Risks: public DEX endpoints rate-limit or change shape (failed refresh keeps the stale
cache and must name unpulled pairs); a memecoin's 24h move may exceed even its own
session-move limit, so most candidates failing integrity is a finding, not a bug; venue
checks go stale and must carry the check date; a loose truthiness test could let the
connector send a live order, so use strict boolean equality and stub the transport in
tests; negative scans prove absence only over the named pattern set at a point in time.
If hours exceed the sprint estimate, raise the overrun in the owner digest rather than
spending them.

Explicitly out of scope: on-chain execution, swap routing, slippage/MEV handling, live
capital, custody, signing keys, seed phrases, exchange withdrawal credentials, any order
sent by the office, intraday or minute bars, proxy instruments, memecoin promotion to the
traded universe, publishing under the owner's name, and Phase 2 on-chain work (an owner
decision refused by `ac_no_live` until separately authorized).

## Verification

File written: `/home/stocks/virtual-office/docs/business-reports/new-projects-triage-plan-2026-11-22.md`

A reviewer should check: (1) no criterion is claimed `met` here and `state/agency.json`
still records all of them `met: false`; (2) the two confirmations match
`business-config.js` `WALLET` and the `ac_no_live` entry; (3) task IDs and estimates match
`state/agency.json` lines 1269-1336; (4) no code or config file was changed — this is the
only new file; (5) length exceeds the initial 90-130 line target because both checklists, both plans
and both sprint plans are covered in full.
