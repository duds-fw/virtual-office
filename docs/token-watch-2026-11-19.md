# Token optimisation watch — 2026-11-19

Result (one line): The only dated movement on 2026-11-19 was rtk shipping v1.2.1 as stable — none of its entries touch the `grep`/`read`/`ls`/`git` filters the office measures — and Console deprecating Inkling 2 Small Free, GLM 5.2 and GLM 5.1, which leaves the office's own free branch holding a candidate the vendor retired the day before; OpenCode shipped nothing, and every rate that decides this office's cost sits on an undated page, so the day's unit cost is not established.

*Backfill written 2026-11-22: the daily watch kept booking for 2026-11-19; the record itself was never written. Everything below was read on 2026-11-22, not measured on 2026-11-19. Quantities that only existed on the 19th are marked "not established" with the reason.*

## Current state of the office (measured 2026-11-22; facts read 2026-11-22 — backfill)

- OpenCode in production: **v2.3.0**. Upstream's newest release is **v2.3.2**, dated 2026-11-18; nothing in the changelog is dated 2026-11-19, so the office stayed two patch releases behind.
- Router policy (read 2026-11-22): **14 free candidates** — `ollama-cloud/beam`, `ollama-cloud/gemma4:31b`, `ollama-cloud/gpt-oss:20b`, `ollama-cloud/gpt-oss:120b`, `ollama-cloud/nemotron-3-super`, `ollama-cloud/nemotron-3-ultra`, `pollinations/openai-fast`, `opencode/big-pickle`, `opencode/beam-free`, `opencode/glm-5.3-flash-free`, `opencode/deepseek-v4.1-flash-free`, `opencode/flint-40b-free`, `opencode/mimo-v2.6-flash-free`, `opencode/nemotron-3.5-lightning-free`; paid fallback and active model `minimax-coding-plan/MiniMax-M3.1-Flash`.
- Prefer order (`config/model-policy.json`, read 2026-11-22): `ollama-cloud/gpt-oss:20b`, `ollama-cloud/nemotron-3-super`, `pollinations/openai-fast`, `minimax-coding-plan/MiniMax-M3.1-Flash`.
- Budget: daily cap **48,000,000** tokens; per-role cap **4,000,000**.
- rtk global counter, read 2026-11-22: **44,528 commands, 6.6M tokens saved (43.8% of baseline)** — about 148 tokens saved per command (6.6M ÷ 44,528), a baseline of roughly 15.1M tokens (6.6 ÷ 0.438) of which about 8.5M still reached the model. rtk reports **"No hook installed"**, so the whole saving comes from per-command use, not from the automatic hook.
- **The per-day rtk counters for 2026-11-19 are not established**: the counter is global and cumulative, it was read once on 2026-11-22, and no file this task may read keeps a per-day breakdown. caveman's per-day saving is not established for the same reason; the office's caveman owns only the `openai`, `anthropic` and `opencode-go` proxy routes, and `minimax-coding-plan` must stay on the direct API path.
- Router candidate health is held in memory by the router, so **the per-candidate failure counts for 2026-11-19 are not established**. The last recorded state is in `docs/token-watch-2026-11-18.md`: `ollama-cloud/gpt-oss:20b` healthy=false, 224 failures, lastError "Add usage credits or subscribe and save up to 66%".
- The office's own token spend on 2026-11-19 is **not established** — only the caps above are on record, and no per-day figure for the 19th exists in any file this task may read.

## Finding 1 — rtk v1.2.1 became stable on 2026-11-19; it moves the office's counters, not its compression

**Claim:** rtk's release feed shows a new **stable** release `v1.2.1` dated **2026-11-19**, with the `latest` tag moved to it the same day. Its entries: cargo toolchain and global-prefix filtering, versioned tracking and recall schema migrations, hook and `init` fixes, rtk binary-path resolution for GUI-launched OpenCode, proxy fixes (bounded upstream request, dead proxy relaunched on Windows, `proxy.request` savings credited to the rule), and two **tracking** entries — honour `tracking.history_days` instead of the hardcoded default, and read RFC 3339 timestamps in `first_seen_days`. No entry changes the `grep`, `read`, `ls` or `git` filters the office measures.

**Source:** https://github.com/rtk-ai/rtk/releases.atom (fetched 2026-11-22; `v1.2.1` release dated 2026-11-19; `latest` tag updated 2026-11-19T18:06:03Z)

**Expected token effect:** Zero on the compression the office measures: the filters behind the 43.8% are untouched, so 44,528 commands and 6.6M saved tokens would be reproduced at the same rate on v1.2.1. The entries that touch the office's measurement surface are the two `tracking` fixes — they change how rtk retains its own history days and parses its timestamps, which is the subsystem the counters the office reads come from. Whether v1.2.1 would let the office read a **per-day** counter — the quantity this backfill could not establish for the 19th, the 20th or the 21st — is **not established**: the notes give no output format, no per-day counter is observable today, and the office's installed rtk version is not established either.

**Risk:**
- (a) Proposal only — nothing was installed, upgraded or configured by this task.
- (b) The `proxy` entries are inert for the office: with no hook and no proxy rules in play, `proxy.request` savings credit cannot appear in the office's numbers; the saving stays purely per-command.
- (c) The versioned tracking and recall schema migrations mean rtk's local tracking store changes shape between versions; the office's counter lives there and no backup is kept, so an upgrade is a change to the measurement baseline, not only to a tool.
- (d) A release feed documents commit subjects, not output: whether v1.2.1's `opencode` path-resolution changes alter how the office's shell resolves `rtk` is **not established**.

## Finding 2 — Console deprecated three models on 2026-11-19, and the office's policy already held a retired one

**Claim:** OpenCode Console's deprecated-models table lists **"Inkling 2 Small Free — November 19, 2026"**, **"GLM 5.2 — November 19, 2026"** and **"GLM 5.1 — November 19, 2026"**; below them `GLM-5.3-Flash Free — November 18, 2026` and three entries dated November 17, 2026. The free list as read on 2026-11-22 holds 12 models, none of them Inkling 2 Small or either GLM. **`opencode/glm-5.3-flash-free` is one of the office's own free candidates, and the vendor retired it on 2026-11-18** — the day before this record's date. The set is churning at roughly one removal per day: the 17th, the 18th and the 19th each carried a deprecation.

**Source:** https://opencode.ai/docs/zen/ (deprecated-models table, free-models section and pricing table, fetched 2026-11-22; the deprecation dates 2026-11-17, 2026-11-18 and 2026-11-19 are printed in that table)

**Expected token effect:** Zero directly — none of the three newly deprecated models is in the office's policy, and a deprecation removes a route rather than reducing the tokens an existing route consumes. The cost is to the office's *option* set: one of its 14 free candidates (`opencode/glm-5.3-flash-free`) can no longer answer, and every attempt against a retired model costs a failed request, the provider's error text in context and a retry turn — roughly three times the context of a request that returns a token.

**Risk:**
- (a) **Proposal only** — removing or replacing a candidate is a router-policy change this task may not make; the right action is to re-verify the free branch live before any funding or routing decision.
- (b) The free tier's status is an owner-account matter, not a price-table matter: the standing decision recorded in the 2026-11-17 watch is that the free OpenCode tier is exhausted account-wide (0/7 usable) with the owner's answer "stay on the paid fallback". Nothing on 19 November changes that, and re-opening it is the owner's call.
- (c) The free models are "for a limited time", and three removals in three days are the proof: a free route in the policy is a perishable asset, not a lever.
- (d) The privacy trap is unchanged: the free set as read on 2026-11-22 includes models whose terms state that collected data is retained and used to improve the model, and the two Nemotron free endpoints, whose terms say trial use only and to submit no personal or confidential data. Client work must not route to those.

## Finding 3 — OpenCode shipped nothing on 2026-11-19; upstream is two patches ahead and its caching fix does not reach the office's provider

**Claim:** The changelog as read on 2026-11-22 carries **no entry dated 2026-11-19**: its newest entries are **v2.3.2 (2026-11-18)** and **v2.3.1 (2026-11-18)**, before them v1.19.6 (2026-11-17), v2.3.0 (2026-11-13), v2.2.7 (2026-11-10) and v2.2.6 (2026-11-06). Two items in v2.3.2 bear on tokens: the system prompt of GPT-6.2 models was sent in the Responses `instructions` field, which those models do not cache, "so every step re-billed it as uncached input" — v2.3.2 sends it as a leading developer message on every Responses route (OpenAI API key and ChatGPT sign-in, GitHub Copilot, Zen, Azure, OpenRouter) "so it is cached from the second step on"; and the fix that `webfetch` structured output no longer repeats the `url` and `format` it was called with. The office runs v2.3.0 and has neither.

**Source:** https://opencode.ai/changelog (fetched 2026-11-22; entries dated 2026-11-18, 2026-11-17, 2026-11-13, 2026-11-10, 2026-11-06)

**Expected token effect:** Small, and one-sided on the office's active provider. The `webfetch` fix removes two duplicated fields from every webfetch call's structured output — that reaches the office directly, on every call, including this backfill's own six fetches. The prompt-caching fix is worth nothing measurable to the office unless its provider sits on the Responses route list, and `minimax-coding-plan` is not among the routes named; whether the MiniMax path bills the stable system prefix as cached or uncached on each step is **not established**, so the size of that prize is unknown. The office's measured saving stays where it was: rtk, 43.8% of baseline as read on 2026-11-22.

**Risk:**
- (a) Proposal only — no upgrade was performed and no configuration was changed.
- (b) An OpenCode upgrade must happen at a safe restart window, never mid-session, or every running subagent is aborted.
- (c) The office's provider is a coding plan whose billing shape is **not established** by the pricing pages — the arithmetic in Finding 4 describes a published per-token rate, not the office's bill.
- (d) "Nothing shipped on the 19th" is scoped to the changelog as read on 2026-11-22; a release published on the 22nd is outside this record's date by construction.

## Finding 4 — Every rate that decides this office's cost is on an undated page, so the 19th's unit cost is not established

**Claim:** MiniMax's pricing page as read on 2026-11-22 lists **MiniMax-M3.1-Flash at $0.15/M input, $0.60/M output, $0.015/M prompt-caching read**, MiniMax-M3 at "Permanent 50% off" $0.30 / $1.20 / $0.06 (≤512K input), and the per-request server tools `web_search` $0.01/request and MCP `API-vlm` $0.01/request. Ollama's pricing page as read on 2026-11-22 lists **`nemotron-3-super` at $0.015 / $0.015 / $0.60** — the office's second-preferred candidate — `minimax-m3.1-flash` at $0.15 / $0.015 / $0.60, and the $0 tier as "Pay as you go — Pay per token for every cloud model" with "No subscription, 3 concurrent requests" and no credits. **Neither page carries a date.** They establish what the rates are on 2026-11-22 and **cannot** establish what they were on 2026-11-19: for the 19th's unit cost the answer is **not established**, and the sources that fail are https://platform.minimax.io/docs/pricing/overview and https://ollama.com/pricing — both live price tables with no date and no version history.

**Source:** https://platform.minimax.io/docs/pricing/overview and https://ollama.com/pricing (both fetched 2026-11-22)

**Expected token effect:** If the rates as read on 2026-11-22 were also in force on the 19th — **not established** — then a day billed entirely as cached reads at the office's cap of 48,000,000 tokens costs $0.72 at MiniMax's $0.015/M, $7.20 if every token were input and $28.80 if every token were output. The same volume on Ollama's `nemotron-3-super` input rate of $0.015/M would cost $0.72 against MiniMax's $7.20 — ten times less on input, with output identical at $0.60/M. This is arithmetic on published rates and the office's cap, not on the office's measured volume: the 19th's own token count is **not established**, and the billing shape of `minimax-coding-plan` is not established either.

**Risk:**
- (a) Every Ollama number needs a purchased balance: the $0 tier is pay-per-token with no credits and no free models, so an unfunded account simply fails — the last recorded failure on `ollama-cloud/gpt-oss:20b` was exactly that ("Add usage credits or subscribe and save up to 66%"), and the current count is not established.
- (b) Funding Ollama, or moving the office's model, is a spend decision and a router decision for the owner; this record proposes nothing and changes nothing.
- (c) A rate published on a page that can change without notice cannot be audited after the fact — the office's own record has to carry the rate it read, which is why this file states the read date and the URL on every figure.
- (d) Console's free models remain gated on the owner's account, not on its price table.

## What the office should not do

- Do not read the absence of an upstream release on 19 November as a reason to upgrade or to change anything: nothing shipped, and the two-patch gap to v2.3.2 is unchanged from what the 18th recorded.
- Do not read rtk v1.2.1 as a new lever: it changes rtk's tracking and proxy internals, not the filters the office's 43.8% comes from. Do not install it without treating the tracking store's schema migration as a change to the measurement baseline.
- Do not read the 19th's deprecations as a reason to fund Ollama: the office's Ollama routes have no credits, and the free tier's exhaustion is an owner-account fact that a price table does not change.
- Do not route `minimax-coding-plan` through the caveman proxy — it must stay on the direct path.
- Do not change router policy, `opencode.jsonc`, budgets, skills or allow-lists from this task; this document is the only file written, and every finding above is a proposal.
