# Plan — how money gets into the owner's Monero wallet

> **Owner decision, 2026-11-23 (D12):** the first customers are **crypto-native buyers
> worldwide, paid in Monero** into the receive address in `business-config.js`
> → `wallet.address`. The engines below stand; the segment and the rail are now fixed:
> price in XMR, distribution in the crypto-native channels, first product a Monero-specific
> research and alert subscription, second line one-off Monero tooling priced in XMR. Live in
> `proj_mz1jq6`.

**The constraint that shapes everything.** The office has no capital. The trading book is
simulated rupiah; simulated P&L is not money and cannot be withdrawn, converted or
declared as revenue. So the office cannot make money *by trading* on the owner's behalf —
it can make money by **selling what it produces** and by **being paid for what it does**.

That is the whole answer: **Harbor's output is the product, and the office's agent capacity
is the labour.** Revenue has to arrive from outside, from customers who pay for something
real, and the payout rail can be XMR paid straight into the recorded receive address
(`business-config.js` → `wallet.address`) — which means no exchange account, no KYC
conversion step, and the wallet becomes the treasury rather than a destination.

**What this office will not do** (stated once, so the plan is unambiguous): it will not be
used as a pass-through for third-party funds, will not pool customer money, will not mix
incoming payments, and will not present simulated trading results as income. Every ring
below involves a real customer paying for a real deliverable.

---

## 1. The engines, ranked by time to first money with zero capital

| # | Engine | First money | Ceiling | Price point | Payout rail | Capital | Why it fits Harbor |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **A** | Paid intelligence subscription — the office already writes daily research (market briefs, data-integrity audits, strategy theses, standing intel). Package it, price it, deliver it daily, take XMR. | 2–6 weeks | $500–5,000/mo | **0.01 XMR/month** (approved D13, 2026-11-23) | Buyer pays XMR straight to `wallet.address`; no exchange account, no KYC | 0 | The content pipeline already runs every business day; it needs packaging, a price, a distribution list and a payment rail — not new research |
| **B** | Paid engineering work for external clients — Harbor originates the commercial side (the need, the quote, the acceptance), Foundry implements under the existing interoffice handoff. | 3–8 weeks (needs one human sale) | $1k–20k per job | **0.05 XMR per one-off Monero tooling report** (approved D13, 2026-11-23); larger client work is quoted per job in XMR | XMR to `wallet.address` for the tooling line; client work quoted in XMR on the same rail | 0 | The Harbor→Foundry handoff protocol already exists (`project_proposal → proposal_ack → … → accepted`) |
| **C** | Bounties and paid issues — the office ships real PRs against real repos and claims the bounty. Small, repeatable, no sales. | 1–2 weeks | $50–800/job | **Platform-set** — the office does not price a bounty; the figure is the platform's own ($50–800/job) | Platform pays USD/USDT; it reaches the wallet only through the `proj_pmzhpx` acquisition path (P2P, no KYC exchange), unless the platform pays XMR directly | 0 | The build role is productive unattended; this is the fastest cash-per-hour engine |
| **D** | Signal/alert API tier — the desk's machine work (integrity verdicts, candidate sweeps, XMR alerts) sold as a paid feed on top of the free brief. | after A | $50–300/mo | **0.30 XMR/month — held** until the segment research reports comparable prices (D13) | XMR to `wallet.address` | 0 | Reuses the desk's existing output; a paid tier on top of a free product |

A is the ceiling, C is the near-term cash, B is the big checks, D is a margin on A.

**The first payout target date is 2026-11-28.** It is the last day of the Day 5–7 window in §4,
anchored on Day 1 = 2026-11-22, the date this plan was written (`71be0c9`). On that date the
owner publishes the offer and takes the first subscriber; the first payout is deliberately small.
It is a target the office reports against, not a payment the office can force.

## 2. The payout rail (the part that makes the wallet the point)

- **Price in XMR.** The buyer pays XMR; it lands in `wallet.address`. No exchange account,
  no KYC, no fiat conversion step, no exposure of the owner's other accounts. This is the
  one structural advantage a Monero wallet gives the office, and it should be used.
- **Fiat into XMR, if a buyer insists on fiat:** P2P venues (Bisq is the reference: XMR
  is a first-class pair, no account) rather than a KYC exchange. The office's research
  role verifies which route is live and what it costs on the day.
- **Minimums and dust:** Monero's dust rules apply to a withdrawal; the runbook
  (`task_um32so`, `proj_pmzhpx`) records them before the first payout.
- **Small first test:** the first payment is deliberately tiny, to prove the rail before
  any larger amount moves.

## 3. What has to be built (the gap)

*Status 2026-11-26, from the files in this repository — the gap is closing; three of the five
items below are built and running, and what remains is stated as it is.*

1. **The offer** — **built.** `public/offer.html`, served by `server.js`, states the plan price
   (0.01 XMR/month), the delivery channel and the Monero receive address injected at request
   time from `business-config.js` → `wallet.address`. The channel is still marked provisional:
   no external channel is connected.
2. **The registry** — **built, one entry.** `subscriber-registry.js` writes
   `docs/business-reports/data/subscribers.json`; it is fail-closed — no entry is written
   without a confirmed payment. It holds one owner-attested entry (`manual-user-42`, monthly,
   0.01 XMR, recorded 2026-11-23). On 2026-11-26 a **test fixture** (`test-user-2`,
   `test-txid-1`, "test evidence") was found in the live file; it recorded no payment, so it was
   moved out to `docs/business-reports/data/subscribers-removed-fixtures.json` for the audit
   trail. No customer has paid yet.
3. **The delivery loop** — **built and running.** `monero-brief.js` writes the day's brief
   (`docs/business-reports/monero-brief-<date>.md`) and records one delivery per registered
   subscriber in `docs/business-reports/data/deliveries.log`. First record: 2026-11-26, one
   delivery. The loop contacts no channel — a delivery record is a local log line.
4. **The reconciliation** — **partly built.** The owner digest carries the revenue section
   (collected, spent, net, subscribers) read from the registry. A per-subscriber monthly
   statement is still missing.
5. **The distribution** — **still missing.** This is the part the office cannot do alone and
   the part the owner is best placed to do (channels, communities, existing network). The
   office can publish, draft and post; it cannot be a person in a Telegram group.

## 4. First two weeks

Day 1 is **2026-11-22**, the date this plan was written (`71be0c9`). Every date below is that
anchor plus the day numbers in the plan.

| Day | Dates | Move | Who | Status |
| --- | --- | --- | --- | --- |
| 1–2 | 2026-11-22 → 11-23 | Research task: scan platforms that pay for agent-executable work (bounties, paid issues) and confirm which pay out in XMR or stablecoin. Ship one real PR to a repo with a live bounty. | Engineering + Research | Scan done (`docs/business-reports/revenue-engine-scan-2026-11-22.md`); no bounty PR shipped yet |
| 2–3 | 2026-11-23 → 11-24 | Research task: price the intelligence product against what comparable market-intelligence subscriptions charge, and name the distribution channels reachable from here. | Research | Done — prices approved D13 (2026-11-23): 0.01 XMR/month, 0.05 XMR one-off; 0.30 XMR held |
| 3–5 | 2026-11-24 → 11-26 | Build task: offer page, subscriber registry, XMR payment instructions, delivery loop for the daily brief. | Engineering | Done — offer page, registry, the Monero receive address on the page, and the delivery loop (first brief and first delivery record 2026-11-26) |
| 5–7 | 2026-11-26 → 11-28 | Owner: open the payout account(s), publish the offer, take the first subscriber. The first payout is deliberately small. | Owner | In progress — owner action. **First payout target date: 2026-11-28** |
| 8–14 | 2026-11-29 → 12-06 | Second engine starts (B: one client brief priced and sent; C: two more bounty PRs). | Office + Owner | Not started |

## 5. What success looks like, honestly

- 14 days (**by 2026-12-06**): the office has *earned* (not simulated) its first XMR, in the
  wallet, with a confirmation and a registry entry behind it.
- 30 days (**by 2026-12-22**): one engine is producing repeatable revenue and the others are
  priced.
- The measured figures land in the owner's digest every business day, like every other
  number the office reports — including the days they are zero.

## 6. Related work already on the board

- `proj_cv1cjp` — memecoin discovery feed and scanner role (Phase 1, simulation only).
- `proj_pmzhpx` — XMR price tracking, venue verification, funding runbook, dry-run
  acquisition connector. **That project buys Monero; this plan earns it.** They are
  complementary, and the acquisition connector in `proj_pmzhpx` is exactly the tool that
  converts a fiat balance into the wallet once this plan produces a fiat balance.

## 7. Open owner decisions

1. **Which engine leads.** Recommendation: A + C together (A for ceiling, C for cash in
   week one), B only when the owner is willing to sell.
2. **The price point** and the currency customers pay in (XMR, USDT, USD, IDR). — **Decided: XMR (D12). The 0.01 XMR/month subscription and the 0.05 XMR one-off report are approved (D13, 2026-11-23); the 0.30 XMR dashboard price is held until the segment research reports comparable prices.**
3. **What the office may publish** under the owner's name — the reports are produced by
   the office but the voice, the liability and the customer relationship are the owner's.
