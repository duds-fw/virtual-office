# Monero tooling proposal template — one-off, priced in XMR

Use this template for every one-off Monero tooling quote. Fill the placeholders per client. The two standard statements (§5's no-funds paragraph and §6) are the office's boundary, not sales copy — do not edit or soften them.

## 1. Header

- **Client:** `<client name>`
- **Client problem (one line):** `<what the client cannot see, do or prove today>`
- **Offer name:** `<name>`
- **Quote date:** `<YYYY-MM-DD>` — **valid until:** `<YYYY-MM-DD>`
- **Quote reference:** `<board task id / project id>` · **Prepared by:** `<Harbor role>`
- **Price:** **`<N>` XMR** — **PROPOSED, not approved**, until the owner records it.
  *Reasoning (scope and effort):* `<one or two lines: what it is, roughly how many hours of office capacity, and what it is measured against>`

## 2. What the client gets

*Format:* `<markdown report + plain-text summary / self-hosted app the client runs on their own machine / …>`

- `<item 1>`
- `<item 2>`
- `<item 3>`

**Not included:** `<anything explicitly excluded — custody, keys, trading, on-chain work, flow data, external publishing>`

## 3. Delivery, and what the client provides

| Field | Value |
| --- | --- |
| Price | `<N>` XMR (proposal awaiting owner approval) |
| Delivery time | `<N>` business days from confirmed payment and the client's materials |
| Client provides | `<materials — public addresses, read-only export, thresholds, target machine>` |
| Client never provides | a seed phrase, a private key, a withdrawal credential or an account login. If one is offered, the work does not start. |

## 4. Acceptance terms

- **Checklist:** one falsifiable sentence per criterion, each with a named evidence file — a typed binary checklist (D7.3).
- **Who decides:** the verifying role marks each criterion `met` / `unmet` against that evidence; the Product Owner accepts or requests changes (D7.2). The office does not accept its own work (P7); only the client or the PO may accept (P8).
- **"Accepted" means:** `<concrete statement — every criterion met against named evidence, PO accepted, client confirmed X>`
- **If a criterion is unmet:** `<rework or partial-acceptance rule, and who asks>`

## 5. Payment terms

- **Destination:** the owner's recorded Monero receive address, **Monero mainnet**. Copy it from `business-config.js` → `wallet.address` at send time — do not retype it from memory and do not carry a pasted copy in this template (a stale address loses the client's money irrecoverably):

```
<Monero mainnet receive address — copied from business-config.js → wallet.address at send time>
```

- **Order:** `<payment confirmed before the work starts / 50% confirmed before the work starts and the balance confirmed on acceptance>`
- **Confirmation:** the office records income only on a **confirmed** payment. Intention to pay is never income; a claim is never a payment.
- **The office holds no client funds, no keys and no custody at any point:** no seed phrase, no private key, no withdrawal credential, no pooled wallet, no customer deposit address, no payment routing. The office cannot move, freeze, forward or refund money. Every payment is the client's own transfer into the owner's wallet.
- **Refunds:** `<owner-decided rule — decided case by case by the owner; the office performs no automatic refund or transfer>`

## 6. Standard statement — boundaries (do not edit)

Live trading is off, real capital is off, external publishing is off. The office is an AI research and simulated-trading organization; it is not a licensed broker, investment adviser or fund manager and does not present itself as one. This proposal covers reports and software only. It is not investment advice, a trade, a custody arrangement or a financial service; the client keeps every key and every decision. Nothing in this proposal publishes anything externally or moves any money on the client's behalf.

## 7. Before you send this — checklist

- [ ] The price is in XMR and is marked as a proposal awaiting owner approval.
- [ ] The address matches `business-config.js` → `wallet.address` character for character, and the network is Monero mainnet.
- [ ] Every claim about what the office can build names the file and line it comes from; anything else is marked UNVERIFIED with the date checked.
- [ ] The deliverable is itemised, the exclusions are written down, and the acceptance checklist is typed binary — one falsifiable sentence per criterion with a named evidence file.
- [ ] "Accepted" is stated concretely, and the rework rule is written.
- [ ] The payment order and the confirmation rule (confirmed on-chain, not intent) are both stated.
- [ ] No seed phrase, private key, withdrawal credential or account login is requested anywhere in the text.
- [ ] Nothing is published externally and no account is opened, without separate owner authorization.
- [ ] The two standard statements — §5's no-funds paragraph and §6 — are unchanged.
- [ ] A copy is filed as the quote record with the quote reference and the date.
