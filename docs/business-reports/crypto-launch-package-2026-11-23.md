# Crypto launch package — Monero research subscription — 2026-11-23

**Task** `task_nt4heg` · **Project** `proj_mz1jq6` · **Author** Head of Portfolio Strategy (po)
**Read from:** `public/offer.html`, `business-config.js`, `docs/monero-funding-plan.md`, `docs/business-reports/monero-acquisition-runbook.md`, `docs/agency-decisions.md` (D12), `docs/business-reports/new-projects-triage-plan-2026-11-22.md`, `docs/business-reports/revenue-engine-plan-2026-11-22.md`, `server.js`. Read-only: nothing published, no payment taken, no wallet contacted.

## Status: price approved by the owner (D13) — the posting is still the owner's

**The PO proposes; the owner decides.** The owner decided on 2026-11-23 (board decision `dec_potdo`, option a — recorded as `docs/agency-decisions.md` D13): **0.01 XMR per month is approved and may be quoted.** The rest of this file is unchanged by that decision.

- The price below is **APPROVED** (D13). It may be quoted as `0.01 XMR per month`.
- The three messages are **drafts**. `externalPublishing` is `false` (`business-config.js` → `MANDATE.boundaries`), so the office may not post them or publish under the owner's name. The owner posts from their own accounts.
- The office holds **no key, no custody, no client funds**. It cannot accept a payment, issue a payment request, or connect a wallet.

## Price: 0.01 XMR per month — APPROVED by the owner (D13, 2026-11-23)

| Source | What it says |
| --- | --- |
| `public/offer.html` §Plan price | "PROVISIONAL: 0.01 XMR per month" and "This is a proposal, not an approved price." |
| `revenue-engine-plan-2026-11-22.md` §2 | "Proposed price point (not approved): 0.01 XMR per month" |
| `monero-funding-plan.md` §7 | leaves "the price point" an open owner decision; names no number |
| `agency-decisions.md` D12 | "The offer is priced in XMR, and every price point is a multiple of XMR, not of fiat"; names no number |

The two numbered sources agree: **0.01 XMR per month**. No file states a different number, so there is nothing to reconcile. The PO proposes it because it is the number already carried by the offer page and the revenue plan, it is a single multiple of XMR as D12 requires, and it is small enough that a buyer who finds the product poor is not exposed. It is **not benchmarked** — see §Unverified / open.

**Status of this number: APPROVED (owner decision `dec_potdo`, option a — D13, 2026-11-23).** The office may quote 0.01 XMR per month. It is still not benchmarked — see §Unverified / open — and any change to it is the owner's.

## What the buyer receives

A subscriber gets a **Monero-specific research brief, once per business day (Monday to Friday, on the office's Asia/Jakarta cycle)** — the XMR slice of the office's daily output: the market read, data-integrity notes, a strategy thesis where one is produced that day, and exchange/venue notes — together with **price and flow alerts**: an owner notification when the daily XMR/USD close crosses the recorded threshold (`business-config.js` → `markets.xmr.ownerAlertPriceUsd`, currently 500 USD), and flow and venue notes where the office holds the data. **Channel: one message per business day to the buyer's Telegram chat, by the office's existing message path, after the owner's 07:00 Asia/Jakarta digest is written.** The content is produced by the office; the voice, the liability and the customer relationship are the owner's.

Two honest caveats: the per-subscriber delivery loop and delivery log are **not built** (`revenue-engine-plan-2026-11-22.md` §1, criteria 5–6 unmet), and no sample daily brief file exists yet (`proj_mz1jq6` ac_2 unmet). The message path itself is real — the office already sends one message to one Telegram chat — but broadcast to subscribers is not wired.

## Monero payment instructions

**Receive address** (Monero mainnet), quoted verbatim from `business-config.js` → `wallet.address` (line 356):

```
89Cgi4CvHx7Xd5AHizYnUea8mpk3KVbBjC9x5Jn51uNDAd1aBGaJbRhXX1QQBb8z47M4a6nri2zd85CRzVzm7ZVYCB6aPeQ
```

Recorded properties (`business-config.js` → `WALLET`): `network: monero`, `kind: receive`, `custody: owner`, `canSign: false`, `purpose: treasury`.

**What the buyer does**

1. Open their own Monero wallet and choose "send".
2. Copy the address above — or read it from the served offer page, which renders the same string from the office's config at request time (`server.js` → `offerPageHtml`). If the page still shows the `{{WALLET_ADDRESS}}` token, the file was opened without the server: **do not send anything.**
3. Verify it in their own wallet: compare character for character, check the first and last characters, and confirm the network is **Monero (XMR) mainnet**, not a wrapped or bridged token on another chain.
4. Send the amount the owner confirms (proposed: 0.01 XMR for the first month). Paying from an exchange, the venue's withdrawal minimum and fee apply — read them first; a dust-sized test send can fail or be eaten by the fee.
5. Keep the transaction id and send it to the owner. A subscriber is recorded **only after the payment is confirmed on-chain**.

**Stated plainly**

- The address is **receive-only**. The office holds **no key, no seed phrase and no withdrawal credential** for it, at any point, and cannot move funds into or out of it.
- The office **never holds client money**. It does not pool payments, mix incoming funds, or act as a pass-through for third-party funds.
- The buyer **must verify the address from their own wallet**. A misdirected send cannot be reversed, frozen or recovered by the office — it holds no key.
- The office **never sends a payment request and never connects a wallet**. There is no checkout, no wallet connection and no payment request on the offer page, and the page sends nothing.

**Plan terms** (`public/offer.html` §Refund and cancellation): monthly plan, cancel at any time, refunds if any decided by the owner case by case.

## Ready-to-post messages (X, Nostr, Telegram)

**Two slots the owner fills before posting.** `{URL}` — the office's offer page on the tunnel origin plus `/offer.html`; the local server serves it at `http://127.0.0.1:9013/offer.html`, and the public tunnel origin is `https://stocks.duddev.my.id/offer.html` — both verified 2026-11-23 (HTTP 200, same PROVISIONAL 0.01 XMR page). The price reads `0.01 XMR/month` — approved by the owner on 2026-11-23 (D13), so the "(proposed, owner approval pending)" parenthetical has been dropped from all three drafts. If the owner later changes the price, change it in all three before posting, because the posts then say what is true.

### 1. X post — 280-character limit

```
Daily Monero brief + price and flow alerts from an AI research desk. Price: 0.01 XMR/month. Pay by XMR to the published receive address — no checkout, no wallet connection. Details: {URL}
```

- **Length:** 187 characters as written, including the 5-character `{URL}` placeholder — the real URL may be up to **98 characters** and still fit; the verified URL is 38.
- **Points to:** the offer page (`{URL}` → `/offer.html`), which carries the price, the terms and the receive address; it buys the daily Monero brief plus price and flow alerts. If the post is rejected for the link, post the text without `{URL}` and put it in the first reply.

### 2. Nostr note — no fixed platform limit (relays may set their own)

```
Monero research subscription: a daily XMR brief with price and flow alerts from an AI research desk. 0.01 XMR/month. Pay by XMR to the published receive address — manual payment, no checkout, no wallet connection. Read the offer and subscribe: {URL}
```

- **Length:** 249 characters as written — short by any standard.
- **Points to:** the offer page (`{URL}`), which states the price in XMR, the terms and the Monero receive address; it buys the daily Monero brief plus price and flow alerts. The receive address is public information and may be quoted; it is a destination, not a credential.

### 3. Telegram channel post — 4,096-character limit

```
Monero research subscription — a daily XMR brief with price and flow alerts.

What you get: a Monero-specific research brief every business day (Mon–Fri, on the office's Asia/Jakarta cycle) — the market read, data-integrity notes, a strategy thesis where one is produced, and exchange/venue notes. Plus XMR price alerts when the daily XMR/USD close crosses the office's recorded threshold, and flow notes where the office has the data.

Price: 0.01 XMR/month.

How to pay: send XMR to the Monero mainnet receive address below. Payment is manual — there is no checkout, no wallet connection and no payment request. The office holds no key and no client funds and cannot move money. Verify the address in your own wallet before sending; a misdirected send cannot be undone by anyone here.

89Cgi4CvHx7Xd5AHizYnUea8mpk3KVbBjC9x5Jn51uNDAd1aBGaJbRhXX1QQBb8z47M4a6nri2zd85CRzVzm7ZVYCB6aPeQ

Offer, terms and the address: {URL}

Subscribe by paying, then messaging the account that posted this. A subscriber is recorded only after the payment is confirmed on-chain.
```

- **Length:** approximately 1,200 characters — well inside the 4,096-character limit.
- **Points to:** the offer page (`{URL}`) and names the brief it buys. The receive address is carried inline so a reader need not leave the post; it is identical to the one the office renders on the offer page, so the buyer can check the two against each other.

## The one thing only the owner can do

**Post these from your own accounts and take the payment into your own wallet — the office has no publishing right, no key and no way to reach your audience, so nothing in this package happens until you do it.**

## Boundaries

- **Live trading: off.** `liveTrading: false` — no live broker, no live order, no real-money credential anywhere in the office. An XMR alert is a message, not an order.
- **Real capital: off.** `realCapital: false` — real capital, live brokers and real-money credentials stay out of reach until the owner separately authorizes them.
- **External publishing: off.** `externalPublishing: false` — the office may not post, publish under the owner's name, or deliver to external subscribers on its own initiative.
- **Not a broker, adviser or fund.** The office is an AI research and simulated-trading organization. It is **not a licensed broker, investment adviser or fund manager** and does not present itself as one (`business-config.js` → `MANDATE.boundaries.note`).
- **Simulated capital is not client money.** The trading book is simulated rupiah; simulated P&L cannot be withdrawn, converted or declared as revenue. Only money actually arriving in the owner's wallet is revenue.
- **No custody.** No key, no seed phrase, no withdrawal credential, no pooling, no routing of third-party funds, no pass-through.
- **No promise beyond the brief and alerts.** No profit claim, no track record, no subscriber count is asserted anywhere in this package.

## Unverified / open

Checked **2026-11-23**. Every item below is either not recorded in the office's files, not yet built, or resolved on 2026-11-23 (item 1); none of the open items is asserted as fact anywhere above.

1. **Public URL of the offer page — RESOLVED 2026-11-23.** The stockbroker office binds `127.0.0.1:9013` (`PORT=9013` in `virtual-office-stocks.service`) and serves `/offer.html` from `public/offer.html`; the public origin `https://stocks.duddev.my.id/offer.html` returns 200 and shows the same PROVISIONAL 0.01 XMR page. `http://127.0.0.1:9012/offer.html` is a different office (the main business-ops site) and returns 404. `{URL}` = `https://stocks.duddev.my.id/offer.html`.
2. **Channel reachability, audience size, posting rights — UNVERIFIED.** No X, Nostr or Telegram account for this line was checked; no follower, impression or subscriber figure is asserted. The dedicated crypto-native segment research (channels, live reachability, competitor prices) is a separate, not-yet-done task.
3. **Competitor pricing — UNVERIFIED.** 0.01 XMR/month has not been compared with comparable market-intelligence or crypto-research subscriptions.
4. **Fiat value of 0.01 XMR — UNVERIFIED.** No XMR/USD price figure or price history is recorded in the files read here, so this package states no fiat equivalent.
5. **Sample daily brief and its generator — NOT YET BUILT.** `proj_mz1jq6` ac_2 unmet; no sample Monero brief file exists. The office's daily digest does exist and reaches the owner's channel.
6. **Per-subscriber delivery loop and delivery log — NOT YET BUILT.** `proj_mz1jq6` ac_8 and `revenue-engine-plan-2026-11-22.md` §1 criteria 5–6 unmet. The Telegram message path is real; broadcast is not wired.
7. **XMR price alert in the digest — CONFIGURED, NOT YET PROVEN.** Threshold (`ownerAlertPriceUsd: 500`) and notify path (`POST /api/client/notify`) exist; `proj_mz1jq6` ac_3 unmet.
8. **Payment confirmation and the subscriber registry — NOT YET BUILT.** `proj_mz1jq6` ac_8 unmet; until it exists the owner confirms each payment by hand.
9. **Offer page rendering — VERIFIED BY READING ONLY.** `server.js` injects `wallet.address` into the `{{WALLET_ADDRESS}}` token at request time; the page was not requested at runtime in this tick (no shell, no network).
10. **Buyer-side venue facts — as recorded 2026-11-22.** Kraken was the only venue that returned a keyless XMR market and a ticker; Binance, Bitstamp, Gate.io and MEXC returned no XMR pair; Bisq/P2P and atomic-swap routes are **UNVERIFIED** (the `bisq.markets` endpoint did not answer). Withdrawal fees and minima are not confirmed — the buyer reads them in their own venue's screens. Source: `monero-acquisition-runbook.md`.
11. **Platform policy on offering a paid crypto-research product — UNVERIFIED.** No channel's terms were checked.

## Verification

1. The address in §Monero payment instructions matches `business-config.js` → `wallet.address` character for character, and `kind`, `custody`, `canSign`, `purpose` match the `WALLET` record.
2. The price matches the PROVISIONAL line in `public/offer.html` and `revenue-engine-plan-2026-11-22.md` §2. The owner approved 0.01 XMR per month on 2026-11-23 (D13), so it is stated as approved in this file and in the three post drafts; `public/offer.html` still says PROVISIONAL and is rebuilt under `task_qkbzck`.
3. No message promises an unapproved price as final; no message says the office can accept a payment automatically, hold funds, or connect a wallet.
4. `liveTrading`, `realCapital` and `externalPublishing` are still all `false`; every claim in §Unverified / open is still accurate, and nothing outside it is asserted as verified. This file is the only artifact of `task_nt4heg`; no code or config was changed.
