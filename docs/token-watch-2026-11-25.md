# Token optimisation watch — 2026-11-25

Result (one line): One thing is worth adopting, and it landed the day after the watch day — upstream OpenCode is now **v2.4.2 (2026-11-26)**, whose Code Mode change stops the image and video tool definitions adding "about 700 tokens to every request"; rtk published three pre-release tags on 2026-11-25; Ollama's off-peak tariff prices two models the office does not carry; the office's own spend, rtk counters and router health for 2026-11-25 are not established.

*Backfill written 2026-11-27 for the watch of 2026-11-25: every source below was read on 2026-11-27, not measured on 2026-11-25. Quantities that existed only on the 25th are marked "not established" with the reason.*

## Current state of the office (measured 2026-11-27; facts read 2026-11-27 — backfill for 2026-11-25)

- **OpenCode in production: v2.3.0** (`/root/.opencode/bin/opencode`); active model `minimax-coding-plan/MiniMax-M3.1-Flash` (paid fallback). Upstream's newest release read on 2026-11-27 is **v2.4.2 (2026-11-26)**; on the watch day it was **v2.4.1 (2026-11-23)**; the changelog has **no entry dated 2026-11-25**. The office's version *on* 2026-11-25 is **not established** — the binary is outside the repository.
- **14 free candidates**: `ollama-cloud/beam`, `ollama-cloud/gemma4:31b`, `ollama-cloud/gpt-oss:20b`, `ollama-cloud/gpt-oss:120b`, `ollama-cloud/nemotron-3-super`, `ollama-cloud/nemotron-3-ultra`, `pollinations/openai-fast`, `opencode/big-pickle`, `opencode/beam-free`, `opencode/glm-5.3-flash-free`, `opencode/deepseek-v4.1-flash-free`, `opencode/flint-40b-free`, `opencode/mimo-v2.6-flash-free`, `opencode/nemotron-3.5-lightning-free`.
- **Prefer order** (`config/model-policy.json`): `ollama-cloud/gpt-oss:20b` → `ollama-cloud/nemotron-3-super` → `pollinations/openai-fast` → paid `minimax-coding-plan/MiniMax-M3.1-Flash`.
- **Budget:** daily cap **48,000,000** tokens, per-role cap **4,000,000**; spend on 2026-11-27 was **83,432 tokens (0.2% of cap)**, all `orchestrator_lead`. The office's spend on **2026-11-25 is not established** — the ledger reports the current day only.
- **rtk global counter** (read 2026-11-27): 49,395 commands, input 16.2M, output 9.2M, **7.1M tokens saved = 43.6% of baseline**, 1,606 oversized outputs excluded, 114m56s exec time, avg 139ms; rtk reports *"No hook installed — run `rtk init -g`"*, so all 7.1M comes from per-command use. The per-day rtk counters for 2026-11-25 are **not established** — the counter is global and cumulative.
- **caveman:** owns only the `openai`, `anthropic` and `opencode-go` proxy routes; `minimax-coding-plan` stays on the direct API path (the caveman anthropic proxy broke auth). No caveman saving was measured today — **not established**.
- **Router failure semantics** (`model-router.js`): failed candidate → 10-minute cooldown; transient failure parks only that candidate for 60 seconds; quota refusal exhausts every model of that provider; an unavailable model exhausts only that model; a failure of the office's own opencode CLI exhausts no candidate. Per-candidate health is in memory, so the **2026-11-25 failure counts are not established**.
- **Office git:** HEAD `9ecfd68` (2026-11-22); no commit dated 2026-11-23, -24, -25 or -26, so the office's code and configuration were unchanged on 2026-11-25.
- **2026-11-25 was a Wednesday.** Ollama's off-peak tariff therefore covers only part of that day, and its page carries no date, so whether it was in force that day is **not established**.

## Finding 1 — The one adoptable change landed on 2026-11-26, a day after the watch day

**Claim:**
- The changelog read on 2026-11-27 shows **v2.4.2 (2026-11-26)**, **v2.4.1 (2026-11-23)**, **v2.4.0 (2026-11-23)**, then v2.3.2 and v2.3.1 (2026-11-18). **No entry is dated 2026-11-25** — nothing shipped on the watch day. The office runs **v2.3.0**, five releases behind, so the standing proposal's target ("v2.3.1/v2.3.2") is overtaken: as of 2026-11-25 the target was v2.4.1, and read today it is v2.4.2.
- The token-relevant line is v2.4.2's: *"`generate_image` and `generate_video` run inside Code Mode instead of as top-level tools, so their definitions no longer add about 700 tokens to every request."* The office's v2.3.0 exposes `experimental_image_generate` as a top-level tool and pays that on every request.
- v2.4.1 also cut context (compaction retaining more history than `keep.tokens`; extra cache cost after a compaction) and v2.4.2 stopped Plan mode re-adding its reminder after every compaction — repeated input, unquantified. Two v2.4.0 upgrade notes touch the office: `experimental_image_generate` → `generate_image` (permission rules map, **saved "always allow" approvals do not**) and Code Mode session tool paths moved to `tools.opencode.session.rename` / `.move`.
**Source:** https://opencode.ai/changelog (read 2026-11-27; entries dated 2026-11-26, 2026-11-23 and 2026-11-18 — none dated 2026-11-25).
**Expected token effect:**
- **About 700 input tokens per request**, basis: input only — the tool definitions are request-body input and the saving is the same on every provider route. It is the first upstream entry in the gap that states a per-request number. The office's request count for 2026-11-25 is **not established** (the day's spend is a token count; rtk's 49,395 are commands, not requests), so the saving sizes as 700 × requests and cannot be reduced to a figure for the 25th.
- The compaction fixes cut input and cached-read tokens after a compaction: direction established, magnitude not.
**Risk:**
- (a) Proposal only; nothing was installed, upgraded or configured by this task.
- (b) Upgrade in a normal restart window, never mid-session, or running subagents abort.
- (c) The rename and the path move break office scripts and saved permissions: check any office call of `tools.opencode.session_move` / `session_rename`, and expect the image tool's approvals to be re-asked once.
- (d) v2.4.0 also brings automations, a built-in desktop browser and a new TUI theme — a wider surface than the v2.3.x hop, so it needs a window of its own.

## Finding 2 — rtk published three tags on 2026-11-25; two change the store the office's savings figure comes from

**Claim:**
- The feed read on 2026-11-27 carries **three entries dated 2026-11-25**, all `dev-*`: `dev-1.3.0-rc.678` (2026-11-25T02:40:37Z, *"feat(tracking): measure recall output by invocation"*), `rc.677` (02:03:59Z, *"fix(pnpm): keep the failure reason when pnpm reports it on stdout"*) and `rc.676` (01:20:53Z, *"fix: parse-failure tracking, Windows tee path, passthrough output loss"* #3339); the feed's `<updated>` is 2026-11-25T02:24:29Z.
- The 1.2.x dev line ended at `rc.671` (2026-11-23) and the 1.3.0-rc line opened the same day (`rc.672`). No stable release appears in the feed's ten newest entries, so **whether the stable line moved past v1.2.1 (2026-11-19) is not established** here.
- rc.678 and rc.676 both touch rtk's tracking store — the store the office's counters come from — so "7.1M saved = 43.6%" is a version-specific number, not a constant.
- caveman's feed is unchanged: newest release `v0.1.1` (2026-06-25T04:48:47Z), feed `<updated>` 2026-06-25T04:46:36Z — **no entry dated 2026-11-25**, none at all since June.
**Source:** https://github.com/rtk-ai/rtk/releases.atom and https://github.com/standardbeagle/caveman-mcp/releases.atom (both read 2026-11-27).
**Expected token effect:**
- Zero from the 25th's three tags: none touches the `grep`, `read`, `ls` or `git` filters the office relies on — one is a pnpm failure-reason fix, one changes how recall output is measured, one fixes tracking and output loss.
- The measured lever read on 2026-11-27: **7.1M saved over 49,395 commands ≈ 144 per command**. Quote the percentage with its basis: 7.1 ÷ 16.2 = **43.8%** on the 16.2M input figure, 7.1 ÷ 25.4 = **28.0%** on input+output, while rtk reports 43.6%.
- Since the 2026-11-22 read (44,528 commands, 6.6M saved) the counter moved ≈4,867 commands and ≈0.5M saved, ≈103 per command over an interval spanning 2026-11-23 to 2026-11-27 that **cannot be split per day** — the 25th's share is **not established**.
**Risk:**
- (a) Pre-release tags on a `dev-*` channel; the office stays on the stable line, and its installed rtk version is **not established** by any source read here.
- (b) Because upstream is changing how output is attributed, a later `rtk gain` may not be comparable with 43.6% — quote the figure with its read date.
- (c) `rtk init -g` changes host shell behaviour for every command: an owner-level environment change, not a watch task's call. The caveman check is best-effort — this public repo's surface (`condense_git`, `condense_log`) differs from the office's `caveman_compress` / `caveman_retrieve` / `caveman_toon_encode`.

## Finding 3 — Ollama's off-peak tariff prices two models the office does not carry

**Claim:**
- The page read on 2026-11-27 says: *"Off-peak pricing apply outside 12:00 and 18:00 UTC on weekdays and all day on weekends"*. **2026-11-25 was a Wednesday**, so on the published rule the tariff reaches 18 of the 24 hours and leaves 12:00–18:00 UTC at peak; the page carries no date, so **whether it was in force on 2026-11-25 is not established**.
- It does not matter for the office: the only off-peak rows are `deepseek-v4.1-flash` ($0.15/$0.003/$0.60 against $0.30/$0.006/$1.20) and `deepseek-v4-pro` ($0.66/$0.022/$1.98 against $1.32/$0.044/$3.96), and **neither is one of the office's six `ollama-cloud/*` candidates**. The weekday question is worth zero tokens here.
- The office's own rows are unchanged since the 2026-11-22 read (input/cached/output, $ per M): `gpt-oss:20b` $0.07/$0.035/$0.30, `nemotron-3-super` **$0.015**/$0.015/$0.60, `nemotron-3-ultra` $0.10/$0.10/$3.00, `gpt-oss:120b` $0.15/$0.014/$0.60, `gemma4` $0.14/$0.05/$0.40, `beam` $0.125/$0.015/$0.40.
- The tiers changed shape: **Pro $20/mo with $60/mo credits**, **Max $100/mo with $300/mo** and 10 concurrent requests, Team $500/mo with $1,000 shared credits and now "Early access"; the $0 tier is still pay-per-token, no subscription, 3 concurrent.
**Source:** https://ollama.com/pricing (model pricing table, plan tiers, "Privacy", read 2026-11-27).
**Expected token effect:**
- Conditional on the branch being funded *and* healthy — neither established today. `nemotron-3-super`'s $0.015/M input is 4.7× below `gpt-oss:20b`'s $0.07/M and 10× below MiniMax's $0.15/M, and it is already the office's **second** prefer-order candidate; moving it first is worth 0.083432M × ($0.07 − $0.015) = **$0.0046/day** at today's volume, basis: input only. On cached read `gpt-oss:20b`'s $0.035 is dearer than `nemotron-3-super`'s $0.015, so the ordering holds on both.
- The size of the prize: 83,432 tokens on 2026-11-27 cost **$0.0125 all-input / $0.0501 all-output / $0.0013 all-cached-read** at MiniMax's published rates; even a cap-hitting day (48,000,000) is $7.20 / $28.80 / $0.72. The free branch's value is which model answers, not what the office spends.
**Risk:**
- (a) Funding Ollama is an owner spend decision; no account was funded and no route changed.
- (b) The branch's health is **not established**: router health lives in memory, and the last recorded state (2026-11-18) had `ollama-cloud/gpt-oss:20b` healthy=false with 224 failures, "Add usage credits or subscribe and save up to 66%".
- (c) Off-peak is a wall-clock property, not an office behaviour — and it prices no office candidate. Ollama's zero-retention commitment covers Ollama-routed traffic only; a privacy-hardened ladder is an owner decision.

## Finding 4 — The Console free set churned again, and one of the office's 14 is on neither the free list nor the price table

**Claim:**
- The Console page read on 2026-11-27 lists **12 free models**, all Free for input, output and cached read: Big Pickle, Tidepool Alpha Free, **Seaglass Alpha Free**, Iceman Free, DeepSeek V4.1 Flash Free, Beam Free, Flint 40B Free, Hy4 flash Free, MiMo-V2.6-Flash Free, Nemotron 3.5 Lightning Free, Nemotron 3.5 Super VL Free, Jev 1.13 Free.
- **No LongCat model is on the free list**, and the deprecated table's newest entry is **LongCat-2.0 — November 22, 2026**, ahead of GLM 5.2 and GLM 5.1 (November 19, 2026). No entry on the page is dated 2026-11-25.
- `opencode/glm-5.3-flash-free`, one of the office's 14, is in neither the free list nor the pricing table, and the 2026-11-18 deprecation the 2026-11-22 record cited for it is **no longer on the page** — so its deprecation date is **not established** from this read; its absence from the price table is established.
- Privacy: Seaglass Alpha Free joins Big Pickle, Tidepool Alpha, Iceman and Flint 40B in retaining data to improve the model (Flint 30 days); Beam retains 30 days and is geo-restricted; the Nemotron endpoints are trial-use-only. Zero-retention: DeepSeek V4.1 Flash Free, Hy4 flash Free, MiMo-V2.6-Flash Free.
**Source:** https://opencode.ai/docs/zen/ (free-models section, pricing table, deprecated-models table, "Privacy", read 2026-11-27).
**Expected token effect:**
- Zero by itself. A free route would bill the day at $0, but the office's 2026-11-25 volume is **not established**, the free tier is exhausted account-wide (`dec_e6i6m`) and the office stands on the paid fallback — the free branch saved nothing on the 25th and saves nothing now.
- The cost of a stale ladder is a dead rung, not a bill: with `opencode/glm-5.3-flash-free` off both tables, "14 candidates" are 14 names and fewer live routes.
**Risk:**
- (a) The free set churns without notice — deprecations dated 17, 18, 19 and 22 November sit in one table — so a free branch needs periodic re-checking, not a one-time write.
- (b) Retaining free models must not carry client work; only the zero-retention three are safe for that.
- (c) `dec_e6i6m` stands: re-opening the free tier is the owner's call, and the candidate list is router policy, unchanged by this task.

## Finding 5 — The router's failure semantics decide where the tokens bill, and the office's own 2026-11-25 numbers are not reconstructable

**Claim:**
- The router (`model-router.js` + `config/model-policy.json`, read 2026-11-27) applies a 10-minute cooldown for a failed candidate, a 60-second candidate-only park for a transient failure (timeout, no response), provider-wide exhaustion on a quota refusal, model-only exhaustion when a model is unavailable, and no exhaustion when the office's own opencode CLI fails.
- The quota rule governs the billing path: the office's `ollama-cloud/*` candidates failed for want of credits in the last recorded state — a quota refusal — so every Ollama model leaves the ladder in one event and traffic lands on the paid fallback.
- MiniMax's rates read on 2026-11-27: **M3.1-Flash $0.15 / $0.60 / $0.015** (input / output / caching read); M3 ≤512k is still "Permanent 50% off" $0.30/$1.20/$0.06, dearer on every tier. `web_search` and MCP API-vlm bill $0.01 per request, outside the office's token counters. The page carries no dates, so **whether these rates held on 2026-11-25 is not established**.
- The office's git history shows HEAD `9ecfd68` (2026-11-22) and no commit dated 2026-11-23 to -26: the code and configuration on the 25th were the code measured today.
**Source:** office measurement of `model-router.js` and `config/model-policy.json`, read 2026-11-27 (the office's own code; no external URL); rates https://platform.minimax.io/docs/pricing/overview (read 2026-11-27).
**Expected token effect:**
- The office's own spend on 2026-11-25 is **not established**: the ledger reports the current day only and keeps no per-day breakdown; the same holds for the per-day rtk counters and for per-candidate router health (in memory, not in a file). No figure for the 25th is guessed here.
- The 10-minute cooldown exceeds any single office work unit, so one quota refusal parks the free branch for the rest of that unit — expensive in share terms even when the amount is under six cents.
- One lever needs no vendor: the office's own standing instructions are re-sent on every request, MiniMax prices them as input at $0.15/M, and its ratio is "approximately 750 English words consume 1000 tokens". Their token weight is **not established** here, but shortening them saves input tokens on every request.
**Risk:**
- (a) No router, allow-list, budget or policy change is proposed or made; this document is the only file written.
- (b) The `minimax-coding-plan` billing shape is **not established** by published per-token rates; the office's own counter, not the rate card, is the authority on what it pays.
- (c) The office's per-day history is not reconstructable from the files a watch may read, so a backfill can state the rules but not the traffic — the honest limit of this record.

## What the office should not do

- Do not read 2026-11-25 as a quiet day: nothing shipped, but the office was five releases behind and the upgrade proposal it carried is out of date — re-target it at the current stable (v2.4.2 as read on 2026-11-27), in a normal restart window, never mid-session.
- Do not take "about 700 tokens per request" as a money saving without a request count: it is 700 **input** tokens × requests, and the office's request count is not established.
- Do not book Ollama's off-peak tariff for a weekday: the page is undated, and its off-peak rows price two models the office does not carry.
- Do not quote rtk's 43.6% without its basis (43.8% on 16.2M input; 28.0% on 25.4M input+output), its read date and its rtk version — upstream is changing the tracking store.
- Do not quote the Console free set as the 25th's offer: the page is undated, its newest deprecation is 2026-11-22, and `opencode/glm-5.3-flash-free` is on neither the free list nor the price table.
- Do not route `minimax-coding-plan` through the caveman proxy; it stays on the direct API path (caveman owns only `openai`, `anthropic` and `opencode-go`).
- Do not install the global rtk hook (`rtk init -g`) from a watch task, and do not fund a provider or re-open the free tier: both are owner decisions.
- Do not change `opencode.jsonc`, `config/model-policy.json`, budgets, skills, allow-lists, router code or state from this task; this document is the only file written.
