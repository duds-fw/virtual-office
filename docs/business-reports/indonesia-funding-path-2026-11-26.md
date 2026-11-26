# The Indonesia-to-broker funding path — 2026-11-27

Task: task_jfy6h2 (Investment Research Lead, `be`). Owner decision D14 (2026-11-26) — the owner
authorises Harbor to trade real capital through a broker, with a trade-only credential and
withdrawals disabled. The owner's capital is Indonesian rupiah held in an Indonesian bank; this
document is the path that capital takes to a funded brokerage account.

**This is an advisory document for the owner's own money in the owner's own bank. It is not an
instruction to this office to enable anything, and it moves nothing.**

## 0. Scope, method and the standing of what is written here

**Method, stated up front, because it limits what this document can claim.** The office's web
search tool failed in this tick (the provider returned HTTP 402 — a quota/payment error, not a
network fault). Primary pages were therefore fetched directly over HTTP with a plain client, and
only those pages that loaded could be read. Every fact below is marked **VERIFIED** (read today
from the named page) or **UNVERIFIED** (not confirmed against a primary source today). Where a
broker does not publish a figure, this document says "not published" rather than inventing one.

**The hard constraints, repeated in full:**

- No credential, API key, secret, account number or seed phrase appears in this document, and none
  is handled by it. The office holds no withdrawal credential, signs nothing, and routes no
  payment.
- This document does **not** describe how to switch this office's `liveTrading` or `realCapital`
  boundaries on. They remain off (`business-config.js:48-56`: `liveTrading` false, `realCapital`
  false, `externalPublishing` false). The path below is the **owner's** path, in the **owner's**
  bank, to the **owner's** broker account.
- The office's enforced risk limits are **unchanged** by this document: one instrument 20% of NAV,
  whole book 100% of NAV, leverage line 2x, drawdown 25%, daily loss 5%, 6 open positions, 20
  trades a day, one order 20% of NAV. A live account would run under the separate
  owner-authorised sheet `docs/business-reports/live-risk-limits-2026-11-26.md`, which proposes
  only **tighter** values. Nothing here relaxes an enforced limit.
- No broker is recommended that needs leverage above 2x, or that offers products the office cannot
  control (crypto derivatives, options with a short expiry, anything requiring a margin profile the
  office's own model does not have).

---

## 1. The broker shortlist

### 1.1 Alpaca — the office's adapter target, checked first

**VERIFIED today, from Alpaca's own support pages (alpaca.markets/support, articles dated 2026).**

| Question | Answer | Source |
|---|---|---|
| Does Alpaca serve non-US residents? | Yes. "allowing **all non-US users** to fund their accounts with as little as $1"; Alpaca partners with "international KYC providers that verify identity"; onboarding is "upload the required documents and take a selfie". | "Is Alpaca available outside the US?" |
| Is there a minimum deposit? | The former $30,000 minimum has been **lifted**; the floor is $1. | "Is Alpaca available outside the US?" |
| Does Alpaca accept international wires? | Yes, **in USD**: "International users can still send wire transfers however they need to be in USD". | "How can an international user (Non-US Tax Resident) fund their account?" |
| How else can an international user fund? | Through **Rapyd**, reachable from the Banking tab of the live brokerage account. Rapyd can hold several foreign currencies, but **only USD can be deposited into an Alpaca brokerage account**. | same article |
| Which identity documents? | "KYC documents vary by country, but generally you require a **Tax-ID**, and document containing your photo and your address." | "Is Alpaca available outside the US?" |
| Which countries are supported? | **Alpaca publishes no list.** Its country article (February 2026) says only: "Please contact support at [address withheld] for more information regarding whether your country is supported." | "Countries Alpaca is available" |

**The plain answer the task asks for: Alpaca accepts non-US residents and international wires in
USD, and it does so with no minimum deposit — but it publishes no list of supported countries, so
whether an **Indonesian** resident may open an account is UNVERIFIED and cannot be read off any
Alpaca page. It must be confirmed with Alpaca support in writing before a single rupiah leaves the
owner's bank.** That confirmation is step 1 of the runbook.

Also UNVERIFIED (the fee articles return 404 from this host): Alpaca's incoming wire fee, its
outgoing wire fee, the SWIFT correspondent charges it bears, and whether Rapyd can receive an IDR
rail and convert to USD (the article says foreign currencies can be *held* in Rapyd but only USD can
be *deposited*; whether an IDR→USD conversion inside Rapyd is available to an Indonesian resident is
not stated).

### 1.2 Alternatives to check

| Broker | Indonesia support | Funding | API | Verdict |
|---|---|---|---|---|
| **Interactive Brokers** | **UNVERIFIED.** Verified today: IBKR's own homepage lists its affiliates as Canada, UK, Ireland, Australia, Hong Kong, **India**, Japan, Singapore — **no Indonesian entity**; and states "Deposit and trade in up to 29 currencies with flexible funding options". Whether Indonesia is among the supported jurisdictions for a non-IBKR-country resident, and whether **IDR is one of the 29 funding currencies** (which would let the owner fund in rupiah without a bank FX leg at all), is UNVERIFIED — the country-support and currency pages did not load from this host. | International wire; funding in the account's base currency | Full REST/TWS/IB Gateway/Client Portal API; the strongest API of the shortlist | **Candidate — the one worth checking first after Alpaca**, because if IDR is fundable it removes the most expensive step in this document |
| **Saxo Bank** | UNVERIFIED (no page read today) | International wire, multi-currency | Full API | Candidate |
| **XM** | UNVERIFIED | Local payment rails exist in many countries; Indonesia UNVERIFIED | MT4/MT5 + REST | Candidate, but see the disqualification below |
| **OANDA** | UNVERIFIED | International wire | v20 REST API | Candidate |
| Charles Schwab / Fidelity | US-residency only (their own pages offer no international onboarding) | — | — | **Disqualified on residency** |

**Disqualification test applied to every candidate above:** the broker must (a) accept an
Indonesian resident, (b) accept an international SWIFT wire in USD, (c) offer a REST API the office
could drive, and (d) not require leverage above 2x or offer product lines the office's risk model
cannot size. Anything that fails (a) or (b) is out, regardless of its fee schedule.

**A caution about API-first brokers in general:** a broker with a full API is also a broker with
margin, options and short-selling available. The office's enforced book runs at ≤2x and ≤20% per
instrument; the trade-only credential D14 requires must have margin and options switched off at the
broker, not merely unused by the office.

---

## 2. The FX leg — how rupiah becomes dollars at an Indonesian bank

**All figures in this section are UNVERIFIED** (no Indonesian bank page was read today; the search
tool was unavailable). They are the office's working assumptions for a USD 2,000 transfer and are
written so the owner can correct them with the bank's own quote.

**The rate the office itself uses** (VERIFIED — the office's own cache,
`/home/stocks/state/market/fx-usdidr.json`, dated 2026-11-26): **1 USD = 18,341 IDR**. This is the
rate `market-data.js` values every position at, so it is the rate the owner should compare a bank's
quote against. The risk-limit sheet for this work used a stated assumption of 16,000 IDR/USD; at
the office's own rate every rupiah figure in this document is 14.6% larger.

**Worked example, USD 2,000 (36,682,000 IDR at 18,341):**

| Step | Assumption (UNVERIFIED) | Cost in IDR | Cost in USD |
|---|---|---|---|
| Bank FX spread on IDR→USD | ~1.0% of the converted amount | ~366,820 | ~20.00 |
| Outgoing international wire fee | ~Rp 400,000 flat, or a percentage with a minimum — varies by bank and by tier | ~400,000 | ~21.81 |
| SWIFT correspondent charge | often "shared" (SHA): owner and broker each pay | say ~150,000–300,000 | ~8–16 |
| Receiving broker's incoming wire fee | typically a flat USD 15–50, sometimes refunded after first funding | 275,000–918,000 | 15–50 |
| **Total, mid-case** | | **~1,190,000 IDR** | **~65** |
| **Total as a share of USD 2,000** | | | **~3.2%** |

**The honest shape of this number:** at a USD 2,000 account size the fixed fees (the Rp 400,000
wire fee, the correspondent charge, the broker's USD 25) are not small percentages of anything —
they are a larger share of the account than the 1% FX spread is. At USD 500 the same fixed fees
are roughly twice as large a share; at USD 10,000 they are a quarter of what they are at USD 500.
**The fixed cost of the leg falls with size, which is an argument for funding the smallest band
that lets the office trade, and against funding a large balance and leaving it idle.**

Two mechanical points the owner should ask about, because they change the cost rather than the
formality:

1. **Convert at the bank, or convert inside the broker's payment partner.** Converting at the
   teller means the bank's retail spread; converting inside a payment partner (Alpaca's Rapyd, per
   the article read today) may carry a different spread and may not accept IDR at all — the article
   says only USD can be deposited. UNVERIFIED which is cheaper for an Indonesian resident.
2. **Who bears the correspondent charge.** SHA ("shared") is the default; OUR ("our") shifts it to
   the sending bank, BEN to the receiving bank. A USD 15–30 correspondent charge is decided by
   three letters, and the owner should specify it.

**Time:** the wire itself is 1–3 business days; the broker's funding credit is usually same day
once the wire lands, but some brokers hold international wires for a day or two for review. **UNVERIFIED**
per broker. So the practical figure is **2–5 business days from the owner's instruction to the
broker's funding**.

---

## 3. The reporting position — what the bank and Bank Indonesia require

**Every statement in this section is UNVERIFIED against the primary text today.** Bank Indonesia's
own site (bi.go.id) was fetched and returns a JavaScript shell with no readable regulation text;
the specific regulation pages could not be rendered from this host. The office's position is written
below from what the framework is known to require, and each line is flagged so the owner knows
exactly what to confirm with the bank rather than assume.

**What is believed to be required (UNVERIFIED):**

- Under **PBI No. 17/3/PBI/2015** on the reporting of foreign-currency transfers, an Indonesian bank
  must obtain from the customer, for any transfer above the reporting threshold, the customer's
  **NPWP** (tax identification number) and the **underlying documents** for the transfer, and must
  report the transfer to Bank Indonesia and to the **Directorate General of Taxes**. The threshold
  customarily cited for this is **USD 10,000 equivalent** — UNVERIFIED, and it is the single
  number the owner must confirm, because it decides how much paperwork a USD 2,000 transfer
  attracts. *(Believed to be the "large-value" threshold that triggers NPWP and underlying-document
  collection; the owner should ask the bank to confirm the current figure and the current
  regulation number, since this area is amended periodically.)*
- A correspondent bank abroad will normally ask for a **SWIFT MT103** or a copy of the wire
  advice — which records the purpose the owner gave — so the purpose stated to the Indonesian bank
  should match the purpose stated to the broker.
- The owner's own **tax** position: rupiah sent abroad is a disposal of foreign currency in the
  owner's tax year and must be declared in the annual return, with the reporting threshold for
  outbound transfers a matter for the owner's own tax adviser. The office has no view on this and
  does not give tax advice.

**What to ask the bank — the six questions, in the order that saves the most time:**

1. "Can I send a US-dollar SWIFT wire to a US broker from a rupiah account, and do you convert at
   the teller or can the wire go out in USD?" (This decides whether the FX leg is the bank's
   spread or the payment partner's.)
2. "What is your FX rate and spread for IDR→USD today, and what is the inverse rate I should use to
   check it?" (Compare against the office's own 18,341.)
3. "What is the outgoing wire fee, and do you charge a percentage with a minimum? Is the
   correspondent charge shared, and can you quote SHA or OUR?" (Three letters decide ~USD 15–30.)
4. "Above what amount do you need my NPWP, and what else — the underlying document, source-of-funds
   evidence, the purpose of the transfer — will you need, and in what form?" (This is where
   Bank Indonesia's rule lands on the owner in practice.)
5. "What do you report to Bank Indonesia and to the tax authority, and at what threshold?"
6. "If the receiving bank rejects the wire, what happens to the money, how long does it take to come
   back, and what do you need from me to release it?" (This is the failure case the runbook ends on.)

---

## 4. The runbook — from the owner's bank balance to a funded brokerage account

**The split of labour, stated once:** the **owner** does everything that touches money, identity or
a bank relationship. The **office** documents, checks and reports — it holds no credential, sends
no money, and confirms nothing with a broker on the owner's behalf.

| # | Step | The owner does | The office does |
|---|---|---|---|
| 0 | Decide the band | Choose the capital amount (USD 500 / 2,000 / 10,000) and the target broker | Record the choice and the resulting IDR figure at the office's own rate in the risk-limit sheet |
| 1 | **Confirm Indonesia is supported** | Write to Alpaca support (and the alternatives) asking whether an Indonesian resident may open an account, what the funding currency must be, and what the incoming wire fee is. **Save the answer.** | Record the written answer in the deliverable; refuse to proceed to step 2 without it |
| 2 | Open the account | Apply with NPWP, photo ID, proof of address, tax ID; complete the selfie/identity check; request a **trade-only** key with margin, options and withdrawals disabled | Check the credential's scope in the broker's UI when the owner reports it; the office never reads the key file |
| 3 | Get the wire instructions | Request the broker's USD wire instructions (SWIFT/BIC, beneficiary name, reference) and the account's expected currency | Draft the runbook fields the owner must copy exactly, and hold the copy-check list for step 6 |
| 4 | Ask the bank | Ask the six questions in §3; get the FX quote and the fee schedule in writing | Record the quoted spread and fees against the estimate in §2, and flag the difference |
| 5 | Send the wire | Instruct the bank: amount in USD, purpose wording agreed with the broker, SHA/OUR as instructed, and pay the fee structure you chose | Nothing — the office cannot move money and does not |
| 6 | **Copy-check before sending** | Match, character by character: beneficiary name, account number, SWIFT/BIC, bank address, reference. A name mismatch is the most common rejection and it is the one the office can check | Review the owner's transcription against the broker's instructions and flag any mismatch — the office's only role in this step, and the one worth doing |
| 7 | Wait and confirm | Confirm the wire landed; ask the broker for the funding date | Record the funded balance and its IDR value in the book report |
| 8 | Hand over the credential | Place the trade-only key where the owner wants it, with withdrawals disabled | Confirm from the broker's own UI that withdrawals are disabled and margin is off; record the confirmation |
| 9 | Run the drill | — | Exercise the kill switch **before** the first live order, per `docs/business-reports/live-risk-limits-2026-11-26.md` §5: arm it, show the refusal, release it, and record it |
| 10 | First order | Approve the first order | Only after the risk engine approves it, and only with a promoted strategy behind it, exactly as the simulated book works |

### Failure cases, and what to do about each

| Failure | What it looks like | What to do |
|---|---|---|
| **Alpaca declines the Indonesian account** | The application is refused or sits unanswered | Stop at step 1. Do not wire anything. Move to the next candidate (IBKR first — and ask specifically whether IDR is a funding currency, which would avoid the FX leg entirely) |
| **Wire rejected by the receiving bank** | The broker emails that the wire was returned; the money is back at the sender's bank | Ask the sender bank for the return reason **and** the MT103 copy; the usual causes are a wrong BIC, a wrong beneficiary name, or a missing purpose. Fix the specific field and re-send. Expect a further 1–3 business days |
| **Name mismatch** | The account's holder name differs from the wire's beneficiary name by even one character, a middle name, or a punctuation mark | Fix at the *broker* side if the broker can amend the account record — far easier than recalling a wire. The office's step-6 copy-check exists to catch this before the money moves |
| **Account closed or unfunded** | The wire arrives and the account has no buying power because the broker is waiting for a KYC document, or because the wire went to the wrong account | Ask the broker what specifically is outstanding. Funds already transferred are not lost; the blocker is documentary |
| **Funds stuck in transit** | The sender's bank debits, the broker has not credited, more than 3 business days pass | Ask the sender bank for the SWIFT status trace; ask the broker for their incoming-wire log. Escalate to the sender bank's international desk with the MT103 in hand. This is the one case that can cost real time and money, and it is the case where the owner should not re-send before the trace comes back — a second wire to a "failed" account is how money gets lost twice |
| **KYC or sanctions failure** | The broker asks for a source-of-funds document, or the key is rejected | Supply what is asked. This is a document problem, not a technical one, and it is more likely for a large first transfer than a small one |
| **Wrong currency sent** | The wire went out in a currency the account cannot hold | The broker returns it; the sender bank's FX spread is likely not refunded. Ask the sender bank what it charges for a refund |

---

## 5. What we could not verify

Every item below is **UNVERIFIED** and is flagged so the owner does not act on it as fact:

1. **Whether Alpaca supports Indonesia.** Alpaca publishes no country list; its article says to ask
   support. This is the single blocking unknown for the Alpaca route.
2. **Alpaca's wire fees** (incoming, outgoing, correspondent) — the fee articles return 404 from this
   host; no figure is published in the articles that did load.
3. **Whether Rapyd can receive IDR and convert to USD** for an Indonesian resident.
4. **Bank Indonesia's reporting threshold and the current regulation.** bi.go.id renders as a
   JavaScript shell; PBI No. 17/3/PBI/2015's text could not be read. The USD 10,000 figure and the
   NPWP/underlying-document requirement are the office's understanding, not a verified citation.
5. **Any Indonesian bank's FX spread, wire fee, correspondent policy or processing time** — no bank
   page was read; §2 is an assumption set, and it is wrong by at least the difference between one
   bank and another.
6. **Interactive Brokers' supported jurisdictions, its funding-currency list (whether IDR is one of
   the 29), its wire fees and its API rate limits** — the country-support, currency and funding
   pages did not load from this host. The affiliate list (no Indonesian entity) was read from
   IBKR's homepage footer today and is the only verified IBKR fact here.
7. **Saxo, XM and OANDA**: Indonesia support, funding routes, fees and API limits — nothing was
   read; every row in §1.2 is a candidate to check, not a recommendation.
8. **Whether the broker accepts a fractional order.** The simulated book trades fractional units
   (`portfolio.js:442-451` sends `qty` unrounded). A broker that only accepts whole shares changes
   the tradeable universe at the USD 500 band, where a USD 100 ticket on a USD 400 stock is not
   buyable. The office cannot know this without a paper trial.
9. **The office's web search tool failed in this tick (HTTP 402).** Everything above was fetched
   page by page; a broader search may surface pages this document could not reach.

## Closing

The path exists and its shape is known: the owner's rupiah becomes a USD wire, the USD wire funds a
trade-only brokerage account, and the office then operates that account under the same rules it
operates the simulated book under — a risk engine that approves every order, a kill switch proved
before the first live order, and no position sized by anything other than NAV.

Three things are true at the end of this document that were not true at the start: Alpaca accepts
non-US residents and international wires in USD with no minimum deposit and no published country
list; the fixed cost of the leg falls as the capital rises, so band choice is a real decision; and
the entire Indonesian reporting question — including the number that decides how much paperwork a
transfer attracts — is unverified, which is why the first question the owner asks the bank is the
one about the threshold, and the first action the owner takes is the written confirmation from the
broker that Indonesia is supported at all.
