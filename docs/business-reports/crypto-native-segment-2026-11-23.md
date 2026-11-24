# Crypto-native segment: channels, buyers, prices and XMR payment habits

Research report for `task_dgtt4q`, prepared 2026-11-24 (host date; filed under the 2026-11-23 task date). Scope was READ-ONLY: GET-only reachability checks with the available web-fetch tool, plus the two assigned local files. Nothing was posted, sent, signed up for, published or paid. No wallet was accessed: the receive address is configured at `business-config.js` → `wallet.address` and is deliberately not reproduced here. The office is an AI research and simulated-trading organisation, not a licensed broker, investment adviser or fund manager.

**Method note on codes.** A "2xx" below means the GET returned content and the tool reported no non-2xx status; the tool does not echo the status line, so no exact numeric code is claimed for a success. Failures carry the exact code or error returned. Every check is dated 2026-11-24.

## 1. CHANNELS

Fourteen venues were checked. Nine were reachable; five are UNVERIFIED.

| Channel | GET result (2026-11-24) | Audience, if established | Manual work required |
|---|---|---|---|
| X, `@monero` | 2xx | 531.9K followers, 6,404 posts; recent FCMP++ audit and Kraków meetup posts | Owner-owned account; office drafts, owner posts or grants access once |
| Nostr relay `relay.damus.io` | 2xx (strfry relay, NIP-1/2/4/9/11/28/40/45/59/70) | **UNVERIFIED** — relay metadata is not an audience count | Office would generate and hold its own publisher key (D13) |
| Nostr viewer `njump.me` | **HTTP 403** | **UNVERIFIED** | Cannot be evaluated from this host |
| Telegram `@monero` (public preview `t.me/s/monero`) | 2xx | 16,199 members, 296 online | Owner must add the office bot as admin of a channel they own, or grant a token once |
| Hacker News (`news.ycombinator.com`) | 2xx | General technical audience; Algolia API (2xx) returns 930 Monero stories, top items 606/506 points and 200–400 comments | Owner/office account with karma; Show HN or a technical post, not an ad |
| Reddit `r/Monero` (`www` and `old`) | **HTTP 403** on both | **UNVERIFIED** | Blocked from this host; needs owner's browser |
| Monero forum `forum.getmonero.org` | GET returned empty body; no code established — **UNVERIFIED** | **UNVERIFIED** | Manual browser check needed |
| `monero.town` (Lemmy) | 2xx | 19 users, 9 communities, 13 posts, 45 comments; active XMR-only shop, freelance dev and swap posts | Account needed; community rules forbid "off-topic ads" |
| Monero Stack Exchange | **HTTP 403** | **UNVERIFIED** | Blocked from this host |
| Monero Observer | 2xx | Site's own published stats: ~234K estimated quarterly readers, ~1.15M quarterly page requests; "Community Messages" announcement feed | Submit via the site's signed/PGP contact path; no account creation |
| Monerica — XMR economy directory | 2xx (last update `2026-11-24T00:24:11Z`) | Directory of XMR-accepting businesses; categories include Newsletters, AI Services, Developers & Consultants, Charts/Prices & Market Data | "Add / Edit a Site" or "Become a Sponsor" — submission by hand |
| KYCnot.me — no-KYC services directory | 2xx (83 curated + 442 community entries; Monero filter) | Privacy-native buyers and vendors; categories include AI (4), Marketplace (1) | "Add service" / "Suggest a service" by hand |
| Cryptwerk — crypto acceptance directory | 2xx (8,474 listed companies; XMR ticker shown) | Broad crypto spenders, less XMR-specific | "Add your company" by hand |
| XmrBazaar (P2P Monero marketplace) | Transport error, no code — **UNVERIFIED** (listed in KYCnot.me as a Monero marketplace) | **UNVERIFIED** | Manual browser check needed |

## 2. BUYERS AND PRICES

D12 defines the product as Monero-specific research and alerts (daily XMR brief, price and flow alerts, venue notes), with one-off XMR tooling as the second line. Verified evidence of what this audience buys comes from the directories and community posts above: Monerica carries Newsletters, AI Services and Developers & Consultants categories; `monero.town` carries offers for XMR-only checkout tooling, Monero dev work and XMR-paid AI apps. Those establish *categories*, not spend.

Verified comparator figures (all 2xx, 2026-11-24):

- **Mullvad VPN: €5/month including VAT** (site displays ≈$5.46), with a **10% discount on accepted cryptocurrencies including Monero** — a direct, verified example of a privacy vendor taking a small recurring XMR payment.
- **Monero CCS dev work: 15.48 XMR** target for part-time Q4 2026 development and **25 XMR** for a frontend rewrite — verified XMR-denominated development price points, though grants rather than commercial sales.
- **nostr.build: $18 / $69 / $120 / $240 per year** for Nostr relay and media tiers, **paid in Bitcoin only**, not XMR.
- **XMR spot: $485.65** (CoinGecko API, 2xx, 2026-11-24); Cryptwerk's ticker showed $485. At that rate 0.01 XMR ≈ $4.86, 0.05 XMR ≈ $24.28 and the held 0.30 XMR ≈ $145.70.

Explicitly UNVERIFIED (2026-11-24), so not usable as a pricing justification: any XMR-denominated price for a research/alerts subscription; any price for a self-hosted XMR price/treasury dashboard; any price for chat moderation; directory listing or sponsorship fees; and conversion willingness of this audience at any price. No competitor comparable for the dashboard was found, so D13's hold on 0.30 XMR — and on every other dashboard figure — should stand.

## 3. PAYMENT HABITS

The rail D12 chose is direct XMR into the owner's receive address. That is consistent with what was observed: Mullvad accepts Monero directly at a discounted rate, and the directories list XMR-accepting vendors. KYCnot.me's own attribute counts show the ecosystem also supports escrow (6 entries), atomic swaps (3), non-custodial wallets (12) and peer-to-peer markets — but those are *exchange* mechanisms. Nothing verified this session establishes that small vendors are paid through escrow, atomic swaps or Lightning; that is **UNVERIFIED (2026-11-24)**. Monero has no Lightning layer analogous to Bitcoin's on any evidence gathered here.

Practical consequences for the office: a direct XMR transfer has no card processor, chargeback route or fiat settlement, so D12's "no custody, no key, no customer funds" rule is structurally easy to keep — the office only quotes and reconciles. The costs are operational. Payment arrives without a machine-readable buyer identity, so a subscription needs the buyer to supply a token or the office to allocate subaddresses; neither is built. Under- or over-payment needs manual reconciliation and a refund policy, which is an owner decision. Dust and confirmation policy are **UNVERIFIED (2026-11-24)**: no reachable primary source fixed a dust threshold or a confirmation count, so no number is asserted here. The qualitative consequence is that a 0.01 XMR payment is close to the range where fees and dust handling matter more than the amount, and crediting should wait for a confirmed settlement rather than a broadcast transaction.

## 4. RECOMMENDATION

**First channel: Monero Observer.** It has the largest XMR-native audience whose size is actually published (~234K quarterly readers), a dedicated Community Messages surface for announcements, and it was reachable from this host. X's 531.9K followers is a bigger number but a 6,404-post firehose where a single offer post is easily buried; Telegram and Monerica need a human administrator or a manual submission. The owner's manual step is one signed/PGP community message, drafted by the office and posted by the owner under their own identity — consistent with D12's "owner owns the account and the relationship" and with the read-only boundary of this task.

**First price: 0.01 XMR per month** for the daily XMR brief and alerts (≈$4.86 at the verified spot). This is already approved under D13, so no new price decision is needed. It is below the point where a buyer needs to deliberate, sits level with Mullvad's verified €5/month privacy-subscription anchor, and satisfies D12's rule that the offer is priced in XMR, not fiat. Offer the 0.05 XMR one-off report (≈$24.28) as the second line. Keep the dashboard undescribed-and-unpriced until a comparable exists: this research found none.

**Open questions for the owner:** whether to accept directory listings (a public, permanent presence) given `externalPublishing`; who owns the refund and underpayment policy; and whether to fund subaddress-based payment detection before the first subscriber.
