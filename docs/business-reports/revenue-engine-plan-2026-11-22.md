# Revenue engine plan — proj_tmetsm (2026-11-22)

Status: RECOMMENDATION ONLY. No engine, price, payment, or publication right is
authorized by this document.

## 0. Sources and how this plan was assembled

Drafted by the documenter delegate from the task brief, then verified and
completed by the orchestrator against the four named sources:
`docs/monero-funding-plan.md`, `business-config.js`,
`docs/business-reports/new-projects-triage-plan-2026-11-22.md` and
`docs/memecoin-discovery-feed-spec.md`. The recorded receive address and the
boundary flags below were read from `business-config.js` by the orchestrator
and inserted verbatim. The criterion table in §1 is inferred from the brief and
must still be reconciled with the board checklist before QA verifies it.

No received payment, approved price, or met criterion is asserted anywhere.
No credential is invented; a Monero receive address is public information and
is not a credential.

## 1. Triage of proj_tmetsm

Goal: **zero capital, no custody, no pass-through**. Current state: **all
acceptance criteria are unmet** — none has evidence, so none may be marked
`met`. One criterion must be one falsifiable sentence with a named evidence
source.

Build constraints confirmed: no customer deposit addresses; no pooled wallets;
no payment routing; the office never holds or moves customer money; the
registry records incoming payments to the owner wallet only.

Criterion check (inferred from the brief; reconcile with the board):

| # | Claim subject | One binary claim? | Evidence source | Verdict |
|---|---|---|---|---|
| 1 | Static offer content exists | Yes when reworded | Offer file path | Unmet |
| 2 | Lead engine recorded | Yes | This plan §2 + board | Unmet |
| 3 | First price point recorded | Yes | This plan §2 + owner record | Unmet |
| 4 | Receive rail is XMR to recorded address | Yes | `business-config.js` `wallet.address` | Unmet |
| 5 | Registry logs only confirmed incoming owner-wallet payments | Compound | Registry + lookup log | Unmet |
| 6 | Delivery log exists and logs deliveries | Compound | Delivery log path | Unmet |
| 7 | Digest has a revenue section | Yes | Digest output | Unmet |
| 8 | Boundaries false and no real orders issued | Compound | Flags + order log | Unmet |

Compound claims and precise rewording:

- #5 → "The registry contains only entries whose txid is confirmed on-chain to
  the recorded receive address." Separate: "The registry has no customer
  deposit address or pooled-wallet field."
- #6 → "A delivery log file exists." Separate: "Each delivery has a timestamp,
  a recipient reference and a content reference."
- #8 → "In `business-config.js`, `liveTrading`, `realCapital` and
  `externalPublishing` are all `false`." Separate: "The order log has no real
  order."

## 2. Engine recommendation (PROPOSAL)

| Engine | Time to first payment | Ceiling | Capital | Risk |
|---|---|---|---|---|
| A — paid intelligence subscription | Moderate | High (recurring) | Zero | Publication + subscriber delivery need owner authorization |
| B — client engineering via Foundry handoff | Fastest | Medium (billable) | Zero | Foundry capacity; collection needs authorization |
| C — bounties / paid issues | Slowest | Low–medium | Zero | Counterparty discovery; weak fit to build scope |
| D — paid signal tier | Moderate | Medium–high | Zero | Highest boundary risk; reads as live-trading activity |

Proposal: **lead with A**, with **B as the fallback for a faster first payment**
once the interoffice route is confirmed. A matches the §4 scaffolding, needs no
capital or custody and has the better ceiling. D is deferred: it strains
liveTrading-OFF. The evidence for timing comes from `task_zgjobt`, which is
still open; these are hypotheses, not measured results.

Proposed price point (not approved): **0.01 XMR per month** — small,
non-material, one number, in the plan's currency. No price is approved until
the owner authorizes it.

Receive rail (proposal): **XMR** to the owner's recorded receive address in
`business-config.js` → `wallet.address`, quoted verbatim here:

```
89Cgi4CvHx7Xd5AHizYnUea8mpk3KVbBjC9x5Jn51uNDAd1aBGaJbRhXX1QQBb8z47M4a6nri2zd85CRzVzm7ZVYCB6aPeQ
```

Verified record: `network: monero`, `kind: receive`, `custody: owner`,
`canSign: false`, `purpose: treasury`. The office holds no key and no custody;
a receive address is public and is not a credential.

## 3. Open owner decisions (not settled here)

Explicit owner authorization is required for:

1. **Which engine leads** — A proposed; B/C/D remain open.
2. **The price point** — 0.01 XMR/month proposed; no price is approved.
3. **What the office may publish under the owner's name** — offer wording,
   research content and attributed statements are all unapproved.

No real-money collection, external publishing, or external subscriber delivery
may begin until the relevant decision is authorized and recorded.

## 4. Boundary compliance

Verified in `business-config.js` → `MANDATE.boundaries`: **liveTrading OFF,
realCapital OFF, externalPublishing OFF** — all `false`.

Plainly: any real-money collection, external publishing, or delivery to
external subscriber channels stays behind explicit owner authorization. All
three flags are false today, so none of those actions is in scope now.

Build work is **boundary-safe scaffolding only**: static offer content (no live
checkout); a registry recording only confirmed incoming payments via read-only
lookup to the recorded receive address; a delivery log; and a digest revenue
section. No custody, no routing, no issuance of real orders. The standing
criterion `ac_no_live` — no live trading credential and no real-money order
anywhere in the office — continues to hold.

## 5. Sprint plan and sequencing

One sprint for proj_tmetsm, at board estimates:

| Task | Est. | Closes | Dependency / gate |
|---|---|---|---|
| zil5ja | 4h | Triage + this plan (§1–§3) | Prerequisite for both others |
| zgjobt | 8h | Platform + price evidence | researcher/be; after zil5ja |
| n3bchi | 16h | Offer, registry, delivery log, digest section | After owner decisions + boundary review |

Against proj_cv1cjp (memecoin discovery) and proj_pmzhpx (XMR price tracking,
venue runbook, dry-run connector), sharing build/se and researcher/be capacity:

- zil5ja runs first; it is the planning prerequisite for both other tasks.
- zgjobt supplies platform and price evidence. Align its researcher/be slice
  with proj_pmzhpx's venue runbook and proj_cv1cjp's discovery feed; do not
  duplicate inputs.
- n3bchi starts only after the §3 decisions and a boundary review confirm all
  flags false. It competes with proj_pmzhpx's dry-run connector for build/se;
  run it after that connector if capacity is contended.

## 6. Risks and out of scope

Risks: unresolved §3 decisions block n3bchi; a flag changed mid-sprint
invalidates the boundary claim; a stale config address could misdirect XMR;
a read-only lookup may treat an unconfirmed tx as confirmed; publishing under
the owner's name is client-visible.

Out of scope: collecting funds, checkout, custodial or pooled wallets, customer
deposit addresses, payment routing, real orders, live trading, external
publishing, external subscriber delivery, price approval, and Phase 2 on-chain
work.

## 7. Verification

File written: `docs/business-reports/revenue-engine-plan-2026-11-22.md`

A reviewer should confirm:

1. The receive address in §2 matches `business-config.js` `wallet.address`
   verbatim, and `wallet.kind` / `wallet.canSign` still read `receive` / `false`.
2. `liveTrading`, `realCapital` and `externalPublishing` are all `false` in
   `business-config.js` → `MANDATE.boundaries`.
3. §3 still lists the three owner decisions as open and unauthorized.
4. No claim states a payment received, a price approved, or a criterion met.
5. The §1 criterion table is reconciled against the board checklist before QA
   marks any criterion `met`.
6. This file is the only artifact of `task_zil5ja`; no code or config was
   changed for it.
