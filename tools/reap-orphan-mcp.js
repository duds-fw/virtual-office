#!/usr/bin/env node
'use strict';
/**
 * reap-orphan-mcp.js — watchdog/reaper for orphaned opencode MCP children.
 *
 * Default mode is DRY-RUN: it prints what it would reap and exits 0. Only
 * `--apply` sends signals. See docs/ops-reap-orphan-mcp.md.
 *
 * Upstream context: https://github.com/anomalyco/opencode/issues/46035
 * (Chloe PWA reconnect spawns new opencode MCP children that are never reaped).
 */

const fs = require('fs');

const PROTECTED_PID = 771209; // live owner session server; never touch

const MCP_PATTERNS = [
  'caveman-mcp',
  'rea.mjs mcp',
  'rea.mjs',
  'mcp-server-git',
  'trello-mcp-server',
  'opencode-pty daemon',
  'opencode-pty',
];

const APPLY = process.argv.includes('--apply');
const MODE = APPLY ? 'apply' : 'dry-run';

function readCmdline(pid) {
  try {
    const raw = fs.readFileSync('/proc/' + pid + '/cmdline', 'utf8');
    return raw.split('\0').filter(Boolean);
  } catch (e) {
    return null;
  }
}

function readPpid(pid) {
  try {
    const raw = fs.readFileSync('/proc/' + pid + '/status', 'utf8');
    const m = raw.match(/^PPid:\s*(\d+)/m);
    return m ? Number(m[1]) : null;
  } catch (e) {
    return null;
  }
}

function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return false;
  }
}

function sleepMs(ms) {
  const sab = new SharedArrayBuffer(4);
  const ia = new Int32Array(sab);
  Atomics.wait(ia, 0, 0, ms);
}

function cmdlineText(args) {
  return (args || []).join(' ').toLowerCase();
}

function matchesMcp(args) {
  const t = cmdlineText(args);
  return MCP_PATTERNS.some((p) => t.includes(p.toLowerCase()));
}

function isOpencodeServer(args) {
  const t = cmdlineText(args);
  return t.includes('opencode serve') || t.includes('opencode-server');
}

function isOpencodeProcess(args) {
  const t = cmdlineText(args);
  return t.includes('opencode');
}

function log(msg) {
  process.stderr.write(msg + '\n');
}

function main() {
  const summary = {
    scanned: 0,
    candidates: 0,
    orphans: 0,
    reaped: 0,
    skipped: 0,
    errors: 0,
    mode: MODE,
  };

  let entries;
  try {
    entries = fs.readdirSync('/proc');
  } catch (e) {
    summary.errors++;
    process.stdout.write(JSON.stringify(summary) + '\n');
    return;
  }

  const pids = entries.filter((e) => /^\d+$/.test(e)).map(Number);

  // First pass: collect ppid + args for every process (for ancestor checks).
  const info = new Map();
  for (const pid of pids) {
    summary.scanned++;
    const args = readCmdline(pid);
    const ppid = readPpid(pid);
    info.set(pid, { args, ppid });
  }

  const opencodeServerPids = new Set();
  for (const [pid, v] of info) {
    if (v.args && isOpencodeServer(v.args)) opencodeServerPids.add(pid);
  }

  function ancestorPids(pid) {
    const out = [];
    let cur = pid;
    const seen = new Set();
    while (true) {
      const v = info.get(cur);
      if (!v || v.ppid === null || v.ppid === undefined) break;
      if (seen.has(cur)) break; // cycle guard
      seen.add(cur);
      out.push(v.ppid);
      if (v.ppid === 1) break;
      cur = v.ppid;
      if (!info.has(cur)) break;
    }
    return out;
  }

  function protectedByAncestor(pid) {
    if (pid === PROTECTED_PID) return true;
    const chain = ancestorPids(pid);
    if (chain.includes(PROTECTED_PID)) return true;
    for (const a of chain) {
      const v = info.get(a);
      if (v && v.args && isOpencodeServer(v.args)) return true;
      if (opencodeServerPids.has(a)) return true;
    }
    // also protect if any ancestor is a running opencode process
    for (const a of chain) {
      const v = info.get(a);
      if (v && v.args && isOpencodeProcess(v.args)) return true;
    }
    // protect if own parent is a running opencode process
    const v = info.get(pid);
    if (v && v.ppid !== null && v.ppid !== undefined) {
      const pv = info.get(v.ppid);
      if (pv && pv.args && isOpencodeProcess(pv.args)) return true;
    }
    return false;
  }

  for (const pid of pids) {
    const v = info.get(pid);
    if (!v || !v.args) continue;

    if (!matchesMcp(v.args)) continue;

    summary.candidates++;

    // self guard
    if (pid === process.pid) {
      summary.skipped++;
      log(`SKIP pid ${pid}: self`);
      continue;
    }

    // protected pid guard
    if (pid === PROTECTED_PID) {
      summary.skipped++;
      log(`SKIP pid ${pid}: protected pid ${PROTECTED_PID}`);
      continue;
    }

    // ancestor / live-session protection
    if (protectedByAncestor(pid)) {
      summary.skipped++;
      log(`SKIP pid ${pid}: protected (ancestor is live opencode/771209) cmdline=${v.args.join(' ')}`);
      continue;
    }

    const ppid = v.ppid;
    const parentAlive = ppid !== null && ppid !== undefined && isAlive(ppid) && info.has(ppid);
    const orphan = (ppid === 1) || (ppid === null) || (ppid !== undefined && !info.has(ppid)) || !parentAlive;

    // Additional: if parent is a live opencode process, not an orphan (protected)
    if (ppid !== null && ppid !== undefined) {
      const pv = info.get(ppid);
      if (pv && pv.args && isOpencodeProcess(pv.args)) {
        summary.skipped++;
        log(`SKIP pid ${pid}: parent is live opencode process (ppid ${ppid})`);
        continue;
      }
      if (opencodeServerPids.has(ppid)) {
        summary.skipped++;
        log(`SKIP pid ${pid}: parent is live opencode server (ppid ${ppid})`);
        continue;
      }
    }

    if (!orphan) {
      summary.skipped++;
      log(`SKIP pid ${pid}: not orphan (parent alive, ppid ${ppid})`);
      continue;
    }

    summary.orphans++;
    const cmd = v.args.join(' ');

    if (!APPLY) {
      log(`DRY-RUN would reap pid ${pid} (ppid ${ppid}): ${cmd}`);
      continue;
    }

    // apply: SIGTERM, wait 3s, SIGKILL if alive
    try {
      process.kill(pid, 'SIGTERM');
      log(`SIGTERM pid ${pid}: ${cmd}`);
    } catch (e) {
      summary.errors++;
      log(`ERROR SIGTERM pid ${pid}: ${e.message}`);
      continue;
    }
    sleepMs(3000);
    if (isAlive(pid)) {
      try {
        process.kill(pid, 'SIGKILL');
        log(`SIGKILL pid ${pid}: ${cmd}`);
      } catch (e) {
        summary.errors++;
        log(`ERROR SIGKILL pid ${pid}: ${e.message}`);
        continue;
      }
      sleepMs(200);
    }
    if (!isAlive(pid)) {
      summary.reaped++;
    } else {
      summary.errors++;
      log(`ERROR pid ${pid} still alive after SIGKILL`);
    }
  }

  process.stdout.write(JSON.stringify(summary) + '\n');
}

main();
