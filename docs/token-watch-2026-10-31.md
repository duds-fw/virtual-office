# Token optimisation watch — 2026-10-31

Result: no adoptable change verified in this run; rtk + caveman remain the baseline optimisation layer.

Finding 1 — rtk effectiveness (checked 2026-10-31)
- rtk is the primary measured lever: 1.20M tokens saved across 8,229 commands.
- rtk read: 1,257 commands, 12.6M raw-equivalent tokens, 94.9% reduction.
- rtk grep: 2,575 commands, 4.7M raw-equivalent tokens, 55.3% reduction.
- No replacement or configuration change is justified.

Finding 2 — caveman compression layer (checked 2026-10-31)
- Caveman proxy reports 0 records and 0 tokens saved in this office snapshot.
- Treat rtk savings as measured and keep caveman as complementary output-side layer; do not attribute caveman savings.
- No over-filtering or configuration change is justified.

Finding 3 — provider routing and budget posture (checked 2026-10-31)
- MiniMax stays on its direct provider path; do not route it through caveman.
- Current orchestrator budget pressure is observation, not an adoptable routing, pricing or quota change.
- No follow-up task is created.

Rules followed:
- This is a proposal-finding task only; no configuration was changed.
- No follow-up tasks created.
- No provider calls, model session actions, or budget changes were made.
- rtk + caveman remain the baseline for token optimisation.
