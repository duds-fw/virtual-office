# F-19: pin the OpenCode CLI binary and stop running it as the server user

## What changed

- `OPENCODE_BIN` is no longer read from the environment in production. A single
  pinned constant (`/usr/local/bin/opencode`) is used in `server.js`,
  `model-router.js`, and `opencode-bridge.js`.
- Spawn `cwd` changed from `/home/opencode` to the OS temp directory
  (`os.tmpdir()`, typically `/tmp`) in `promptAutopilot`, `runOpenCode`,
  `model-router.runApi`, and the bridge's CLI invocation.
- When the service runs as root, the CLI is spawned with uid/gid 65534
  (nobody) and an env that preserves `OPENCODE_SERVER_USERNAME` /
  `OPENCODE_SERVER_PASSWORD` while pointing `HOME` and `XDG_CONFIG_HOME` at
  writable temp locations.

## Pinned path and install/permission expectation

- Pinned binary: `/usr/local/bin/opencode`
- Must be root-owned and world-executable (mode 0755, owner root). The previous
  `/root/.opencode/bin/opencode` (0700) caused EACCES for an unprivileged
  spawn.
- Install/upgrade: place the binary at `/usr/local/bin/opencode` and
  `chown root:root && chmod 0755` it. Do not point `OPENCODE_BIN` at it via
  env in production.

## Unprivileged spawn behavior

- cwd: temp dir (not `/home/opencode`), so the child cannot write to the
  server user's home.
- uid/gid: 65534/65534 only when `process.getuid() === 0`; otherwise the
  current (non-root) identity is kept.
- env: inherits `process.env` (so `OPENCODE_SERVER_USERNAME` /
  `OPENCODE_SERVER_PASSWORD` survive), with `HOME` and `XDG_CONFIG_HOME`
  overridden to writable temp paths.

## Test injection seam

- Production never honors `OPENCODE_BIN`. Tests may override it only when
  `VIRTUAL_OFFICE_TEST_ALLOW_BIN_OVERRIDE === '1'` is also set; then
  `OPENCODE_BIN` is used. `opencode-bridge.js` also keeps `options.bin`
  priority.
- Test harnesses set both `VIRTUAL_OFFICE_TEST_ALLOW_BIN_OVERRIDE=1` and
  `OPENCODE_BIN=<stub>`.

## Rollback

1. Revert the three source files and this doc.
2. Restore `OPENCODE_BIN = process.env.OPENCODE_BIN || '/root/.opencode/bin/opencode'`
   and spawn `cwd: '/home/opencode'` if the old binary layout is required.
3. Ensure `/root/.opencode/bin/opencode` is 0700 root-owned before running as
   root again.
4. Commit SHA of the change is recorded in the task deliverable.