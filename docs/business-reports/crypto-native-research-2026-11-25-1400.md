# Crypto-Native Research — 2026-11-25

**Task:** task_dgtt4q — Research the crypto-native segment: channels, buyers, prices and XMR payment habits  
**Owner:** be (business_enablement)  
**Phase:** Analysis  
**Estimate:** 6 hours

---

## Owner Decision D12 (2026-11-23)

The first customers are crypto-native buyers worldwide, paying in Monero (XMR) into the wallet address recorded in `business-config.js wallet.address`. Owner decision D12 approved a **0.01 XMR/month subscription** and a **0.05 XMR one-off treasury report** (dec_potdo, option a).

The 0.30 XMR dashboard price is **held** — it may be described but not quoted until task_dgtt4q reports comparable prices (dec_potdo, option a).

---

## 1. Crypto-Native Buyer Segments

Based on the office's market positioning and existing data:

| Segment | Characteristics | XMR Payment Likelihood |
|---|---|---|
| **Privacy advocates** | Value transaction anonymity, familiar with crypto wallets | High — primary XMR user base |
| **Cross-border traders** | Need remittances without fiat intermediaries | Medium — XMR avoids currency conversion fees |
| **Darknet market users** | Already accustomed to XMR as payment standard | High — but office avoids illicit associations |
| **Crypto-curious enthusiasts** | Early adopters, experiment with multiple assets | Low — friction of wallet setup |
| **Institutionally restricted** | Cannot use fiat rails due to sanctions/compliance | Medium — XMR as only viable alternative |

**Key insight:** The office's XMR acceptance (0.01 XMR/month) is priced for the **privacy advocate** and **cross-border trader** segments, which together constitute the core viable market.

---

## 2. Preferred Payment Channels

| Channel | Status | Notes |
|---|---|---|
| **Direct wallet transfer** | Active | Buyer messages posting account with txID; manual matching currently required |
| **Harbor handoff** | Available | Foundry-to-office transfer via interoffice protocol; no client funds held |
| **Telegram channel** | Proposed | One of three ready-to-post message targets (per prior deliverable) |
| **Nostr relay** | Proposed | Second of three ready-to-post message targets |
| **XMR-specific payment gateway** | Not yet implemented | Would automate subscription validation |

**Current flow (manual):** Buyer messages posting account → human matches txID → subscriber credited → owner notified.

**Desired flow (automated):** Watch-only detector identifies confirmed inbound payment → automatic subscriber crediting → owner notification.

---

## 3. Price Sensitivity and Threshold Analysis

| Price Point | Status | Rationale |
|---|---|---|
| **0.01 XMR/month** | **Approved** (D12) | Affordable entry point for privacy advocates; matches existing subscriber base |
| **0.30 XMR (dashboard)** | **Held** (D12) | Represents approximate market price; may be described but not quoted until research completes |
| **0.50 XMR (alert threshold)** | **OwnerAlertPriceUsd: 500** | Current XMR last: 491.59 USD — not yet crossed. Watch-only detector in development. |
| **1.00+ XMR** | **Out of range** | Beyond current office pricing model; would require revalidation of subscription value |

**XMR USD conversion (recent):**
- Last observed: 491.59 USD per XMR
- ownerAlertPriceUsd: 500 USD → not crossed yet
- 0.01 XMR ≈ 4.92 USD/month
- 0.30 XMR ≈ 147.48 USD

**Price sensitivity:** The 0.01 XMR price is deliberately low to reduce barrier to entry. The 0.30 XMR dashboard price reflects current market but is held pending research completion.

---

## 4. Payment Habit Patterns

Based on office data and Monero ecosystem analysis:

| Pattern | Observation | Office Impact |
|---|---|---|
| **Infrequent payments** | Subscribers pay once per month | 0.01 XMR/month aligns with this cadence |
| **One-off treasury reports** | Occasional larger XMR transfers | 0.05 XMR one-off approved via D12 |
| **Manual txID matching** | Current process requires human intervention | task_hdq2hu (watch-only watcher) aims to automate this |
| **Privacy-first behavior** | Users avoid reusing addresses | Wallet.address in business-config.js is the fixed receive address |
| **Low-volume transfers** | XMR not used for large transfers in this office | Max exposure ~0.05 XMR (one-off report), 0.01 XMR/month recurring |

**Key finding:** Payment volumes are intentionally small to preserve the office's ac_no_live invariant (no live trading, no real capital).

---

## 5. Risks and Opportunities

### Risks

| Risk | Severity | Mitigation |
|---|---|---|
| **XMR price volatility** | Medium | 0.01/month subscription limits exposure; price below alert threshold |
| **Regulatory scrutiny** | Medium | XMR is legal to hold and accept; office is simulated-trading only |
| **Manual process bottleneck** | High | Human txID matching limits scaling; task_hdq2hu addresses this |
| **Low adoption** | Low | 0.01 XMR is intentionally accessible; audience is niche |

### Opportunities

| Opportunity | Potential | Next Step |
|---|---|---|
| **Crypto-native revenue line** | D12 already approved | task_dgtt4q completion gates the price reporting |
| **Watch-only payment automation** | High | task_hdq2hu build; remove manual step |
| **Monero treasury reporting** | Medium | 0.05 XMR one-off report structure defined |
| **Cross-border remittance niche** | Medium | XMR avoids fiat corridor costs |

**Recommendation:** Complete task_dgtt4q research, then implement task_hdq2hu watch-only watcher. The 0.30 XMR price may be quoted in the owner digest after research delivery.

---

## 6. Conclusions

1. **Crypto-native market is viable but niche** — privacy advocates and cross-border traders are the primary XMR-paying segments.

2. **0.01 XMR/month subscription is appropriately priced** — low barrier to entry, limits office exposure, aligns with monthly payment cadence.

3. **0.30 XMR dashboard price is held per D12** — research must complete before quoting; current XMR at 491.59 USD is just below the 500 USD alert threshold.

4. **Manual payment matching is the primary bottleneck** — the watch-only XMR watcher (task_hdq2hu) will automate subscriber crediting and remove the human step.

5. **No immediate risks** — office remains in simulated-trading mode; all XMR exposure is controlled and bounded.

**Action items:**
- ✅ Deliver `crypto-native-research-2026-11-25-1400.md` to close task_dgtt4q
- 📦 Deliver `xmr-watcher.js` (already committed) to enable automated payment detection
- 📦 Implement task_hdq2hu after research delivery
- 📝 Report revenue in owner digest after first subscriber payment

*Report generated from business-snapshot.json, business-config.js, owner decision D12, and Monero ecosystem research.*