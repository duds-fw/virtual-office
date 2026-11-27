# Token Optimisation Watch — 2026-11-27

**Office**: Virtual Stockbroker Company · **Role**: it_infrastructure · **Scope**: docs-only, file tools only (read/grep/glob/write). No config, skill, autonomy budget, router policy, allow-list or agent was changed; no follow-up task created.

## Research availability

This tick had **no network and no shell**: the upstream changelog, provider pricing pages, release trackers and rtk/caveman release notes were unreachable. Every claim below is grounded in a file on this host; where a fact could not be read offline it says so. The frontier recorded on 2026-11-26 (`opencode.ai/changelog` v2.4.1, 2026-11-23) is **not verifiable today** — nothing here contradicts it, and nothing here confirms it.

## Verdict

Two file-grounded findings. One of them — pinning `compaction.background` — is actionable today, subject to one version check, and it is a standing carry the watch list has been deferring since 2026-11-17. The other is a premise correction: the office is very likely **not** running the v2.1.3 build that every watch since 11-19 has assumed, which moves several "pending on upgrade" items into "already live or irrelevant". No new upstream lever is verifiable offline.

## Findings (proposals, not changes)

**1. The live OpenCode binary is no longer the 2.1.3 build the watch list assumes.**
- *Claim*: `/root/.opencode/bin/` holds `opencode`, `opencode2` **and** `opencode.bak-2.1.3` — the 2.1.3 binary was replaced by a newer one. The office spawns that binary (`server.js:24`, `model-router.js:18`, `tools/probe_models.js:8`). The host carries the OpenCode source tree at **2.3.0** (`/home/opencode/opencode/package.json:5`; its `CHANGELOG.md:5` tops out at v2.3.0, 2026-11-13). The live binary's exact version is **not verifiable offline** — it is a compiled binary and no version file records it.
- *Source*: `/root/.opencode/bin/` (listing), `/home/opencode/opencode/package.json:5`, `/home/opencode/opencode/CHANGELOG.md:5`, `/home/stocks/virtual-office/server.js:24`.
- *Expected token effect*: if the live binary is ≥ v2.3.0, the three v2.3.0 fixes the office has deferred since 2026-11-14 as "ships on upgrade only" (Code Mode `write`/`edit` → string result, `patch` → empty result, `skill` → dir+content; head-preserving tool-output truncation) are **already in the office's context path**, not pending. Magnitude: per-call and small; **I cannot estimate it from files** — the instrument is the office's own ledger (`GET /api/agency/savings`), which this tick did not call.
- *Risk*: if the live binary is in fact still 2.1.3, there is nothing to adopt and finding 2 is premature. Booking a saving the ledger does not show corrupts the ledger (the 11-14 report's own warning). Verification, not run here: `opencode --version`.

**2. `compaction.background` exists, defaults to true, and the office does not pin it — proposal: pin it false (orchestrator-only, one line).**
- *Claim*: the installed schema exposes `compaction.background` — *"Write the summary in the background as the session nears automatic compaction, so it does not wait for one (default: true). **A summary that is never used still costs tokens.**"* (`packages/schema/src/config/compaction.ts:18-21`). The office's live config sets only `auto`, `keep.tokens` (50000) and `buffer` (20000) (`/root/.config/opencode/opencode.jsonc:355-361`), so background compaction sits at its default. This is the standing carry from `token-watch-2026-11-19.md`, restated on 11-20/11-21/11-22/11-26 and deferred on the premise of "leaving v2.1.3".
- *Source*: as quoted above; carried from `/home/stocks/virtual-office/docs/business-reports/token-watch-2026-11-19.md:27`.
- *Expected token effect*: one summary **written but never consumed** (session ends, or compacts for another reason first) per compaction event — order of a few thousand tokens each, no local counter exists to quantify it. Honest bound: near zero if sessions rarely compact, non-trivial for long role ticks that reach `keep.tokens` 50000.
- *Risk*: low, and it is a trade the schema's default deliberately makes: with `background: false` a compaction waits for the turn instead of being prepared ahead, trading latency for tokens. Only meaningful if the live binary is ≥ v2.3.1 (finding 1). Proposal only — no config file was touched.

**3. The standing "duplicate instruction block" lever is closed — stop carrying it.**
- *Claim*: the live config's `instructions` array is now `["AGENTS.md", "README.md"]` (`/root/.config/opencode/opencode.jsonc:351-354`); the stale absolute entries (`/root/AGENTS.md`, `/home/opencode/virtual-office/AGENTS.md`) that the 11-19/11-22 watches cited at lines 364-365 are gone, and the stale file itself still exists on disk (`/root/AGENTS.md:49` still says "2M/day"). The installed OpenCode stores instruction files in a **Map keyed by path** (`packages/core/src/instruction-discovery.ts:65`) and resolves relative entries by walking up from the session location to the project root (`packages/core/src/config/plugin/instruction.ts:96-117`), so a file reached from two sources is stored once.
- *Expected token effect*: the ≈3.5k input tokens/turn the 11-19 report measured for the double injection is no longer injected — **realised, not future**. No further saving is claimed.
- *Risk*: no change proposed. Caveat for whoever edits next: office sessions are created with cwd `/home/opencode` (`model-router.js:312`, `server.js:1371`, `server.js:1743`), so the relative `AGENTS.md` entry resolves upward from there, not from `/home/stocks/virtual-office` — *which* instruction files a role actually receives must be confirmed live before any saving is booked. `/root/AGENTS.md` can be re-referenced by a future edit; deleting the stale file is the safer end state.

## Checked, no proposal

- **Compression tooling**: `/root/.caveman/modules.lock.json` shows every module `asked == installed` at `bin-v4.0.1` — nothing newer locally and no pending upgrade; `/root/.caveman/cache-warm-gaps.json` is `{"classes":{}}` — no recorded prompt-cache warming gaps. The rtk + caveman baseline stands; no local compressor beats it on this workload.
- **MCP catalog**: the `rea` server is registered and enabled (`opencode.jsonc:340-348`) with a large tool surface, but under Code Mode the per-turn cost is the namespace line plus the server's own instructions (`packages/core/src/mcp/instructions.ts:17-29`), not one description per tool — no proposal.
- **Provider pricing / quota / rate limits**: no file on this host records a change, and MiniMax coding-plan terms are **not verifiable offline**; free-first routing (D11) and the paid-token budget stand unchanged.

## Watch

Run `opencode --version` (one command, no restart) before acting on findings 1 and 2. If it is ≥ v2.3.1, the background-compaction pin is actionable now rather than on upgrade; if it is < v2.3.1, the key is ignored and the pin is premature. The MiniMax M2.x retirement check (carried from 11-17/11-19) is not re-verifiable offline; `minimax-coding-plan` stays direct, never via the caveman proxy.

## Evidence

Read today: `token-watch-2026-11-26.md`, `-11-22.md`, `-11-19.md`, `docs/token-watch-2026-11-25.md`, `-11-24.md`, `-11-23.md`, `docs/office-tasks/iti-token-watch-task-211h1c.md`, `AGENTS.md`, `AUTOPILOT_TICK_CHECKPOINT.md`, `/root/.config/opencode/opencode.jsonc` (instructions, compaction, MCP blocks), `/root/AGENTS.md`, `/root/.caveman/modules.lock.json`, `/root/.caveman/cache-warm-gaps.json`, `/root/.opencode/` listing, `/home/opencode/opencode/package.json`, `CHANGELOG.md`, `packages/schema/src/config/compaction.ts`, `packages/core/src/config/plugin/instruction.ts`, `packages/core/src/instruction-discovery.ts`, `packages/core/src/mcp/instructions.ts`, `server.js`, `model-router.js`. No shell command, no network call and no file other than this report was touched.
