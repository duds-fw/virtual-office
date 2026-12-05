# The credential write path applies the rule — 2026-12-06

<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

## The defect

`credential-store.js` owns the office's credential rule: one sha256 digest per
principal, the store reader and writer, the permission rule (a 0700 directory,
a file nobody but the owner can read) and the owner's local plaintext copy.
The rule was enforced on the **read** path and only *requested* on the write
path.

A mode that is requested is not a mode that is held:

- `fs.mkdirSync(dir, { recursive: true, mode: 0o700 })` applies `0700` only
  to a directory it creates. A directory that already exists keeps the mode it
  already had.
- `fs.writeFileSync(tmp, …, { mode: 0o600 })` applies `0600` only to a file it
  creates, and only after the content is written — so a file that already
  existed under that name kept the mode it already had, and was readable by
  group or other in the window before the `chmod` that followed.

So the state directory could be `0755`, the credential file could be `0644`,
and every reader the office refused was a reader that had already been handed
the digest. The office refused to *start* on such a store
(`credential-store.js:149-184`), which is the right rule — but the office's own
writers could produce one, so the rule was enforced against the office rather
than by it.

Two more defects sat in the same place:

- The temporary file was a fixed name (`<file>.tmp`). A name somebody else can
  create first is a name somebody else can pre-create with a mode of their
  choosing, and a writer that opens it for writing follows that mode.
- A corrupt store was reported by `JSON.parse`'s own message, which quotes the
  text it choked on. That text is a digest: the office's refusal to start
  printed half a credential into the journal.

## The fix

The rule is applied, not asked for, and it lives where it already lived —
`credential-store.js` is its owner, and neither the CLI nor the server spells
it for itself.

- **`writeSecretFile(file, contents)`** (`credential-store.js:90-130`) is the
  one writer for anything the office keeps secret. It tightens the directory
  to `0700` when it is not already, creates its temporary file with
  `openSync(tmp, 'wx', 0o600)` under a random name only it knows, sets the
  mode on the descriptor with `fchmodSync` (so the file is never briefly
  readable between the write and the mode), renames it into place, and on any
  failure closes the descriptor, removes the temporary file and rethrows —
  a failed write leaves no copy of the plaintext behind.
  `writeStore` and `writeOwnerSecretFile` delegate to it.
- **`readStore`** (`credential-store.js:58-78`) reports a corrupt store by
  the *name* of the failure (`SyntaxError`), never by its content.
- **`assertPermissions`** (`credential-store.js:149-184`) now says what it
  checks: the file must not be readable by group or other, and it must still
  be readable by its owner — a file the office cannot read back is a broken
  store, not a safe one. The directory rule stays exactly `0700`.
- **`tools/agency_credentials.js:186-191`** runs the permission check before
  every command, `list` included. A read is a read: the CLI must not read a
  store the office would refuse.

## The proof

`tools/office_paths_test.js` — the harness that already owns the credential
rule — carries the cases:

| Case | What it proves |
| --- | --- |
| the writer puts a loose directory right to 0700 | the mode is applied, not requested |
| the store and the owner's copy are 0600 | the mode holds for both writers |
| a planted `<file>.tmp` is not overwritten, keeps its mode and is never given the credential | the temporary name is not a name somebody else can aim at |
| the writer leaves no temporary file behind | the rename is the end of the write |
| a write whose target is a directory is refused and leaves no copy of the plaintext | a failed write does not leak |
| a corrupt store is refused, and the refusal does not quote the store's content | a digest does not reach the log |
| the rule refuses a loose directory, a group-readable file and a file its owner cannot read | the rule fires on the corpora it names |
| the rule accepts a 0600 file and a missing file | the rule does not refuse what it should not |
| the CLI refuses to list a store under a loose directory, with the `chmod 700` remedy | the read path enforces the rule too |

`node tools/office_paths_test.js` → **60 passed, 0 failed** (43 before this
change; 17 new checks).

## What this does not change

The live office's own state was already inside the rule — the state directory
`0700`, `state/credentials.json` `0600`, `/root/.config/virtual-office/owner.secret`
`0600` — so the office keeps booting and no credential was re-provisioned.
`credential-store.js` is serving code, so the change makes the running process
stale: the restart owed by a `STALE` verdict is recorded in
`docs/office-operations-runbook-2026-12-05.md` §2.
