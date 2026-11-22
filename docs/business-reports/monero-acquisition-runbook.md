# XMR Acquisition Venue Verification and Funding Runbook — 2026-11-22

**Office**: Virtual Stockbroker Company · **Role**: business_enablement (research delegate) · **Scope**: one new doc, file tools only, no shell and no network calls. No account, order, withdrawal, fee or custody claim is made here.

Result (one line): Of the venues checked from this host on 2026-11-22, only Kraken returned a keyless XMR market and a ticker; Binance, Bitstamp, Gate.io and MEXC returned no XMR pair; Bisq/P2P and atomic-swap routes could not be confirmed because `bisq.markets` did not answer. Nothing was bought, sold, sent or received.

---

## Method and sources

- Read-only inputs: `business-config.js` (wallet record, boundaries, cost constants), `docs/data-providers.md` (the office's convention for naming data sources and stating gaps) and `docs/business-reports/token-watch-2026-11-22.md` (report house style).
- The venue facts below are the recorded results of keyless public-API checks run from this host on 2026-11-22. They were not re-run in this tick: no shell and no network calls were used.
- Following `docs/data-providers.md`: name what serves what, state a gap plainly, and never substitute a proxy. No P2P or swap route is treated as a stand-in for a confirmed exchange market.

---

## 1. Purpose and the receiving destination

This runbook is for the owner. It records which venues could be *shown* to list XMR from this host, and it separates what the office may automate from what only the owner can do. It is a verification and funding guide, not an instruction to trade.

The destination for any owner-authorized XMR acquisition is the owner's own Monero **receive** address, quoted verbatim from `business-config.js:345`:

```
89Cgi4CvHx7Xd5AHizYnUea8mpk3KVbBjC9x5Jn51uNDAd1aBGaJbRhXX1QQBb8z47M4a6nri2zd85CRzVzm7ZVYCB6aPeQ
```

Recorded properties (`business-config.js:343–354`): `network: monero`, `kind: receive`, `custody: owner`, `canSign: false`, `purpose: treasury`.

Said plainly: **the office holds no key, no seed phrase and no withdrawal credential for this address at any point.** `canSign: false` is the invariant. The office cannot move funds into or out of this address on its own initiative and never holds customer money.

A receive address is public information — anyone can send to it — and **it is not a credential, a secret or a capability**. Publishing it in this doc grants the office nothing and does not relax the standing criterion `ac_no_live` (`business-config.js:172–174`: "no live trading credential and no real-money order exists anywhere in the office").

## 2. Venue verification — public-API checks run 2026-11-22

These are keyless, read-only checks made from this host on **2026-11-22**. "Confirmed" below means only that a public endpoint answered; it does not mean the venue is available in the owner's jurisdiction, legal for the owner, cheap, or willing to serve the owner's account. Where there is no hard evidence, the fee fields say so rather than quoting a number.

| Venue | XMR pair(s) | Needs account in owner jurisdiction (unknown/verify) | Trading fee | Withdrawal fee & minimum | Keyless public check result | Date checked |
| --- | --- | --- | --- | --- | --- | --- |
| Kraken | XMR/USD, XMR/USDT, XMR/EUR, XMR/BTC, XMR/USDC | Unknown — verify in the owner's account | Not confirmed from this host — verify in the owner's account before use | Not confirmed from this host — verify in the owner's account before use | Confirmed: pairs listed and public ticker answered, keyless | 2026-11-22 |
| Binance | None returned | Unknown — verify in the owner's account | Not confirmed from this host — verify in the owner's account before use | Not confirmed from this host — verify in the owner's account before use | No XMR pair returned | 2026-11-22 |
| Bitstamp | None returned | Unknown — verify in the owner's account | Not confirmed from this host — verify in the owner's account before use | Not confirmed from this host — verify in the owner's account before use | No XMR pair returned | 2026-11-22 |
| Gate.io | None returned | Unknown — verify in the owner's account | Not confirmed from this host — verify in the owner's account before use | Not confirmed from this host — verify in the owner's account before use | No XMR pair returned | 2026-11-22 |
| MEXC | None returned | Unknown — verify in the owner's account | Not confirmed from this host — verify in the owner's account before use | Not confirmed from this host — verify in the owner's account before use | No XMR pair returned | 2026-11-22 |
| Bisq / P2P / atomic-swap routes | Not confirmed — endpoint did not answer | Unknown — verify in the owner's account | Not confirmed from this host — verify in the owner's account before use | Not confirmed from this host — verify in the owner's account before use | **UNVERIFIED** — `bisq.markets` markets endpoint did not answer from this host | 2026-11-22 |

**Bisq/P2P/atomic-swap were attempted but could not be confirmed from this host.** The `bisq.markets` markets endpoint did not answer, so those routes are marked **UNVERIFIED** — this document does not assert that they work, that they have usable liquidity, or that they are safe for the owner. A failed endpoint is a failed check, not a "no" and not a "yes".

**No fee number is recorded.** Trading fees and withdrawal fees/minima for every venue above are "not confirmed from this host — verify in the owner's account before use". The office's simulated cost constants in `business-config.js:235–241` are for the internal book, not a real venue's price list, and must not be quoted as Kraken's or anyone else's fees.

## 3. Acquisition runbook for the owner (manual steps)

Only the owner performs these steps. The office does not log in, does not fund, does not place orders and does not withdraw.

1. **Verify the venue first, in the owner's own session.** Re-check that Kraken still lists an XMR pair and that the owner's jurisdiction is served. A listing confirmed on 2026-11-22 is not a permanent fact. If the pair has gone, stop — this runbook records no fallback with evidence.
2. **Create or log in to the account and complete KYC.** Account creation and identity verification are owner-only. Record which documents were required and any pending review; do not treat "account exists" as "withdrawals enabled".
3. **Read the fee and limit screens in the owner's account before funding.** Confirm the trading fee, the XMR withdrawal fee, the minimum withdrawal, any daily withdrawal cap, and whether an address allowlist/whitelist applies and whether it imposes a waiting period. None of these were confirmable from this host.
4. **Check jurisdiction, KYT and account notes.** Confirm that XMR spot purchase and withdrawal to a self-custody wallet are permitted for the owner; that on-chain KYT/screening or a travel-rule form will not hold the withdrawal; and that tax reporting is understood. These are owner/venue questions, not office facts.
5. **Fund the account with the intended quote currency** (USD, EUR, USDT, USDC or BTC — the pairs in §2). Confirm the deposit has settled before ordering.
6. **Place the real order by hand** on the confirmed pair (limit or market is the owner's call). Note the executed price and XMR quantity. This office has placed no order.
7. **Withdraw XMR to the recorded address**, using the verbatim value in §1. Confirm the network is **Monero (XMR) mainnet**, not a wrapped or bridged token on another chain. Check the first and last characters of the address on the confirmation screen and use the venue's allowlist if one is configured.
8. **Record the transaction hash and verify receipt in the owner's wallet.** The owner is the only party who can confirm the funds arrived; the office has no view into the wallet's spend authority and does not custody the funds.

**Monero dust and minimums.** "Dust" is an output so small that spending it costs more, in fees and relay terms, than it is worth; wallets and nodes may reject or ignore such outputs, so a tiny withdrawal can be unspendable or can be eaten by the fee.

The **receiving address has no minimum** — a valid Monero address accepts any valid amount. The **sending venue imposes the withdrawal minimum and the fee**, and those numbers are not confirmed here. Do not test with a dust-sized amount: confirm the venue's minimum on its withdrawal screen first, and leave headroom above it for the fee. Monero's fee and dust thresholds are protocol properties that change; this doc quotes no figure for them.

## 4. Split of responsibility

### What the office can automate

- **Keyless price tracking** of XMR pairs from public endpoints that answer without a key, with the result written to a report file. This is reading, not trading.
- **Threshold alerting via the owner-notify path** (`POST /api/client/notify`, `server.js:3693`): when a recorded price threshold is crossed, send a short alert to the owner channel. An alert is a message, not an order.
- **A dry-run acquisition connector**: when `dryRun` is true it writes an *intended order* to a file and **sends no network request**. Its output is a record for review, not a trade. No XMR order connector is recorded as live in this office today; this is the boundary within which one could be built.
- **No real order, ever, without both gates**: explicit owner authorization **and** `liveTrading === true`. `business-config.js:49` sets `liveTrading: false` today, and no owner authorization for a live XMR order is recorded. **Both gates are currently false.** The mandate's operating rule (`business-config.js:44–45`) keeps real capital, live brokers and real-money credentials out of reach until the owner separately authorizes them.

### What the owner must do by hand

- Account creation, KYC and any re-verification.
- Funding the account with fiat or crypto.
- Placing the real order and deciding size and price.
- Withdrawing XMR to the address in §1, including allowlist and address checks.
- Custody: keeping the seed/key safe, checking receipt, and owning every tax and legal consequence.
- Granting the explicit authorization and changing the `liveTrading` flag, if live acquisition is ever wanted. Those are owner decisions; the office does not self-authorize.

## 5. Risks

- **A listed pair is not an available venue.** Kraken's listing was confirmed from this host, not the owner's account or jurisdiction; availability, KYC and withdrawal rights remain unverified.
- **Fees and minimums are unknown**, so no cost estimate or net-proceeds figure can be given here; do not budget from the office's simulated cost constants.
- **UNVERIFIED routes are not safe fallbacks.** Bisq/P2P/atomic-swap were attempted and the endpoint did not answer — treat them as unknown, not as working or as absent.
- **Address and network mistakes are irreversible.** A typo, a wrapped-token chain or a wrong-network send cannot be recovered by the office; it holds no key.
- **Dust and withdrawal minimums** can make a small withdrawal fail or be consumed by fees.
- **KYT, travel-rule or allowlist holds** can delay or block a withdrawal after the order is placed.
- **No custody, no rescue.** The office cannot move, freeze or recover the owner's XMR at any point.
- **No order was placed and no fee was confirmed** in the making of this document; any claim otherwise is false.

## 6. Verification

File written: **`/home/stocks/virtual-office/docs/business-reports/monero-acquisition-runbook.md`**

A reviewer should confirm:

1. The address in §1 matches `wallet.address` at `business-config.js:345` character for character, and that `kind`, `custody`, `canSign` and the no-key/custody statement match `business-config.js:343–354`.
2. Every venue row carries the date `2026-11-22`, that Kraken's five pairs match the recorded check, that Binance/Bitstamp/Gate.io/MEXC read "no XMR pair returned", and that Bisq/P2P is marked **UNVERIFIED** with the endpoint-did-not-answer reason — no route is asserted to work.
3. No specific trading fee, withdrawal fee, minimum, dust figure or XMR amount appears anywhere in the doc; all such fields say "not confirmed from this host — verify in the owner's account before use".
4. The automation section keeps real orders behind explicit owner authorization **and** `liveTrading === true`, both stated as currently false (`business-config.js:49`), and describes dry-run as writing an intended order with no network request.
5. The owner's manual list covers account, KYC, funding, real order, withdrawal and custody, and the doc nowhere claims an order was placed, a fee confirmed, or funds held by the office.
