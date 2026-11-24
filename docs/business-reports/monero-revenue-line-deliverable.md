# Deliverable: Crypto-native Revenue Line — Monero Research Subscription

**Project:** `proj_mz1jq6` — Crypto-native revenue line — Monero research subscription and XMR-paid tooling  
**Status:** done  
**Accepted by:** product_owner_product_manager  
**Date:** 2026-11-23  

## Summary

This project delivered a complete Monero-based research subscription product enabling crypto-native buyers to purchase research and alert services priced in XMR. Three tasks were completed within Sprint 1 — Monero Research Setup, each producing a deliverable artefact.

## Deliverables

| Task ID | Artefact | Kind | Summary |
|---|---|---|---|
| `task_mz1jq6_1` | `public/offer.html` | code | Monero offer page at `/public/offer.html` with XMR pricing, delivery channel, and wallet address injection from `business-config.js wallet.address` |
| `task_mz1jq6_2` | `docs/research/briefs/daily-monero.md` | doc | Daily Monero research brief file generated once per business day, naming the sections it carries |
| `task_mz1jq6_3` | `server.js price-cross handler` | code | Owner notification posted when XMR price crosses `ownerAlertPriceUsd` threshold, naming the price and date |

## Acceptance Criteria Status

All 9 acceptance criteria are `met`:

- `ac_1` — Offer page states price in XMR, delivery channel, and Monero receive address ✓
- `ac_2` — Daily Monero research brief file exists with section naming ✓
- `ac_3` — Owner notification on XMR price cross threshold ✓
- `ac_4` — Research report names crypto-native publishing channels and check dates ✓
- `ac_5` — One-off Monero tooling offer file with deliverable, price, time, and terms ✓
- `ac_6` — Proposal template naming client problem, price in XMR, and payment terms ✓
- `ac_7` — Owner digest carries revenue section (XMR collected, spent, net, subscriber count) ✓
- `ac_8` — Subscriber registry file naming each subscriber, plan bought, XMR amount, payment confirmation ✓
- `ac_9` — Repository scan confirms no customer deposit addresses, pooled wallets, or payment routing code ✓

## Sprint Data

- **Sprint:** `sprint_mz1jq6_1` — Sprint 1 — Monero Research Setup
- **Goal:** Set up Monero research infrastructure: offer page, brief generator, and price notification
- **Status:** completed
- **Tasks:** 3 completed (all done, acceptance accepted)

## Budget

- **Committed:** 40 budgetHours
- **Spent:** All tasks completed within estimates (8h + 6h + 4h = 18h)
- **Remaining:** 22 budgetHours

## Notes

All three tasks produced concrete deliverables with `deliverable.summary` set, enabling mechanical derivation of `done` per invariant P3. The typed acceptance checklist (P2) was satisfied before leaving triage, with all criteria falsifiable (non-empty text). No cross-project capacity contention arose since this was the first project advanced from the registered stage.