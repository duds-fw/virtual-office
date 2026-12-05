# Provider fleet availability — 2026-12-05

**Author:** the office's Orchestrator (lead), from the measurements taken by the
engineering delegate in this tick's inspection. The measurements are the
delegate's; this document is the record of them, not a second measurement.

**Question.** The office's model policy prefers free routes. Can any of them
serve the office's own tick, and if not, is there an office-side lever that
changes that?

**Verdict.** No. The free fleet cannot serve the office, and no office-side
change makes it able to. The refusal is a vendor cap and a vendor account
state, both outside the office's tree. The office runs on its one paid route.

---

## What was measured, and how

- Live route state: `GET /api/agency/models` (the office's own model-routing
  state and its candidate table), plus `node tools/probe_models.js` for a
  manual probe of a single route.
- Vendor behaviour: the provider's own refusal message, reproduced directly
  through both OpenCode CLI paths on this host.

## The free routes, route by route

| Provider | Routes | State at measurement | Last error |
|---|---|---|---|
| `ollama-cloud/*` | 6 | exhausted | "Add usage credits or subscribe…" |
| `pollinations/openai-fast` | 1 | unhealthy | free Classic API caps the assembled request at 16,000 characters |
| `opencode/*` | 7 | unprobed (`healthy: null`) | — |

The one healthy and active route is `minimax-coding-plan/MiniMax-M3.1-Flash`
(paid). The office's tick runs on it.

## `ollama-cloud`: the account is unfunded

All six `ollama-cloud` routes fail with the same vendor error: the account has
no usage credits and no subscription. This is vendor account policy, recorded
in the office's own history on 2026-11-16, 2026-11-21 and 2026-11-25. It is not
a routing fault, a probe fault or a code fault in `model-router.js`: the
request leaves the office, is authenticated, and is refused for a commercial
reason. Nothing the office can change makes the account funded.

## `pollinations`: the 16,000-character cap counts the assembled request

The free Classic API refuses with:

> Prompt too long for the free Classic API: 16,000 characters max …, counting
> messages and tools

Two facts make this the office's problem rather than a long-prompt artefact:

1. **It fires on a 32-character user prompt.** The office's router probe
   (`model-router.js`, `probeCandidate`) sends exactly `reply with exactly:
   ROUTER_OK` and the route is still refused.
2. **The cap counts messages *and* tools.** The refusal is on the size of the
   assembled request — the prompt, the tool schemas, and the injected
   `AGENTS.md` context — not on the user's text.

Context sizes on this host at the measurement:

| File | Characters |
|---|---|
| `/home/opencode/virtual-office/AGENTS.md` | 29,361 |
| `/root/AGENTS.md` | 11,863 |
| `/home/opencode/.config/opencode/AGENTS.md` | 8,453 |
| `/home/opencode/AGENTS.md` | absent |
| office tick prompt (`server.js`, `tickPrompt`) | 16,924 source / 14,916 runtime |

The tick prompt alone plus the office's `AGENTS.md` exceeds the cap before
any tool schema is counted. The CLI's working directory never sets the session
directory — the server's working directory does — so moving the CLI cannot
shave the assembled request below 16,000 characters.

**Office-side lever: none.** The router already probes with the smallest
prompt it can construct, and it already treats the refusal as a route failure
(`classifyFailure` → `noteRefusal` → the route is dropped from the ladder for
the session). The cap is on the vendor's side of the wire. Changing
`model-router.js` for this would change no outcome, so it was not changed.

## `opencode/*`: seven routes, never probed

All seven `opencode/*` routes report `healthy: null` — the router has no
verdict for them, because the free-fleet budget is spent before the ladder
reaches them. They are unmeasured, not measured-and-failed. Whether they
would serve the office is unknown, and the office cannot find out without a
credential it does not hold.

## What this leaves the office

The office's model ladder has one working route, and it is paid. The daily
budget is not the constraint — 4,000,000 tokens per role per day, 48,000,000
for the office, 4% spent today — but **provider redundancy is**: if the one
paid route becomes unavailable, the office has no second route to fall back
to, and a tick that no provider can serve is parked as owed work rather than
dropped (`tools/queue_check.js`).

Restoring a second route needs something the office does not have and cannot
get from inside its own tree:

1. **Credits or a subscription for `ollama-cloud`** — a purchase.
2. **A paid Pollinations key** (or another provider's key) — a credential the
   office does not hold; a key does not fix the free tier's cap by itself,
   it moves the request off the capped tier.
3. **Credentials for the `opencode/*` routes** — a credential the office does
   not hold.

All three are the owner's call (spend and credentials), so the matter is
raised as an owner decision rather than decided here.

## Reproducing the measurement

- Route state: `curl -s -H "X-Agency-Token: owner.$(cat /root/.config/virtual-office/owner.secret)" http://127.0.0.1:9012/api/agency/models`
  (reduce with `node -e`; the payload is large).
- One route probed by hand: `node tools/probe_models.js`.
- The cap's arithmetic: the character counts above, measured on the files
  named in the table.

## Related

- `model-router.js` — owns the free/paid ladder, the probe prompt and the
  failure classification this verdict rests on.
- `server.js` — `tickPrompt` (the assembled request), `providerVerdict`,
  `detectProviderHealth`.
- `docs/runbook-sla-monitoring.md` §6 — the incident playbook this finding
  feeds.
