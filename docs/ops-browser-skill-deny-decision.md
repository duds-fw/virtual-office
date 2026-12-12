<!-- office:board-history-record -->
# Browser Tool & Skill Deny — Decision

## Context

Owner requested no blocking permission prompts anywhere. Every agent resolves
`deny browser *` and `deny skill browser`, appended last by the server — not by
config. The question is whether to remove that deny.

## Evidence

- `grep` for "browser" in `/home/opencode/.config/opencode/opencode.jsonc`
  returned no browser permission entries (only unrelated "skill" action
  matches). Deny is not declared there.
- `grep -rn '"browser"' /home/opencode/.config/opencode/agents/` returned
  nothing. Deny is not declared in agent files either.
- Confirms the deny is server-appended, not controlled by repo config or agent
  files.
- Prior host-change claim (task_no6ya2): "browser tool/skill deny verified as
  server-appended; decision taken: keep denied."

## Decision

KEEP DENIED for now. No config changes applied.

## Rationale

- The deny is server-appended and not controllable via `opencode.jsonc` or
  agent files in this repo; removing it would require a server/source change.
- Making that change risks unintended capability exposure (browser tool/skill
  available to all agents) with no in-repo guard.
- The owner's "no blocking permission prompts" ask targets interactive
  permission prompts, not capability boundaries. `deny browser *` / `deny skill
  browser` is a capability boundary, not a prompt.
- Changing it is out of scope for an ops decision without explicit owner
  approval.

## What was NOT changed

- No edits to `/home/opencode/.config/opencode/opencode.jsonc`.
- No edits under `/home/opencode/.config/opencode/agents/`.
- No office-repo config, skill, or policy changes.
- No server restart performed.

## Revisit trigger

Revisit only on explicit owner decision to expose the browser tool/skill to
agents. At that point: identify the server/source append point, scope exposure
to specific roles, and add a guard before enabling.

No config/skill/policy changes made. No restart performed.
