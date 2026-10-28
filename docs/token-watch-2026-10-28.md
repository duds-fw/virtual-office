# Token optimisation watch — 2026-10-28

Result: no adoptable change verified in this run; rtk + caveman remain the
baseline optimisation layer.

Finding 1 — OpenCode 2.0.32 (16 Oct 2026)
- Claim: compaction preserves more context and improves prompt-cache reuse; keyed
  session instructions survive compaction/revert without starting a model turn;
  responses continue automatically after an output-token limit; prompt-cache
  TTLs become configurable.
- Source: opencode.ai changelog, checked 2026-10-28 and opencode V2 compaction
  documentation.
- Expected token effect: potentially fewer lost context recards and fewer retry
  turns on truncated tool calls; magnitude unmeasured in this office run.
- Risk: release-specific feature changes; adopting settings without A/B
  measurement and can alter provider cache behaviour for direct providers such
  as minimax-coding-plan.

Finding 2 — compression layer comparison (independently checked 2026-10-28)
- Claim: RTK and Caveman remain complementary, not competing; RTK removes noise
  from tool output inputs, while output-side reductions are smaller than the
  most optimistic advertised figures.
- Source: public RTK/Caveman comparison and benchmark material reviewed during
  this watch.
- Expected token effect: keep the existing rtk + caveman combination; no
  replacement or configuration change is justified this run.
- Risk: filter/editor choices can drop context that the model later requests;
  only measured changes should be made.

Finding 3 — MiniMax provider economics (checked 2026-10-28)
- Claim: MiniMax M3.1 Flash pricing is USD 0.15/M input and USD 0.60/M output,
  with USD 0.01 cached input and a 1M-context window.
- Source: OpenCode model data and MiniMax M Plan/token plan documentation.
- Expected token effect: a low input rate, but the office keeps minimax-coding-plan
  on direct and subscription-quota routing; no provider, route or budget change
  follows from this observation.
- Risk: mixing subscription quotas with pay-as-you-go assumptions would distort
  office capacity planning.

Rules followed:
- This is a proposal-finding task only; no configuration was changed.
- No follow-up tasks created.
- No provider calls, model session actions, or budget changes were made.
- rtk + caveman remain the baseline for token optimisation.