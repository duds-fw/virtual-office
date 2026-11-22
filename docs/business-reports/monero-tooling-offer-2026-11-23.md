# Monero treasury tooling — one-off offer sheet — 2026-11-23

**Status: the 0.05 XMR report is APPROVED; the 0.30 XMR dashboard price is HELD.** The owner answered board decision `dec_potdo` on 2026-11-23 (option a — recorded as `docs/agency-decisions.md` D13): 0.05 XMR may be quoted for Offer 1; 0.30 XMR may **not** be quoted for Offer 2, and no other figure may be quoted for it either, until the crypto-native segment research (`task_dgtt4q`) reports comparable prices. No client has been quoted, nothing has been published, and no payment has been received. Prepared for board task `task_idi0ly` (project `proj_mz1jq6`) — the second revenue line named in owner decision D12 (`docs/agency-decisions.md:763-765`): one-off tooling priced in XMR, for a holder, delivered by Harbor (origination, quote, acceptance) and Foundry (implementation, over the interoffice handoff).

## 0. What this sheet is built from

`business-config.js:354-365` (receive address, `kind: 'receive'`, `custody: 'owner'`, `canSign: false`) · `:48-59` (live trading / real capital / external publishing all `false`) · `:117-127` (the `xmr` family: Kraken provider, `XMRUSD`) · `:162-186` (digest, weekly report, `ac_no_live`) · `market-data.js:301-328,962-979` (keyless Kraken XMR/USD daily OHLC; the pure threshold-crossing rule) · `server.js:3644-3660` (the XMR price alert — "price alert only, no order was placed") · `subscriber-registry.js:41-46,87-113` (income only on confirmation; the default verifier fails closed) · `delivery-log.js:1-40` (a delivery is recorded locally, never sent externally) · `docs/interoffice-operations.md:54-70,120-148` (the Harbor to Foundry path) · `docs/monero-funding-plan.md:33,52-70` (engine B; the rail) · `docs/business-reports/revenue-engine-plan-2026-11-22.md:56-96` (the unapproved 0.01 XMR point; the open owner decisions) · `docs/business-reports/new-projects-triage-plan-2026-11-22.md:95-111` (board estimates) · `docs/business-reports/monero-acquisition-runbook.md:17-31,50-65` (the address; the no-key statement; owner-only steps) · `public/offer.html:33-38,58-82` (the subscription page — still PROVISIONAL; this line does not touch it).

### 0.1 What already exists, and what a quote would still have to build

| Piece | State | Evidence |
| --- | --- | --- |
| Keyless XMR/USD daily OHLC from Kraken | exists | `market-data.js:301-328`, `business-config.js:117-127` |
| Pure price-threshold crossing rule | exists | `market-data.js:962-979` (`crossThreshold`) |
| XMR price alert delivered to a channel | exists | `server.js:3644-3660` |
| Markdown report files under `docs/business-reports/` | exists | `business-report.js:31-37`; `ac_weekly` (`business-config.js:166-169`) |
| Revenue registry + digest revenue section | exists | `subscriber-registry.js`; `business-report.js:263-265,324-329` |
| Local delivery log | exists | `delivery-log.js:1-40` |
| Read-only on-chain payment confirmation | **absent** — the verifier fails closed | `subscriber-registry.js:41-46` |
| The client-facing dashboard itself | **to be built** — no such app exists in the office today | `public/` holds only `index.html`, `shift-layer.js`, `offer.html` |
| Client-scoped configuration (thresholds, treasury fields) | **to be built** per client | the office's config is office-scoped (`business-config.js:117-127`) |

---

## Offer 1 — XMR treasury balance and payment report

**Client problem.** A Monero holder cannot tell from the wallet screen alone what arrived, what left, and what the net movement was over a period.

**Deliverable** (one markdown report file and one plain-text summary):

- incoming payments: txid, XMR amount, date, and the confirmation the client supplied;
- outgoing payments: the same fields;
- net XMR movement over the period, and the balance at the start and the end of it;
- a flag on any output the client marks as possibly too small to spend — the office applies no dust threshold of its own and quotes none (§6);
- the arithmetic shown, so the client can check every line.

**Price: 0.05 XMR — APPROVED by the owner (D13, 2026-11-23).** Reasoning: a written deliverable using machinery the office already has (the report writer and the markdown report files under `docs/business-reports/`, `business-config.js:166-169`), about 6 hours of office capacity — inside the 4h–8h board estimates recorded for comparable research deliverables (`new-projects-triage-plan-2026-11-22.md:95-111`). It is five times the office's own approved 0.01 XMR monthly subscription point (D13; `revenue-engine-plan-2026-11-22.md:71-73`), because a one-off artifact takes capacity away from the daily product. **The owner approved this figure on 2026-11-23; any change to it is the owner's.**

**Delivery time: 3 business days**, from the day the client provides the materials and the payment is confirmed. The office's business day is the digest day (`ac_digest`, `business-config.js:162-165`).

**What the client provides:** the wallet's public receive addresses; the period to report; and either a list of txids with amounts or a read-only export of the wallet's own view. **The client never provides a seed phrase or a private key, and the office will not accept one.** If one is offered, the work does not start.

**Acceptance terms.** The quote carries a typed binary checklist (D7.3, `agency-decisions.md:192-200`): one falsifiable sentence per criterion, each with a named evidence file. The verifying role marks each `met` / `unmet` against that evidence; the Product Owner accepts or requests changes (D7.2, `agency-decisions.md:168-190`). The office does not accept its own work (P7); only the client or the PO may accept (P8). **"Accepted" means:** every checklist criterion is `met` against a named evidence file, the Product Owner has accepted, and the client has confirmed in writing that the report reconciles with the client's own records.

**Payment terms.** Direct XMR to the recorded receive address, **Monero mainnet**:

```
89Cgi4CvHx7Xd5AHizYnUea8mpk3KVbBjC9x5Jn51uNDAd1aBGaJbRhXX1QQBb8z47M4a6nri2zd85CRzVzm7ZVYCB6aPeQ
```

(`business-config.js:356`; `wallet.kind: 'receive'`, `wallet.custody: 'owner'`, `wallet.canSign: false`.) **Proposed order: payment confirmed before the work starts** — quote accepted, client sends the XMR, payment confirmed, work begins. The office holds no client funds, no keys and no custody at any point: it cannot move, freeze, forward or refund money. The payment is the client's own transfer into the owner's wallet, which the office never pools with anything.

---

## Offer 2 — Self-hosted XMR price and treasury dashboard, with price alerting

**Client problem.** A holder wants one screen showing XMR price history and their own treasury position on a schedule — without giving anyone a key, without an exchange account, and with no custodian in the middle.

**Deliverable** (a self-hosted app the client runs on their own machine):

- daily XMR/USD price history from the keyless public Kraken OHLC endpoint — the same source the office itself uses (`market-data.js:301-328`, `business-config.js:117-127`), so the client gets the data source, not an office-held feed, and no account or API key is needed;
- a price panel: daily close, high/low and volume as a table, plus a simple plotted series of the close;
- the price alert, on the client's own thresholds, delivered to the client's own channel — the office already holds this pattern as a pure rule (`market-data.js:962-979`, `crossThreshold`) and as a working alert (`server.js:3644-3660`);
- a treasury panel fed by the client's own read-only source — a view-only address or the client's own node — with the office holding no key and never asking for one;
- a weekly written summary in the office's report format.

**Price: 0.30 XMR — NOT APPROVED; the price is HELD by the owner (D13, 2026-11-23).** Reasoning: a build, not a written deliverable — roughly 20–30 hours of office capacity, spanning the Harbor to Foundry handoff, plus configuration and a week of handover support. The effort figure is anchored on the board's recorded estimates for comparable XMR work (10h for the Kraken adapter, the `xmr` family, digest fields and alerting, plus 8h, in `new-projects-triage-plan-2026-11-22.md:103-109`) and the 16h estimate for the offer / registry / delivery build (`revenue-engine-plan-2026-11-22.md:120-122`). **The owner held this figure on 2026-11-23: no price may be quoted for Offer 2 — including 0.30 XMR — until the segment research reports comparable prices. The offer may be described; it may not be priced.**

**Delivery time: 10 business days**, from payment confirmation and the client's materials. The calendar includes the bridge: a request travels `project_proposal → proposal_ack → status_update → build_question → uatt_result → delivery_ready → accepted` (`docs/interoffice-operations.md:54-60,129-148`).

**What the client provides:** read-only wallet access — a view-only address or the client's own node — never a seed phrase or a private key; the alert thresholds; and the target machine. **No order, trade or transfer of the client's money is ever part of this offer.**

**Acceptance terms.** A typed binary checklist travels with the request, so it can be accepted later; a request without a checklist is not sent, and the checklist is merged, never replaced (`interoffice-operations.md:131-139`). **"Accepted" means:** every criterion is `met` against a named evidence file by the verifying role, the Product Owner has accepted, the delivery came back through the bridge as `accepted` rather than `rework_request`, and the client has confirmed the dashboard runs on the client's own machine — a screen or command output the client records is the evidence.

**Payment terms.** The same address, Monero mainnet, as Offer 1. **Proposed order: 50% confirmed before the work starts, the balance confirmed on acceptance** — the build is prepaid in part because the office has no capital and cannot fund the work itself, and the balance is withheld until the checklist passes so the client keeps the acceptance lever. Both payments are the client's own transfers into the owner's wallet. **The office holds no client funds, no keys and no custody at any point, and holds no client money between the two payments.**

---

## 3. Harbor originates, Foundry implements

- **Harbor originates:** the client need, the priority, the scope, the quote and the price, the typed acceptance checklist, and the acceptance verdict. `harbor-outbox.js` sends `project_proposal`, `uatt_result` and `accepted` / `rework_request` / `rejected`; the Product Owner (Mira) accepts or rejects (`interoffice-operations.md:62-70,120-126`).
- **Foundry implements:** the code, the release engineering and the QA / security release gate (Niva). `foundry-inbox.js` adopts or opens the project with `client: 'harbor'`, and `foundry-outbox.js` sends `delivery_ready` with the criterion verdicts, the deliverables and the hours (`interoffice-operations.md:129-148`).
- **The office holds no client funds and no keys at any point.** No seed phrase, no private key, no withdrawal credential, no pooled wallet, no customer deposit address, no payment routing — the registry is a six-field whitelist with no such field (`subscriber-registry.js:17-21,101-109`).

## 4. Payment confirmation — what the office can and cannot do today

- A payment is income only when it is **confirmed**: the registry writes a row only if an injected read-only verifier returns exactly true for `verifier(txid, address, amount)` (`subscriber-registry.js:87-113`).
- **The default verifier fails closed and makes no network request** (`subscriber-registry.js:41-46`). No read-only explorer lookup is recorded as shipped, so **the office cannot confirm an on-chain payment automatically today** — UNVERIFIED, checked 2026-11-23. Until the owner or an authorized caller supplies one, confirmation is established by the owner from the wallet's own record, and the entry is written only on a confirmed payment.
- Intention to pay is never income. A zero registry is reported as zero, every day (`business-report.js:263-265,324-329`).
- **Network:** Monero (XMR) mainnet, with the address checked on the sending screen. A wrong-chain or wrong-address send cannot be recovered by the office — it holds no key (`monero-acquisition-runbook.md:90`).

## 5. Boundaries

- **Live trading: OFF. Real capital: OFF. External publishing: OFF.** `business-config.js:48-55` — `liveTrading: false`, `realCapital: false`, `externalPublishing: false`.
- The office is **an AI research and simulated-trading organization, not a licensed broker, investment adviser or fund manager**, and does not present itself as one (`business-config.js:56-58`; `docs/business-mandate.md:18-19`).
- `ac_no_live`: *"No live trading credential and no real-money order exists anywhere in the office"* (`business-config.js:182-185`).
- **Nothing in these two offers is investment advice, a trade, a custody arrangement or a financial service.** The office builds reports and software for a client; the client keeps every key, every decision, and every legal and tax consequence.
- **External publishing is off:** this sheet and the template are internal documents. Nothing may be posted to a channel, a forum or a venue under the owner's name until the owner authorizes it separately — the third open owner decision (`revenue-engine-plan-2026-11-22.md:86-96`).
- **This line does not touch the subscription offer.** `public/offer.html` remains a PROVISIONAL draft for the Daily Intelligence subscription at a proposed 0.01 XMR per month; this is a separate product with a separate price, and no public page for it exists yet.

## 6. UNVERIFIED (checked 2026-11-23)

- **XMR/USD market price — not recorded in any file read.** No fiat equivalent of any price here is quoted: the engine-B range in `monero-funding-plan.md:33` is a fiat planning figure, and converting it would need a market price the office does not have on record. The XMR figures are set from scope and effort against the office's own proposed 0.01 XMR point, and the owner sets the final number.
- **Whether any buyer pays these prices.** Untested. A wrong market fit is a finding to report with evidence, not a reason to manufacture a customer (`agency-decisions.md:777-778`).
- **On-chain "flow" alerting.** D12 names price and flow alerts for the first product (`:761-762`), but no on-chain flow data source is evidenced in the code and on-chain work is explicitly out of scope (`new-projects-triage-plan-2026-11-22.md:139-154`). Not offered; UNVERIFIED.
- **Dust and Monero fee thresholds.** The runbook quotes no figure for them deliberately (`monero-acquisition-runbook.md:63-65`); Offer 1 flags what the client flags rather than asserting a threshold.
- **Venue availability, fees and withdrawal minima** for any client — not confirmed from this host (`monero-acquisition-runbook.md:35,48`).
- **Automatic on-chain payment confirmation** — see §4.

## 7. Owner decisions this sheet needs before any quote goes out

1. **The price — decided for Offer 1, open for Offer 2.** The owner approved 0.05 XMR for Offer 1 on 2026-11-23 (D13) and held the Offer 2 price until `task_dgtt4q` reports comparable prices. Offer 2 may be described but not priced.
2. **Publication authority.** Nothing may be posted to a crypto-native venue, a forum or a channel under the owner's name until the owner authorizes it; `externalPublishing` is `false`.
3. **Payment confirmation.** Decide whether a read-only explorer lookup is authorized, so a payment can be confirmed without a person reading a wallet screen (§4).
4. **A client-facing page.** If the one-off line is sold publicly it needs its own page and its own registry entries; `public/offer.html` is the subscription draft and must not be edited to carry a one-off price.
5. **Refunds.** The owner decides case by case; the office performs no automatic refund (`public/offer.html:78-82`).

## 8. Verification

A reviewer should confirm: (1) the address in both offers matches `business-config.js` `wallet.address` character for character and `canSign` is strictly `false`; (2) Offer 1 states 0.05 XMR as approved and Offer 2 states 0.30 XMR as held and not quotable, which is what D13 decides; (3) every claim about what the office can build names the file and line it comes from, and anything else is marked UNVERIFIED with the date checked; (4) the three boundary flags are still `false` and `ac_no_live` still holds; (5) nothing here asserts a client, a quote, a payment received or a publication; (6) `public/offer.html` is unchanged and still PROVISIONAL.
