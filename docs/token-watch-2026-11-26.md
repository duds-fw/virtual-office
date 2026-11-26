# Token optimisation watch — 2026-11-26

Result (one line): One thing is worth adopting and it is upstream, not in the office — OpenCode shipped **v2.4.2 on 2026-11-26 itself**, which takes about **700 tokens of image/video tool definitions out of every request**, and the office's v2.3.0 is now five releases behind; rtk published nothing on the 26th and its stable tag has left the feed window, provider rates are unchanged, and the office's own spend, per-day rtk counters and per-candidate router health for 2026-11-26 are **not established**.

*Backfill written 2026-11-27: the daily watch kept booking for 2026-11-26 and the record itself was never written. Everything below was read on 2026-11-27, not measured on 2026-11-26. Quantities that only existed on the 26th are marked "not established" with the reason.*

## Current state of the office (measured 2026-11-27; facts read 2026-11-27 — backfill for 2026-11-26)

- OpenCode in production: **v2.3.0** (`/root/.opencode/bin/opencode`). Upstream's newest release is now **v2.4.2 (2026-11-26)**; v2.3.1 and v2.3.2 (2026-11-18), v2.4.0 and v2.4.1 (2026-11-23) are all newer too, so the office is **five releases and one minor version behind**. Active model `minimax-coding-plan/MiniMax-M3.1-Flash` (paid fallback).
- **14 free candidates**: `ollama-cloud/beam`, `ollama-cloud/gemma4:31b`, `ollama-cloud/gpt-oss:20b`, `ollama-cloud/gpt-oss:120b`, `ollama-cloud/nemotron-3-super`, `ollama-cloud/nemotron-3-ultra`, `pollinations/openai-fast`, `opencode/big-pickle`, `opencode/beam-free`, `opencode/glm-5.3-flash-free`, `opencode/deepseek-v4.1-flash-free`, `opencode/flint-40b-free`, `opencode/mimo-v2.6-flash-free`, `opencode/nemotron-3.5-lightning-free`.
- **Prefer order** (`config/model-policy.json`): `ollama-cloud/gpt-oss:20b` → `ollama-cloud/nemotron-3-super` → `pollinations/openai-fast` → paid `minimax-coding-plan/MiniMax-M3.1-Flash`.
- **Budget:** daily cap **48,000,000** tokens, per-role cap **4,000,000**. Spend on **2026-11-27** was **83,432 tokens (0.2% of cap)**, all of it `orchestrator_lead`. **The office's own token spend on 2026-11-26 is not established** — the spend ledger reports the current day only and keeps no per-day breakdown.
- **rtk global counter** (read 2026-11-27): **49,395 commands**, input **16.2M**, output **9.2M**, **7.1M tokens saved = 43.6% of baseline**, **1,606 oversized outputs excluded**, **114m56s** exec time, **avg 139ms** — up from 44,528 commands and 6.6M saved on 2026-11-22. rtk also reports *"No hook installed — run `rtk init -g`"*: the automatic hook is off, so all 7.1M saved comes from per-command use. **The per-day rtk counters for 2026-11-26 are not established** — the counter is global and cumulative, so today's reading covers all time, not the 26th.
- **caveman:** owns only the `openai`, `anthropic` and `opencode-go` proxy routes; `minimax-coding-plan` must stay on the direct API path (routing it through the caveman anthropic proxy broke auth). No caveman saving was measured today — **not established**.
- **Router failure handling** (model-router.js): failed candidate → 10-minute cooldown; transient failure (timeout, no response) parks only that candidate for 60 seconds; quota refusal exhausts every model of that provider; an unavailable model exhausts only that model; a failure of the office's own opencode CLI exhausts no candidate. **Per-candidate health for 2026-11-26 is not established** — it is held in memory by the router, not in a file.
- **Office git:** HEAD is commit `9ecfd68` (2026-11-22, "feat(agency): refuse a deliverable ref that does not resolve to a file"); there is no commit dated 2026-11-23, -24, -25 or -26, so the office's code and configuration were **unchanged on 2026-11-26**.
- **The number of requests the office issued on 2026-11-26 is not established** — no request counter survives the day.
- **2026-11-26 was a Thursday**, so Ollama's published off-peak window covers only part of that day.

## Finding 1 — OpenCode shipped v2.4.2 on 2026-11-26 itself, and it removes ~700 tokens from every request that carries the image tools

**Claim:**
- The changelog read on 2026-11-27 carries an entry dated **2026-11-26**: **v2.4.2 "GPT-6.2 System Prompt"** (#66297), with v2.4.1 and v2.4.0 dated 2026-11-23 and v2.3.2 and v2.3.1 dated 2026-11-18.
- v2.4.2's token-relevant line is under Core: "`generate_image` and `generate_video` run inside Code Mode instead of as top-level tools, so their definitions no longer add **about 700 tokens to every request**" (#66465).
- Its headline — GPT-6.2 Sol, Astra and the `gpt-latest` aliases now use a system prompt written for GPT-6.2 — does not apply to the office's active model: MiniMax-M3.1-Flash is served over a chat-completions route, not a Responses one.
- The office runs **v2.3.0**, so it carries none of v2.3.1, v2.3.2, v2.4.0, v2.4.1 or v2.4.2.

**Source:** https://opencode.ai/changelog (entry dated 2026-11-26; read 2026-11-27).

**Expected token effect:** **≈700 tokens per request, on input**, and only in sessions that expose the image/video tools — the office's agent sessions do expose an image-generation tool (present in the agent tool catalogue as `experimental_image_generate`).
- The office's per-day request count is **not established**, so the daily total cannot be sized from the token ledger; the arithmetic bounds it: at the measured 2026-11-27 spend of 83,432 tokens, 700 tokens per request is ~10% of the day's bill for every **12 requests issued** (700 × 12 = 8,400).
- For scale, rtk's whole lever is 7.1M saved over 49,395 commands ≈ **144 tokens per command**.

**Risk:**
- (a) Proposal only; nothing was installed, upgraded, restarted or configured.
- (b) Upgrade in a normal restart window, never mid-session — a restart aborts every running subagent.
- (c) The office must absorb the compatibility changes before it restarts on v2.4.2: the image tool is renamed `experimental_image_generate` → `generate_image` and **saved "always allow" approvals are not migrated**, so it asks again; Code Mode session tool paths move (`tools.opencode.session_rename`/`session_move` → `tools.opencode.session.rename`/`.move`); assistant parts are stored as their own rows (`experimental.part_rows: false` restores the old path); plugins that follow a version now update themselves. The web-fetch "always allow" grant now covers one site instead of every URL — a tightening, not a loosening.
- (d) The saving is bounded by how many requests the office actually makes; in a session that does not expose those tools it is zero.
- (e) The ~700-token figure is upstream's, not measured by the office.

## Finding 2 — The 2026-11-23 releases close two of the office's own input-token leaks: repeated `read`s and over-retained compaction history

**Claim:**
- v2.4.0 (2026-11-23) states "Reading far into a large file with `read`, or reading its tail, takes **far fewer reads**, which is much faster on remote workspaces" (#65611). The office reads large files through `rtk read`, the same tool path.
- v2.4.1 (2026-11-23) fixes "compaction retaining more recent history than `keep.tokens`, including when a single newest message already exceeds the allowance" (#65768) and "occasional **extra cache cost** in long goal sessions after a compaction" (#65788).
- v2.4.0 also stops the config reloading on every write under `.opencode`, and adds `experimental.model_speeds`, which exposes service tiers as remembered speeds.

**Source:** https://opencode.ai/changelog (entries dated 2026-11-23; read 2026-11-27).

**Expected token effect:** On input, per large-file read and per compacted session — fewer `read` round trips means the same bytes are not re-sent to the model, and `keep.tokens` being honoured means the post-compaction prompt is not larger than the allowance.
- The office's per-day read volume and per-session compaction count for 2026-11-26 are **not established** (no per-day rtk counter, no per-session log), so **no token number is claimed**; the direction is one way.
- The v2.4.1 cache fix lands on cached-read charges, not on token counts: MiniMax bills a cached read at $0.015/M against $0.15/M for uncached input.

**Risk:**
- (a) Proposal only; nothing was changed.
- (b) Upstream describes the `read` change qualitatively ("far fewer reads"), not as a token count — do not book a number for it.
- (c) v2.4.0 also moves the Code Mode tool paths and changes the storage write path (Finding 1's compatibility list).
- (d) Compaction is a per-session property: a session that never compacts gains nothing from the v2.4.1 fix.

## Finding 3 — rtk published nothing on 2026-11-26 and its stable tag has left the feed window; caveman has been silent since June

**Claim:**
- rtk's feed, read 2026-11-27, reports `<updated>2026-11-25T02:24:29Z</updated>` and its newest entry is **`dev-1.3.0-rc.678`** (2026-11-25T02:40:37Z, "feat(tracking): measure recall output by invocation"). All ten entries in the window are `dev-*` pre-release tags: rc.678, rc.677 and rc.676 (2026-11-25); rc.675 and rc.674 (2026-11-24); rc.673, rc.672, `dev-1.2.2-rc.671` and rc.670 (2026-11-23); `dev-1.2.2-rc.669` (2026-11-22). **No entry is dated 2026-11-26.**
- The stable release the 2026-11-22 record cited, **v1.2.1 (2026-11-19), is no longer in this window**, so **the current stable line is not established from this source** — do not book a stable version from today's fetch.
- The entries that touch the office's surface: rc.673 "fix(gain): mark the console-mode unsafe block for semgrep" (changes `rtk gain` output, which the office reads); rc.674 "fix(init): explain proxy Remote Control incompatibility" (touches `rtk init`, the standing hook proposal); rc.676 "fix: parse-failure tracking, Windows tee path, passthrough output loss" (#3339) and rc.678 — both in rtk's **tracking** layer, which is where the office's counters come from; rc.672 "feat: add infra filters for terraform, nix, ansible, and opentofu" adds filters the office has no use for.
- caveman's public feed is unchanged: newest release **v0.1.1** (2026-06-25T04:48:47Z), feed `<updated>` 2026-06-25T04:46:36Z, previous v0.1.0 (2026-04-26). **No entry is dated 2026-11-26**, and that repository's tool surface (`condense_git`, `condense_log`) is not the office's `caveman_compress` / `caveman_retrieve` / `caveman_toon_encode`.

**Source:** https://github.com/rtk-ai/rtk/releases.atom and https://github.com/standardbeagle/caveman-mcp/releases.atom (both read 2026-11-27).

**Expected token effect:** **Zero for the office today** — no release in the window changes the `grep`, `read`, `ls` or `git` filters the office wraps, and no stable release was published on the 26th.
- The office's measured lever is unchanged at 7.1M tokens saved over 49,395 commands ≈ **144 per command**; 1,606 oversized outputs (3.3% of commands) were excluded and their token volume is **not established**.
- The denominator matters: 7.1/16.2 = **43.8%** on the reported input figure, 7.1/25.4 = **28.0%** on input+output, while rtk reports 43.6% — quote the percentage with its basis.

**Risk:**
- (a) Pre-release tags only; the office's lever stays on whatever is installed.
- (b) The office's installed rtk version is **not established** — today's measurement gave counters and the missing hook, not a version — so even the hook fixes recorded on 2026-11-19 cannot be assumed present.
- (c) rc.678 and rc.676 change rtk's tracking layer, so a future `rtk gain` may not be comparable with today's 49,395-command figure.
- (d) The caveman check is best-effort, not proof: the office's caveman is likely a private or local build that this public repository does not represent.
- (e) `minimax-coding-plan` must stay on the direct API path; caveman owns only `openai`, `anthropic` and `opencode-go`.

## Finding 4 — Provider rates are unchanged; MiniMax's Priority tier is 1.5× standard, and Ollama's off-peak row covers only part of a Thursday

**Claim:**
- MiniMax's pricing overview, read 2026-11-27, still lists **MiniMax-M3.1-Flash at $0.15 input / $0.60 output / $0.015 cached read per M tokens**, and MiniMax-M3 (≤512K) at "Permanent 50% off" ~~$0.60~~ **$0.30** / ~~$2.40~~ **$1.20** / ~~$0.12~~ **$0.06** — dearer than M3.1-Flash on every tier, so M3 is not a cheaper default. The page now also publishes a **Priority** service tier at **1.5× standard** ($0.45 / $1.80 / $0.09 for M3 ≤512K).
- Server tools sit outside the office's token counters: `web_search` **$0.01/request** and MCP `API-vlm` **$0.01/request**.
- New billable surfaces the office's coding pipeline does not use: the video family (MiniMax-H3 at $0.13 per 4K second, H3-Image at $2.30 / $1.50 / $3.80 per M tokens, H3-Context-IR at $0.90 / $3.60), ASR at $0.38/hour and TTS at $60–$100 per M characters.
- Ollama's pricing page, read 2026-11-27, is unchanged in substance: the $0 tier is "Pay per token for every cloud model", no subscription, 3 concurrent requests (Pro $20/mo, Max $100/mo with 10 concurrent, Team $500/mo with $1,000 of shared credits). Office candidates still read `gpt-oss:20b` $0.07/$0.035/$0.30, `nemotron-3-super` **$0.015**/$0.015/$0.60, `nemotron-3-ultra` $0.10/$0.10/$3.00, `gpt-oss:120b` $0.15/$0.014/$0.60, `gemma4` $0.14/$0.05/$0.40, `beam` $0.125/$0.015/$0.40, `minimax-m3.1-flash` $0.15/$0.015/$0.60 (identical to first-party MiniMax), `mimo-v2.6-flash` $0.14/**$0.0028**/$0.28.
- Its off-peak line still reads "**Off-peak pricing apply outside 12:00 and 18:00 UTC on weekdays and all day on weekends**". 2026-11-26 was a **Thursday**, so on that published rule the off-peak window covered **18 of the day's 24 hours** — and the page carries no date, so **whether that tariff was in force on 2026-11-26 is not established**.
- Privacy is unchanged: "Prompt or response data is never logged or trained on", and Ollama requires "no logging, no training, and zero data retention policies in place" from its hosting partners.

**Source:** https://platform.minimax.io/docs/pricing/overview and https://ollama.com/pricing (both read 2026-11-27; neither page carries an entry dated 2026-11-26).

**Expected token effect:**
- The active model's price is unchanged, so the bill is unchanged: at the measured **2026-11-27** spend of 83,432 tokens, MiniMax-M3.1-Flash bills **$0.0125** if every token were input, **$0.0501** if every token were output, **$0.0013** if every token were a cached read. The split is **not established**, so the total lies in that band — and the 2026-11-26 figure is **not established at all**.
- Ollama's table is theoretical for the office: every `ollama-cloud/*` route needs purchased credits, and the free branch's ceiling is the office's entire bill.
- If the prefer order were changed as the 2026-11-22 record proposed (`nemotron-3-super` at $0.015/M input ahead of `gpt-oss:20b` at $0.07/M — a **4.7×** input-rate difference), it would be worth 0.083432M × ($0.07 − $0.015) = **$0.0046 a day**. Cents, because the office is at 0.2% of cap; the leverage is a funded free branch making paid the fallback, not the default.

**Risk:**
- (a) Do not book Ollama's off-peak tariff for 2026-11-26: the page is undated, a Thursday is only partly off-peak, and every Ollama route needs a purchased balance the office does not have.
- (b) Do not set `service_tier: priority` — 1.5× standard for no token saving.
- (c) The MiniMax video, image and audio prices are new surfaces; if the office's media work is ever pointed at MiniMax it bills on a different table. Today it does not use them.
- (d) The `minimax-coding-plan` billing shape is **not established** by published per-token rates, and its per-request server tools sit outside the office's token counters.
- (e) Changing the prefer order is a router-policy change — not proposed and not made here.

## Finding 5 — Console's free set churned again: LongCat is gone, Seaglass Alpha Free is in, and the office's Zen-side list is stale — but the free branch still saves nothing

**Claim:**
- The Console free list read on 2026-11-27 holds **12 models**, all Free/Free/Free: Big Pickle, Tidepool Alpha Free, **Seaglass Alpha Free**, Iceman Free, DeepSeek V4.1 Flash Free, Beam Free, Flint 40B Free, Hy4 flash Free, MiMo-V2.6-Flash Free, Nemotron 3.5 Lightning Free, Nemotron 3.5 Super VL Free and Jev 1.13 Free.
- Against the 2026-11-22 record's list, **LongCat 2.5 Free is no longer offered and Seaglass Alpha Free is new**; the deprecated table's newest row is now **LongCat-2.0, November 22, 2026** (the 2026-11-22 record's newest deprecations were GLM 5.2 and GLM 5.1, November 19). Whether the LongCat-2.0 row is the same model as the retired free entry "LongCat 2.5 Free" is **not established**, so the exact date the free LongCat left the list is **not established** either.
- `opencode/glm-5.3-flash-free` — one of the office's 14 — is still gone (deprecated November 18, 2026), so **6 of the office's 7 Zen-side candidates remain and one is dead**.
- New paid rows: Jev 1.14 at $0.042 input / Free output and Gemini Decision 1 at $0.10 input / Free output — decision models, not coding models.
- The privacy exceptions keep the same shape and now list Seaglass Alpha Free: Big Pickle, Tidepool Alpha Free, Seaglass Alpha Free, Iceman Free and Flint 40B Free (30 days) may retain and use data to improve the model; the two Nemotron free endpoints are trial-use-only; Beam retains 30 days; zero-retention are DeepSeek V4.1 Flash Free, Hy4 flash Free and Jev 1.13 Free.

**Source:** https://opencode.ai/docs/zen/ (free-models section, pricing table, deprecated-models table and Privacy; read 2026-11-27 — the page carries no entry dated 2026-11-26, and its only dated rows are the deprecation table).

**Expected token effect:** **Zero today.** A free Console route would bill the office's whole day at $0, but the free tier is exhausted account-wide and the owner decided to stay on the paid fallback, so the free branch saved nothing on 2026-11-26 and saves nothing now. The office's 2026-11-26 token volume is **not established**, so the counterfactual cannot be sized either; the real value of the churn is knowing which model answers, not what the office spends.

**Risk:**
- (a) The free set churns without notice — five deprecations now sit in one table dated 17, 18, 19 and 22 November, so a free branch needs periodic re-checking, not a one-time write.
- (b) Privacy: client work must not route to the retaining models, and the new Seaglass Alpha Free is on the retaining list.
- (c) The free models are "for a limited time"; what was on offer on 2026-11-26 specifically is **not established** from an undated list and a table that records only removals.
- (d) Re-opening the free-tier decision is the owner's call; the standing answer remains the paid fallback.
- (e) Proposal only — the candidate list is router policy and is unchanged.

## Finding 6 — The router's failure semantics decide where the day's tokens bill, and the day's own quantities are not established

**Claim:**
- The router (model-router.js + `config/model-policy.json`, read 2026-11-27) applies a 10-minute cooldown for a failed candidate, a 60-second candidate-only park for a transient failure (timeout, no response), provider-wide exhaustion on a quota refusal, model-only exhaustion when a model is unavailable, and no exhaustion when the office's own opencode CLI fails.
- The quota rule governs the billing path: the office's `ollama-cloud/*` candidates fail for want of credits — a quota refusal — so every Ollama model leaves the ladder in one event and traffic lands on the paid fallback, where the 10-minute cooldown exceeds any single office work unit.
- The office's git history shows HEAD at `9ecfd68` (2026-11-22) and no commit dated 2026-11-23, -24, -25 or -26, so the office's code and configuration were unchanged on 2026-11-26 and the semantics above are the semantics that ran that day.

**Source:** office measurement of model-router.js, `config/model-policy.json` and the office's git history, read 2026-11-27 (the office's own code; no external URL).

**Expected token effect:**
- The paid fallback bills every token the office spends, so that day's routing decided that day's bill — and **the day's bill is not established**: the spend ledger reports the current day only and keeps no per-day breakdown. The same holds for the per-day rtk counters (global and cumulative) and for per-candidate router health (in memory, not in a file).
- What is established is the 2026-11-27 position: **83,432 tokens, 0.2% of the 48,000,000 daily cap**, all of it `orchestrator_lead` against a 4,000,000 per-role cap.

**Risk:**
- (a) Never guess a per-day number from a cumulative counter — that is how a record comes to state a figure that was never measured.
- (b) Provider-wide exhaustion on a quota refusal removes six candidates at once, so the ladder's redundancy is narrower than 14 suggests.
- (c) Per-candidate failure counts for 2026-11-26 are **not established**; `pollinations/openai-fast`, third in the prefer order, has unknown health.
- (d) No router, allow-list, budget or policy change is proposed or made.

## What the office should not do

- Do not restart OpenCode mid-session to take v2.4.0/v2.4.1/v2.4.2; schedule a normal restart window.
- Do not expect the image tool's saved "always allow" approvals to survive the upgrade — v2.4.2 does not migrate them, so budget one re-approval.
- Do not install the global rtk hook (`rtk init -g`) from a watch task; it changes host shell behaviour for every command, and the office's installed rtk version is not established.
- Do not route `minimax-coding-plan` through the caveman proxy; it stays on the direct path.
- Do not set `service_tier: priority` on MiniMax — 1.5× standard for no token saving.
- Do not book Ollama's off-peak tariff for 2026-11-26: the page is undated, a Thursday is only partly off-peak, and every Ollama route needs a purchased balance.
- Do not quote rtk's 43.6% without its basis (43.8% on the 16.2M input figure; 28.0% on 25.4M input+output).
- Do not treat the Console free list as what was on offer on 2026-11-26; the list is undated and the deprecation table records only removals.
- Do not quote a per-day office spend, rtk saving or candidate failure count for 2026-11-26 from a cumulative or in-memory source.
- Do not change router policy, `opencode.jsonc`, `config/model-policy.json`, budgets, skills, allow-lists or code from this task; this document is the only file written, and every finding above is a proposal.
