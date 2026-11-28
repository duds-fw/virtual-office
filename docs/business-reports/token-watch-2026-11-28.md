# Token optimisation watch — 2026-11-28

**Office**: Virtual Stockbroker Company · **Role**: it_infrastructure · **Mode**: docs-only, file tools only. No config, skill, router, budget, allow-list or agent was changed; no follow-up task created.

## Scope and inputs

Files read, and only these:

1. `docs/business-reports/token-watch-2026-11-27.md` — the previous watch, used as the open-item list.
2. `docs/token-optimisation-watch-2026-11-07.md` — format example only.
3. `AGENTS.md` — the office rules in force (present, 191 lines).

This run had **file tools only**: no shell, no network, no changelog, no provider pricing page. No external claim could be verified, and none is made. Anything below that is not quoted from one of those three files is either carried from 11-27 or taken from today's tick state summary, and is labelled as such.

## Carried over unchanged (from 2026-11-27, not re-derived)

- **C1 — live binary may no longer be 2.1.3.** `opencode`, `opencode2` and `opencode.bak-2.1.3` all sit in the binary dir while the host source tree is 2.3.0. The live binary's version is not verifiable offline. Status: open, unchanged.
- **C2 — `compaction.background` unpinned.** Schema exposes it, defaults to true, and the schema's own text says "a summary that is never used still costs tokens". Standing carry since 11-19. Status: open, unchanged.
- **C3 — duplicate instruction block lever closed.** `instructions` is `["AGENTS.md","README.md"]` and OpenCode stores instruction files by path. Do not carry this as a saving any more. Status: closed.
- **C4 — version gate.** `opencode --version` was the one check that would settle C1 and C2. Not run then, not runnable now. Status: open.
- **C5 — MiniMax M2.x retirement check** carried since 11-17/11-19; `minimax-coding-plan` stays direct, never via the caveman proxy. Status: open, not re-verifiable offline.

## New findings

**none.** The three files read today add no evidence beyond what 11-27 already recorded. `AGENTS.md` §Token discipline restates the cap as **1,000,000 paid tokens per role per local day** and repeats the rtk/caveman baseline; it introduces no new lever. Nothing here contradicts 11-27, and nothing here confirms it.

## Measurement gap

Today's tick state summary reports `token_budget_spent_today = 0`, `token_budget_total = 12,000,000`, and `token_spend_by_role` **empty** — while the office demonstrably ran, because the desk produced a 2026-11-28 snapshot. The meter reads zero, so **no saving this watch proposes can be quantified against a baseline**, and a zero reading is indistinguishable from a broken meter. Both C1 and C2 are therefore unbookable today regardless of merit: the instrument that would show their effect (`GET /api/agency/savings`, per `AGENTS.md` §API contract) is the one reporting nothing.

## Proposals (read-only — none applied)

1. **Pin `compaction.background: false`** (orchestrator config, one line) — saves the tokens of summaries written but never consumed, order of a few thousand each; costs latency, since a compaction then waits for the turn; still gated on C4. Not applied.
2. **Make the spend meter loud when empty** — a tick assertion that `token_spend_by_role` is non-empty on a tick that produced work; saves the cost of savings booked against a zero baseline; costs one server-side change plus review. Not applied.

**This report changes no config, router, budget or skill.** Both items above are proposals for a later, authorised change.

## Verdict

Nothing new is verifiable offline; the two live levers (C1, C2) are unchanged and still blocked by one `opencode --version` call, and neither can be measured until the zero-reading meter is shown to be real rather than broken.
