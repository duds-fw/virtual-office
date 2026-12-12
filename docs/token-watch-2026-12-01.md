<!-- office:board-history-record -->
# Token optimisation watch — 2026-12-01

Result (one line): rtk shipped its first stable release since 2026-11-19 (`v1.3.0`, 2026-11-30), but its new features are infrastructure-output filters and recall tracking — not a context or token reduction on this office's JavaScript workload — while OpenCode is unchanged at `v2.4.3`, so nothing measured today justifies a change and this document proposes none.

*Every finding below is a proposal. This document changes no configuration, code, policy or budget — it is the only file written.*

*No shell command was run for this tick. The release measurements are read-only HTTPS reads of the vendor APIs; the board figures are the server's own tick summary. Nothing is reported as passed without a supplied result.*

## Current state (2026-12-01, figures supplied by the server for this tick)

- **Task:** `task_y9k4t8`, `token-watch:2026-12-01`; owner `iti`, role `it_infrastructure`, deliverable kind `doc`.
- **Office spend today: 80,212 tokens** of the **48,000,000** daily cap; per-role budget **4,000,000**; the only role spend shown is `orchestrator_lead` at **80,212**.
- **Token collections today: 19 attempted, 0 failed.**
- **SOP consistency: 307 passed, 0 failed.**
- **Service drift:** "moved, serving code unchanged (serving db77d75, tree c944c13; 12 other file(s) changed)". Quoted verbatim; no reconciliation was performed here.
- **Board:** 1 open sprint task ("Shift proof isolation sprint"), 0 blocked, 0 escalations, 0 backlog waiting for capacity, review lane empty, 0 pending owner decisions.
- **Not established today:** the installed OpenCode version, rtk global-hook state, caveman route ownership, provider billing and per-day saving counters. None of these was measured this tick; prior-day figures are not carried forward as today's facts.

## Finding 1 — rtk `v1.3.0` is the first stable move since `v1.2.1`, and it is an infrastructure filter release

**Claim:** rtk's newest non-prerelease release is now `v1.3.0`, published `2026-11-30T08:01:25Z`, above `v1.2.1` (`2026-11-19T17:49:33Z`). Its notes name new infra filters for terraform, nix, ansible and opentofu; a tracking feature that measures recall output by invocation; and three bug fixes (combined filters parsed as a TOML table, ANSI stripping before parsing `cargo install` output, cargo install output). Prereleases `dev-1.3.1-rc.708` and below are newer but still prerelease. **Proposal: no adoption from this task.**

**Source:** https://api.github.com/repos/rtk-ai/rtk/releases, read on 2026-12-01.

**Expected effect:** Small, and not on this office's workload. The office's traffic is JavaScript source and Node tooling; the new filters target terraform/nix/ansible/opentofu output, which the office rarely reads. "Measure recall output by invocation" improves evidence, not compression. No claim in the notes reduces context per task.

**Risk:** Reading a stable tag as a saving, adopting a release published the previous day, and treating infrastructure filters as a win for a JavaScript office.

## Finding 2 — OpenCode is unchanged at `v2.4.3`; no new context feature

**Claim:** The newest OpenCode release is still `v2.4.3` (`2026-11-29T19:38:33Z`), the same release the 2026-11-30 watch examined; below it are `v2.4.2`, `v2.4.1` and `v2.4.0`, all already reviewed. There is no release newer than yesterday's watch. **Proposal: no upgrade from this task.**

**Source:** https://api.github.com/repos/sst/opencode/releases, read on 2026-12-01.

**Expected effect:** None. A release that did not change cannot change what a task costs.

**Risk:** Re-reading yesterday's release notes as though they were today's evidence.

## Finding 3 — caveman was not measured, and this document does not guess it

**Claim:** The npm registry's `caveman-mcp` package reports `0.0.1`, which is not the artifact this office runs (the office runs the local install under `/root/.caveman`). That local install's version was **not** measured this tick, so no change or no-change is claimed for it. **Proposal: none.**

**Source:** https://registry.npmjs.org/caveman-mcp/latest, read on 2026-12-01; local install not read.

**Expected effect:** Unknown, deliberately. An unmeasured component is reported as unmeasured.

**Risk:** Answering "caveman is unchanged" from an npm package that is not the installed tool.

## What the office should do with this

Nothing today. The one stable change (rtk `v1.3.0`) is aimed at infrastructure output the office does not process, OpenCode has not moved, and caveman is unmeasured. The next watch should measure the installed rtk and caveman versions before comparing against these release feeds, so every later claim has a baseline, not just a feed.
