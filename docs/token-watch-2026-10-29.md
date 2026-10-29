# Token optimisation watch — 2026-10-29

Result: no adoptable change verified in this run; rtk + caveman remain the
baseline optimisation layer.

Finding 1 — OpenCode 2.0.32 (as checked previously)
- Claim: compaction preserves more context and improves prompt-cache reuse; keyed
  session instructions survive compaction/revert without starting a model turn;
  responses continue automatically after an output-token limit; prompt-cache
  TTLs become configurable.
- Source: opencode.ai changelog and OpenCode V2 compaction documentation,
  reviewed 2026-10-28.
- Expected token effect: potentially fewer lost context records and fewer retry
  turns on truncated tool calls; magnitude remains unmeasured for this office.
- Risk: release-specific behaviour changes; adopt only with A/B measurement,
  especially provider cache behaviour for direct providers such as
  minimax-coding-plan.

Finding 2 — compression layer comparison (checked 2026-10-28)
- Claim: RTK and Caveman remain complementary filters: RTK trims noisy tool
  output before ingestion, while output-side reductions are smaller than
  optimistic advertised figures.
- Source: public RTK and Caveman comparison/benchmark material.
- Expected token effect: retain rtk + caveman; no replacement or configuration
  change is justified by currently reviewed evidence.
- Risk: over-filtering can remove context later requested; only measured
  changes should be adopted.

Finding 3 — MiniMax provider economics (checked 2026-10-28)
- Claim: MiniMax M3.1 Flash pricing is USD 0.15/M input and USD 0.60/M
  output, with USD 0.01 cached input and a 1M-context window.
- Source: OpenCode model data and MiniMax M Plan/token plan documentation.
- Expected token effect: inexpensive input tokens, but routing remains direct
  and subscription-quota based; no provider, route or budget change follows.
- Risk: mixing subscription quotas with pay-as-you-go assumptions would distort
  office capacity planning.

Rules followed:
- This is a proposal-finding task only; no configuration was changed.
- No follow-up tasks created.
- No provider calls, model session actions, or budget changes were made.
- rtk + caveman remain the baseline for token optimisation.