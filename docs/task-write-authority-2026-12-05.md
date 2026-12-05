# Task write authority — 2026-12-05

**Author:** the office's Orchestrator (lead). The findings are the security
review's own (`docs/security-review-agency-api-2026-12-05.md`); the rule below
and its implementation are the office's answer to them.

**Question.** The office's own security review found that the task write path
did not consult its caller: any authenticated principal could edit another
role's task, advance it past its owner, rewrite its status or delete it
(SEC-01, SEC-02, SEC-03, SEC-13), and a bare string was silently granted
gate-approval authority (SEC-09). Should the board's write path read its
caller, and who may write what?

**Verdict.** Yes. The engine owns the rule: a write is allowed only by the
principal responsible for the work it writes, and the office's own principals
write the board wherever they please. Every refusal carries a reason code, so
a reader can see which rule refused it, and a refused write changes nothing.

---

## The rule

**The office's own principals.** The client (the owner token and the owner's
console session), the roles that hold `control` (the Orchestrator and the
DevOps/SRE) and the Product Owner may write any task on the board, in any
state. The office drives its own board with the owner's credential, so the
client's write is never what this rule is for — the rule binds the roles.

**The work's own principals.** A role may write only the work that is its own:

- the **executor** — the agent the task is assigned to;
- the **role that carries the task** — the role named on the task;
- the **role the task moves into** — for an advance, the role of the phase the
  task is about to enter, because that role is the one that decides whether
  the work is ready.

**The status lanes.** One table, and it replaces the catch-all the review
found: `ready` and `in_progress` are the work's own (the executor, the role
that carries it, or the office); `backlog`, `blocked` and `cancelled` are the
office's own bookkeeping (the office alone). A role does not cancel its own
work, and a stranger does not cancel anybody's.

**The reason codes.** `not_the_executor` — the caller may not do this to this
work; `not_authorised` — the caller may not do this at all; `caller_required`
— there was no caller at all. The review's findings are named by them, so a
reader can tell a security rule from a rule about the work.

**A string is a principal, or nothing.** A bare string caller names a
principal of this office — a roster id or a matrix role — and it gets the
scopes that role really holds. `client` names the client itself. A name that
names nobody resolves to a caller with no scopes at all: an unknown name is
not authority, and it is never a fabricated approver (SEC-09).

## Where it lives

`agency.js` owns the vocabulary and the rule:

- `SCOPE_BY_MATRIX_ROLE` — what a matrix role may do beyond reading the board.
  The table moved here from `server.js`: the engine and the HTTP layer were
  answering one question from two copies of it, which is how an office ends up
  refusing a write it allows and allowing one it refuses.
- `CLIENT_SCOPES` — what the client's own credential may do on the board.
- `roleHolds`, `isOfficeAuthority`, `mayWriteTask`, `mayAdvanceTask` — the rule
  itself, in the engine that owns the board.
- `STATUS_AUTHORITY` — the status table.
- `_asCaller` — how a caller is resolved.

`server.js` reads the scope table from the engine (`agency.SCOPE_BY_MATRIX_ROLE`,
`agency.CLIENT_SCOPES`) and keeps exporting it for the surfaces that answer
the same question. The HTTP layer's job is to authenticate a principal and to
resolve it; the engine's job is to decide what that principal may write.

The authority check runs **before any mutation**, in every write path: a
caller that may not advance a task must not be able to trip the gate branch
either, because that branch blocks the task and would leave it blocked on a
gate it never earned.

## The proof

`tools/task_authority_test.js` is the harness, and it runs in the office's own
sweep (49 checks as of 2026-12-05). It asks every action twice — once by a
principal that is entitled to it and once by one that is not — and asserts the
reason code of every refusal, so a green run shows the rule firing as well as
the office's own principals working. A check that cannot fail is not a check:
the corpus is the board the harness builds itself, and a refused write is
asserted to have changed nothing.

The harnesses that assumed any caller may write were rewritten to act as the
role that owns the work under test: `tools/agency_rules_test.js`,
`tools/agency_isolation_test.js`, `tools/deliverable_ref_check.js`,
`tools/project_pipeline_test.js` and `tools/phase_role_test.js`.

## What this does not cover

- The review's Medium and Low findings (SEC-04 to SEC-08, SEC-10 to SEC-12)
  are separate work; only SEC-10 (the owner secret printed on first start) has
  been fixed.
- The review's open question — whether a roster agent is a trusted principal
  by design — is answered by this rule: a roster agent is trusted with the
  work that is its own and with nothing else. The credential layer still
  grants every roster agent the `board` scope, so a roster agent may read the
  whole board.
- A gate approval is still an approval by scope (`approve`), not by task: the
  rule above governs who may write a task, and the gate keeps its own rule
  that only the roles named as approvers may sign it.
