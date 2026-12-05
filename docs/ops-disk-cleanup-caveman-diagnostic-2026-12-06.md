# Server disk cleanup + Caveman diagnostic + compaction tuning — 2026-12-06

Ops report. Every figure below was read from the host during the diagnostic.

## What was measured

Filesystem `/` (device `/dev/vda2`, 59G total): before 48G used, 8.7G free,
85%; after 30G used, 27G free, 53%.

Top consumers (`du -x -d1 /`, 1K blocks): / 50,040,132; /root 24,959,780; /usr
12,183,916; /home 7,693,948; /tmp 1,938,436; /var 757,268; /opt 258,548;
boot 204,696.

Breakdowns (1K blocks): `/root` — `.cache` 18,429,176 (17.5G huggingface),
`.local` 2,546,388, `.npm` 1,004,360, `graphify-out` 885,332, `.caveman`
840,796, `.rustup` 613,952, `.opencode` 488,372; `/home` — `opencode` 4,168,820,
`myoo` 2,590,896 (protected, untouched), `stocks` 396,356, `ubuntu` 300,756,
`lims` 226,824; `/tmp` — `opencode` 1,745,048 (1.6G older than 2 days).

## What was cleaned

| Path | Size freed | Action |
|---|---|---|
| /root/.cache/huggingface/hub/blobs | 16.71 GB | 15 orphaned blob files, the 19 stale `.refs` markers and 1 lock file removed. The cache is now 26M. |
| /tmp/opencode | 1.61 GB | 3679 entries older than 2 days removed. The directory is now 48M / 305 entries, all recent. |
| pip cache | 12 KB | Purged; nothing to remove. |
| apt cache | 40 KB | Cleaned; nothing to remove. |
| system journal | 0 bytes | Vacuum to 200M freed nothing: the journal was already 159.9M, under the target. |
| /root/.cache/uv | 0 bytes | Not removed — see below. |

## What was kept and why

| Path | Size | Reason |
|---|---|---|
| /root/.cache/uv | 61M | The running MCP git servers execute from `/root/.cache/uv/archive-v0/*/bin/python`. Deleting the cache would break three live processes. |
| /root/.cache/ms-playwright | 701M | The browser the office's UI checks use. |
| /root/.caveman | 840M | The caveman database. |
| /root/graphify-out | 885M | The knowledge graph. |
| /root/.opencode | 488M | The office's own state. |
| /root/.local/share/opencode | 1.99G | The opencode session store — what the office's token accounting reads. |
| /home/myoo, /home/opencode/opencode, the office's own state and code | — | Named as out of bounds by the brief. |

## The regrowth: the real cause

The disk pressure came from the HuggingFace cache, not from the caches the
brief named. The 17.5G in `/root/.cache/huggingface/hub/blobs` was 15 blob
files, and a script walked the whole cache comparing every blob against every
symlink target and every `.refs` marker: 15 blob files, 0 referenced, 15
orphaned, 16.71 GB of orphaned bytes, and 19 of 19 `.refs` targets pointing at
paths that no longer exist.

The 16.71G of blobs were referenced by nothing at all: no symlink resolved to
them and no `.refs` marker named them. They were the residue of downloads
whose model entries had been removed.

Every model snapshot in the cache was already broken. Weight-file symlinks
under `models--Qwen--Qwen2.5-3B-Instruct`, `models--Qwen--Qwen2.5-0.5B-Instruct`,
`models--stabilityai--sd-turbo` and `models--Lykon--dreamshaper-8` pointed at a
blob that was not there ("MISS" for every `.safetensors` file); only the small
config and tokenizer files were present. No model server was running that
could have had them open — the only python processes on the host were
fail2ban, three `mcp-server-git` instances and `/home/myoo/site/serve.py`.

Not measured: the download timestamps of the orphaned blobs were not recorded,
so the rate of accumulation is not established; nor was it identified which
model entries had been removed.

## Caveman: why the ratio is 0

The tool is not broken and it is not an error: it answers with a valid
envelope whose ratio is 0. Measured on this host:

```
$ python3 -c "print('The office bills per token. '*200)" | caveman tools compress
{"content_type":"text","tokens_before":1201,"tokens_after":1201,"token_count_basis":"o200k_base","ratio":0,"basis":"inferred"}
$ /root/.caveman/bin/caveman-engine compress < 8453-byte AGENTS.md
{"content_type":"text","tokens_before":1996,"tokens_after":1996,"token_count_basis":"o200k_base","ratio":0,"basis":"inferred"}
$ /root/.caveman/bin/caveman-engine compress < 205097-byte server.js
{"content_type":"code","tokens_before":50931,"tokens_after":50931,"token_count_basis":"o200k_base","ratio":0,"basis":"inferred","error":"cave_ccr_budget_exceeded"}
$ /root/.caveman/bin/caveman-engine detect < same sample
text
$ /root/.caveman/bin/caveman-engine version --json
{"version":"bin-v4.0.1","capabilities":["compress","detect","retrieve",...],"schema":"caveman.engine.version.v1"}
$ /root/.caveman/bin/caveman-engine stats
{"totals":{"count":15,"tokens_before":43854,"tokens_after":41474,"ratio":0.05427099010352533}, ...}
```

`caveman doctor opencode` (selected fields): `available: false`,
`binary_present: false`, `launchable: false`, `version_probe_error:
binary_not_found`, `core_supported: false`, `core_active: false`,
`core_configured: true`, `pack_version` 2.2.0 = `expected_pack_version`,
`drifted: true`, `components.routing: false`; on
`/root/.config/opencode/opencode.jsonc` present true, exact false, owned
false. Repair offered: `caveman doctor opencode --fix`.

`caveman status`: routing is `-` — "sign in to turn on routing - caveman
login"; output, input, waste-fixes, scripts and browse are wired.
`caveman tools stats`: "No routed requests in this window (last 30 days)".
`caveman tools config get`: `think.mode = compress (default)`, `think.core =
true (default)`, `think.toon = true (default)`, `think.shrink = true
(default)`, `execute.proxy = true (default)`.

What the measurements show:

- The MCP server answers — the office's `caveman_compress` call returns an
  envelope, not an error — so the surface is alive; the engine is present and
  current for its pack (`bin-v4.0.1` against `expected_pack_version` 2.2.0).
- The compression itself is what is inert: inputs come back unchanged with
  ratio 0, and the larger input carries `cave_ccr_budget_exceeded`.
- Routing is off and the agent binary is missing (`binary_present: false`,
  `version_probe_error: binary_not_found`): this host installs the agent as
  `/usr/local/bin/opencode-office`, and there is no plain `opencode` on PATH.
- `core_supported` and `core_active` are false while `think.core` is true by
  default, so the core the compression runtime draws its budget from is not
  active; the host's `opencode.jsonc` is also `exact: false`, `owned: false`
  (drifted from the shape caveman expects).
- The local proxy measured zero routed requests in the last 30 days, so
  nothing on this host is being compressed through the layer.

Two causes are in play, and they are separable:

**(a) Configuration — the one that can be fixed on this host.** Routing is not
signed in, so the core is not active, so the compression runtime has no
budget (`cave_ccr_budget_exceeded`); and the agent binary is not found under
the name this host uses. A fix needs routing signed in, the core active, the
agent binary reachable under the name caveman probes for, and the drifted
`opencode.jsonc` reconciled with `caveman doctor opencode --fix`.

**(b) Version — the owner's pending decision.** The office already carries a
pending owner decision on caveman v4.0.1 versus v5.1.0 (decision `dec_43p0g`);
the installed engine is `bin-v4.0.1`. That decision is the owner's, not this
task's.

## Compaction

File: `/home/opencode/.config/opencode/opencode.jsonc` (reached as
`/root/.config/opencode/opencode.jsonc` — that directory is a symlink to
`/home/opencode/.config/opencode`, so there is one file).

```
before:  "compaction": { "auto": true, "keep": { "tokens": 50000 }, "buffer": 20000 }
after:   "compaction": { "auto": true, "keep": { "tokens": 30000 }, "buffer": 20000 }
```

The file is not tracked by any git repository: it is host configuration, not
a deliverable, so there is nothing to commit. The change applies to
sessions started after it; the running OpenCode daemon was **not** restarted,
because the office's rule forbids restarting OpenCode.

## Free space now

Before 48G used, 8.7G free, 85%; after 30G used, 27G free, 53%. Target was
≥ 12GB free. Result: 27G free — target met.
