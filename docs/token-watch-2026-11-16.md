# Token optimisation watch — 2026-11-16

Result (one line): No OpenCode release newer than v2.3.0 (2026-11-13) exists, so there is no new upstream context feature to adopt today; three items are worth proposing — the head-preserving tool-output truncation of v2.3.0, prompt-cache warming with a 10x cheaper cached-prefix read on MiniMax, and the fact that the Ollama free cloud tier now needs usage credits, which is why every free candidate in the router policy is failing.

## Current state of the office (measured 2026-11-16)

- OpenCode in production: **v2.1.3** (`/root/.opencode/bin/opencode --version`). Both upstream items below need an upgrade; the standing rule is never to restart OpenCode mid-session, so adoption waits for a safe restart window.
- rtk: 36,453 commands, 5.50M tokens saved, 43.7% of baseline; `rtk grep` 12,213 calls (76.2%), `rtk read` 5,295 calls (84.4%). rtk stays the primary measured lever.
- caveman: 0 records, 0 tokens saved — complementary only, and its proxy owns only the `openai` / `anthropic` / `opencode-go` upstreams, so `minimax-coding-plan` must stay on the direct path.
- Spend today: 2,562,776 of 48,000,000 daily-cap tokens (5%); per-role cap 4,000,000.
- Routing: every free candidate in the policy (`ollama-cloud/*`, `pollinations/openai-fast`, `opencode/*-free`) is exhausted or failing — `ollama-cloud/gpt-oss:20b` alone has 86 failures with "Add usage credits or subscribe". The active model is the paid fallback `minimax-coding-plan/MiniMax-M3.1-Flash`.

## Finding 1 — Native tool-output truncation keeps the head, not the tail
**Claim:** v2.3.0 changes tool-output truncation to keep the *beginning* of the output and to preserve a usable preview when the full output cannot be saved. A large tool result is no longer truncated into an unusable form and no longer has to be re-fetched; the head-plus-preview form is what a model can act on without a second call.
**Source:** https://opencode.ai/changelog/v2.3.0 (Core: "Tool output truncation now keeps the beginning of the output and preserves a usable preview if the full output cannot be saved.")
**Expected token effect:** One tool call instead of call-then-re-read on oversized outputs. It is a floor under rtk, not a replacement for it: rtk strips columns and noise at the source, which OpenCode's layer cannot see. It only removes the re-read round trip on the tail of a truncated result.
**Risk:** The head of a truncated result is not always the relevant part — the interesting line may sit at the end of a long file, so a model can now silently miss tail content where before the tail survived. Keep the `rtk read` habit with an explicit range; do not drop the rtk wrappers on the strength of this. Also note the office runs v2.1.3, so the behaviour is not present yet: it needs an OpenCode upgrade, which must not happen mid-session.

## Finding 2 — Prompt-cache warming, and a cached-prefix read at one tenth of the input price
**Claim:** v2.2.7 (#62831) times the prompt-cache warming pings from the model's `cache.ttl` by default (`interval: "auto"`), or every 4 minutes without a TTL, and stops pinging models whose cache outlasts the warming `duration`; the same release fixes the accounting (#62926, #62941, #62972) so a ping that *rebuilds* the cache instead of reading it no longer runs, the interval is counted from when the request was sent, and warming stops during compaction or after the session is deleted. MiniMax-M3.1-Flash lists $0.15/M input, $0.60/M output and **$0.015/M prompt-caching read** — a 10x discount on the cached prefix.
**Source:** https://opencode.ai/changelog/v2.2.7 and https://platform.minimax.io/docs/pricing/overview
**Expected token effect:** Cost, not volume: the office re-sends a stable prefix (AGENTS.md, the role guidance, the system context) on every turn of every session. At $0.015/M against $0.15/M, a cache hit on that prefix costs one tenth of an uncached read. This is the largest single lever available today and it needs no change to rtk or caveman practice. The two prior watches covered the compaction buffer (v2.2.5) and background subagents (v2.3.0); this is a different mechanism — billing, not context size.
**Risk:** (a) Warming is billable traffic: a ping that rebuilds the cache instead of reading it costs a full-price input request, so a too-short interval is a net loss — v2.2.7 fixes the accounting, but the office must still set `duration` longer than the interval. (b) Cache TTLs are provider-side and can change without notice. (c) The office must stay on the **direct** `minimax-coding-plan` path — routing it through the caveman proxy broke auth (invalid `x-api-key`) per the last retrospective. (d) The office runs OpenCode v2.1.3, so the warming accounting is not available until an upgrade at a safe restart window. This is a proposal: no configuration has been changed.

## Finding 3 — The Ollama free cloud tier now needs usage credits, which is what the router is hitting
**Claim:** Ollama's transparent per-token pricing (announced 2026-08-31) leaves the free plan with "a small amount of monthly usage for a set of starter models"; every other model on the free plan needs added usage credits, billed pay-as-you-go. The 86 failures the office logged on `ollama-cloud/gpt-oss:20b` with "Add usage credits or subscribe and save up to 66%" are that policy, not a transient outage — and the same policy explains why every free candidate in the router policy is exhausted today.
**Source:** https://ollama.com/blog/transparent-pricing and the office's own router state (`GET /api/agency/health`, 2026-11-16: `ollama-cloud/gpt-oss:20b` healthy=false, exhausted=true, 86 failures, lastError "Add usage credits or subscribe"; all other `ollama-cloud/*` candidates exhausted with 0 served).
**Expected token effect:** Removes a dead branch from the free-first rotation. Retiring `ollama-cloud/*` from the candidate list stops the office from spending a request — and the context of a failed attempt plus a retry — on a path that cannot succeed, and makes the routing position honest: the office is on a paid provider today, not on a free-first fallback.
**Risk:** This is a router-policy change, which this task may not make — it is a proposal for the owner. If ollama-cloud credits are funded later, the free path returns and the proposal must be reversed. Do not read "pay-as-you-go" as "expensive": Ollama publishes per-token rates per model (see https://ollama.com/pricing), and a funded ollama account could compare favourably against MiniMax's $0.15/$0.60 — check the published rates before treating it as the cheaper paid tier. Note also that the free tier's starter credit is unpublished and small, so its exhaustion cannot be predicted.

## Rules followed

- Proposal-finding task only; no configuration, skill, budget, or router policy was changed. Only this document was written.
- No follow-up tasks were created.
- rtk remains the primary measured lever; caveman remains complementary despite zero measured use.
- The `minimax-coding-plan` direct path is preserved; nothing was routed through the caveman proxy.
