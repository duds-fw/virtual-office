# Task id determinism — 2026-12-05

## The question

The office drew a task id at random at seed time, so the same work got a different id on every board and an id quoted in a document was a claim nobody could check (`docs/task-id-provenance-sweep-2026-12-05.md`). Can the same work mint the same id on any board — and does an id become a citation?

## The rule that now holds

`task-id.js` owns the shape, the identity, the derivation and the collision rule; the engine and the citation check both ask it.

- **Shape.** `task_` followed by six characters from `[a-z0-9]`.
- **Identity.** The project's name, the task's title, its phase and its role — the four things a document may cite a task by — in that order, trimmed.
- **Derivation.** The sha256 of the identity string, its first twelve hex characters read as a number, reduced modulo 36^6, written base 36.
- **Collision rule.** An id the board already holds is never handed out twice: the next deterministic variant of the identity is used instead, and a mint that cannot be made fails loudly.
- **Frozen at mint time.** The id is minted once; a rename, a phase change or a new role does not re-derive it.

## What did not change

- The tasks already on the board keep the random ids they were minted with. There was no migration: an id is frozen at mint time by design.
- The rule for a document is unchanged — cite a task by its title, its role and its phase, never by an id, and check an id against the live board before writing it down.

## The proof

`tools/task_id_test.js` is the harness, and the office sweeps it. It runs against an isolated state directory; its ninth case seeds two boards in two scratch directories of their own and compares the ids they hold. The nine cases, as they ran:

```
  PASS  the same work mints the same id
  PASS  different work mints a different id
  PASS  every minted id has the office's shape
  PASS  the citation guardrail finds a minted id in a sentence
  PASS  an id already on the board is not handed out twice
  PASS  the engine mints the derived id
  PASS  two tasks with the same identity get different ids
  PASS  an id is frozen at mint time (the rename was performed)
  PASS  two independently seeded boards hold the same ids

9 passed, 0 failed
```

Both seeded boards held the same ten ids in the same order, each of the office's shape. The ids are not written down here: this document is in the citation check's corpus, and an id the live board cannot resolve is a red row.

## What the proof does not cover

- It does not prove a document means the work an id names.
- It does not cover the tasks already on the board: their ids were minted at random, so they still do not survive a re-seed.
- It does not make a collision impossible, only harmless.

The ratified SOP (`docs/sop-virtual-office.md`) and the role guidelines (`docs/role-guidelines.md`) say nothing about task ids, so no clause of either is contradicted by this change.
