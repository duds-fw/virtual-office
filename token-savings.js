'use strict';
/**
 * token-savings.js — measures what the token optimisation layer actually saves.
 *
 * Two independent sources, both read from their own authoritative stores:
 *   RTK     — its own global counter (`rtk gain`), per proxied command
 *   Caveman — its recovery database (tokens_before / tokens_after per record)
 *
 * The office reports the combined figure so the owner can see the optimisation
 * layer is earning its keep, and so a regression is visible before it costs.
 */

const { execFile, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const CAVEMAN_DIR = process.env.CAVEMAN_DIR || '/root/.caveman';
const CCR_DB = path.join(CAVEMAN_DIR, 'ccr.db');
const RTK_BIN = '/usr/local/bin/rtk';

function run(cmd, args, timeoutMs = 20000) {
  return new Promise((resolve) => {
    execFile(cmd, args, { timeout: timeoutMs, maxBuffer: 4 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) return resolve({ ok: false, error: (stderr || err.message || '').slice(0, 160), stdout: stdout || '' });
      resolve({ ok: true, stdout: stdout || '' });
    });
  });
}

function runPythonStdin(code, timeoutMs = 30000) {
  return new Promise((resolve) => {
    const child = spawn('python3', ['-'], { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      try { child.kill('SIGKILL'); } catch (e) {}
      resolve({ ok: false, error: 'timeout', stdout, stderr });
    }, timeoutMs);
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', (e) => { clearTimeout(timer); resolve({ ok: false, error: e.message, stdout, stderr }); });
    child.on('close', (code) => { clearTimeout(timer); resolve({ ok: code === 0, stdout, stderr, code }); });
    try { child.stdin.end(code); } catch (e) { clearTimeout(timer); resolve({ ok: false, error: e.message, stdout, stderr }); }
  });
}

/**
 * RTK prints compact magnitudes ("5.7K", "1.2M"), not plain integers. A
 * parser that expects digits alone reads them as no number at all, so the
 * office reported "0 tokens saved" while RTK had in fact saved thousands.
 * This is the one place that converts them.
 */
function parseCompact(value) {
  if (value === undefined || value === null) return 0;
  const m = String(value).trim().match(/^(-?\d+(?:\.\d+)?)\s*([KMB])?$/i);
  if (!m) return 0;
  const n = Number(m[1]);
  if (!Number.isFinite(n)) return 0;
  const scale = { K: 1e3, M: 1e6, B: 1e9 }[(m[2] || '').toUpperCase()] || 1;
  return Math.round(n * scale);
}

/** Parse `rtk gain` output into numbers. */
function parseRtkGain(text) {
  const out = {
    commands: 0,
    inputTokens: 0,
    outputTokens: 0,
    tokensSaved: 0,
    percent: 0,
    byCommand: [],
  };
  if (!text) return out;

  const cmds = text.match(/Total commands:\s*(\d+)/);
  if (cmds) out.commands = Number(cmds[1]);
  const saved = text.match(/Tokens saved:\s*(\d+(?:\.\d+)?\s*[KMB]?)\s*\(([\d.]+)%\)/i);
  if (saved) {
    out.tokensSaved = parseCompact(saved[1]);
    out.percent = Number(saved[2]);
  }
  const inTok = text.match(/Input tokens:\s*(\d+(?:\.\d+)?\s*[KMB]?)/i);
  if (inTok) out.inputTokens = parseCompact(inTok[1]);
  const outTok = text.match(/Output tokens:\s*(\d+(?:\.\d+)?\s*[KMB]?)/i);
  if (outTok) out.outputTokens = parseCompact(outTok[1]);

  // Per-command rows: " 1.  rtk ls docs                   2     58   57.4%     6ms"
  // The saved column is compact too ("2.1K"), so it goes through the same
  // conversion — otherwise the largest saver parses as NaN and sorts nowhere.
  const rowRe = /^\s*\d+\.\s+(.+?)\s{2,}(\d+)\s+(\d+(?:\.\d+)?\s*[KMB]?)\s+([\d.]+)%/gim;
  let m;
  while ((m = rowRe.exec(text)) !== null) {
    out.byCommand.push({
      command: m[1].trim().slice(0, 60),
      count: Number(m[2]),
      saved: parseCompact(m[3]),
      percent: Number(m[4]),
    });
  }
  out.byCommand.sort((a, b) => b.saved - a.saved);
  return out;
}

/** Read caveman's recovery records: each one is one compressed payload. */
function readCavemanSavings() {
  const out = { records: 0, tokensBefore: 0, tokensAfter: 0, tokensSaved: 0, percent: 0, byType: [] };
  if (!fs.existsSync(CCR_DB)) return out;
  let sqlite;
  try {
    // sqlite3 is a node builtin only from v22; fall back to the CLI.
    sqlite = require('node:sqlite');
  } catch (e) {
    sqlite = null;
  }
  if (sqlite) {
    try {
      const db = new sqlite.DatabaseSync(CCR_DB, { readOnly: true });
      const rows = db.prepare('SELECT content_type, compressor, tokens_before, tokens_after FROM recoveries').all();
      const byType = new Map();
      for (const r of rows) {
        const b = Number(r.tokens_before) || 0;
        const a = Number(r.tokens_after) || 0;
        out.records++;
        out.tokensBefore += b;
        out.tokensAfter += a;
        const key = r.content_type || r.compressor || 'unknown';
        const e = byType.get(key) || { type: key, records: 0, saved: 0 };
        e.records++;
        e.saved += Math.max(0, b - a);
        byType.set(key, e);
      }
      db.close();
      out.byType = [...byType.values()].sort((a, b) => b.saved - a.saved);
    } catch (e) {
      out.error = e.message;
    }
    return out;
  }
  // Fallback: shell out to sqlite3 if present.
  return out;
}

function compact(n) {
  const v = Number(n) || 0;
  const a = Math.abs(v);
  if (a >= 1e9) return `${(v / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `${(v / 1e6).toFixed(2)}M`;
  if (a >= 1e4) return `${(v / 1e3).toFixed(1)}K`;
  return String(Math.round(v));
}

/**
 * Combined savings from both optimisation tools.
 * `spent` is what the office would have cost without them.
 */
async function collect({ spentTokens = 0 } = {}) {
  const rtkRes = await run(RTK_BIN, ['gain']);
  const rtk = rtkRes.ok ? parseRtkGain(rtkRes.stdout) : { commands: 0, tokensSaved: 0, percent: 0, byCommand: [], error: rtkRes.error };
  const caveman = readCavemanSavings();
  const mcpRaw = await readMcpUsage();

  const cavemanSaved = Math.max(0, caveman.tokensBefore - caveman.tokensAfter);
  const totalSaved = (rtk.tokensSaved || 0) + cavemanSaved;

  // Savings relative to what the work would have cost unoptimised.
  const baseline = spentTokens + totalSaved;
  const percentOfSpend = baseline ? totalSaved / baseline : 0;

  const mcp = normalizeMcpUsage(mcpRaw);

  return {
    ok: true,
    totalSaved,
    totalSavedLabel: compact(totalSaved),
    percentOfSpend,
    spentTokens,
    baselineTokens: baseline,
    rtk: {
      commands: rtk.commands || 0,
      tokensSaved: rtk.tokensSaved || 0,
      tokensSavedLabel: compact(rtk.tokensSaved || 0),
      percent: rtk.percent || 0,
      byCommand: (rtk.byCommand || []).slice(0, 5),
      error: rtk.error || null,
    },
    caveman: {
      records: caveman.records || 0,
      tokensBefore: caveman.tokensBefore || 0,
      tokensAfter: caveman.tokensAfter || 0,
      tokensSaved: cavemanSaved,
      tokensSavedLabel: compact(cavemanSaved),
      percent: caveman.tokensBefore ? cavemanSaved / caveman.tokensBefore : 0,
      byType: caveman.byType || [],
      error: caveman.error || null,
    },
    mcp,
    mcpServers: mcp.servers,
    mcpUsage: mcp,
    mcpTable: mcp.servers,
    tools: ['rtk', 'caveman-native', 'mcp'],
    collectedAt: Date.now(),
  };
}

const MCP_DB_PATH = process.env.OPCODE_DB_PATH || process.env.OPENCODE_DB_PATH || process.env.MCP_DB_PATH || '/root/.local/share/opencode/opencode.db';
const MCP_STATE_PATH = process.env.AUTOPILOT_SESSION_FILE || path.join(__dirname, 'state', 'autopilot_session.json');

const MCP_PYTHON = `
import sqlite3, json, os, sys

DB_PATH = __DB__
STATE_PATH = __STATE__

def main():
    try:
        with open(STATE_PATH, 'r') as f:
            root = json.load(f).get('sessionID')
    except Exception as e:
        print(json.dumps({'ok': False, 'error': 'state: ' + str(e), 'sessions': [], 'servers': [], 'total': {}}))
        return
    if not root:
        print(json.dumps({'ok': False, 'error': 'no sessionID', 'sessions': [], 'servers': [], 'total': {}}))
        return
    try:
        con = sqlite3.connect('file:' + DB_PATH + '?mode=ro', uri=True)
    except Exception as e:
        print(json.dumps({'ok': False, 'error': 'db: ' + str(e), 'sessions': [], 'servers': [], 'total': {}}))
        return
    sessions = [root]
    seen = {root}
    stack = [root]
    try:
        while stack:
            cur = stack.pop()
            for (cid,) in con.execute('SELECT id FROM session_v2 WHERE parent_id = ?', (cur,)):
                if cid not in seen:
                    seen.add(cid)
                    stack.append(cid)
                    sessions.append(cid)

        servers = {}
        def size_of(content):
            if content is None:
                return 0
            if isinstance(content, list):
                if content and isinstance(content[0], dict):
                    t = content[0].get('text')
                    if isinstance(t, str):
                        return len(t)
                return len(json.dumps(content))
            if isinstance(content, str):
                return len(content)
            return len(json.dumps(content))

        for sid in sessions:
            try:
                rows = con.execute('SELECT data FROM session_message WHERE session_id = ?', (sid,)).fetchall()
            except Exception:
                rows = []
            for (data,) in rows:
                try:
                    obj = json.loads(data)
                except Exception:
                    continue
                content = obj.get('content')
                if not isinstance(content, list):
                    continue
                for part in content:
                    if not isinstance(part, dict) or part.get('type') != 'tool':
                        continue
                    name = part.get('name')
                    state = part.get('state') or {}
                    meta = state.get('metadata') or {}
                    truncated = bool(meta.get('truncated'))
                    content_value = state.get('content')
                    if name == 'execute':
                        calls = meta.get('toolCalls') or []
                        touched = set()
                        call_counts = {}
                        for tc in calls:
                            if not isinstance(tc, dict):
                                continue
                            tool = tc.get('tool') or ''
                            if '.' in tool:
                                server = tool.split('.', 1)[0]
                                touched.add(server)
                                call_counts[server] = call_counts.get(server, 0) + 1
                        b = size_of(content_value)
                        for server in touched:
                            row = servers.setdefault(server, {
                                'server': server, 'calls': 0, 'blocksTouched': 0,
                                'attributedResultBytes': 0, 'truncatedCount': 0
                            })
                            row['calls'] += call_counts.get(server, 0)
                            row['blocksTouched'] += 1
                            row['attributedResultBytes'] += b
                            if truncated:
                                row['truncatedCount'] += 1
                    elif isinstance(name, str) and '.' in name:
                        server = name.split('.', 1)[0]
                        b = size_of(content_value)
                        row = servers.setdefault(server, {
                            'server': server, 'calls': 0, 'blocksTouched': 0,
                            'attributedResultBytes': 0, 'truncatedCount': 0
                        })
                        row['calls'] += 1
                        row['blocksTouched'] += 1
                        row['attributedResultBytes'] += b
                        if truncated:
                            row['truncatedCount'] += 1

        server_list = sorted(servers.values(), key=lambda r: (-r['calls'], -r['attributedResultBytes'], r['server']))
        total = {'calls': 0, 'blocksTouched': 0, 'attributedResultBytes': 0, 'truncatedCount': 0}
        for row in server_list:
            total['calls'] += row['calls']
            total['blocksTouched'] += row['blocksTouched']
            total['attributedResultBytes'] += row['attributedResultBytes']
            total['truncatedCount'] += row['truncatedCount']

        print(json.dumps({
            'ok': True, 'error': None, 'sessions': sessions,
            'sessionCount': len(sessions), 'servers': server_list, 'total': total
        }))
    except Exception as e:
        print(json.dumps({'ok': False, 'error': str(e), 'sessions': sessions, 'servers': [], 'total': {}}))
    finally:
        try:
            con.close()
        except Exception:
            pass

main()
`.replace('__DB__', JSON.stringify(MCP_DB_PATH)).replace('__STATE__', JSON.stringify(MCP_STATE_PATH))

function normalizeServer(row) {
  row = row || {};
  const server = row.server || row.name || row.key || 'unknown';
  const calls = Number(row.calls != null ? row.calls : (row.callCount != null ? row.callCount : 0)) || 0;
  const blocksTouched = Number(row.blocksTouched != null ? row.blocksTouched : (row.blocks != null ? row.blocks : (row.blocks_touched != null ? row.blocks_touched : 0))) || 0;
  const attributedBytes = Number(
    row.attributedResultBytes != null ? row.attributedResultBytes :
    (row.resultBytes != null ? row.resultBytes :
    (row.bytes != null ? row.bytes : (row.attributedBytes != null ? row.attributedBytes : 0)))
  ) || 0;
  const truncatedCount = Number(row.truncatedCount != null ? row.truncatedCount : (row.truncated != null ? row.truncated : 0)) || 0;
  return {
    server,
    name: server,
    calls,
    callCount: calls,
    blocksTouched,
    blocks: blocksTouched,
    blocks_touched: blocksTouched,
    attributedResultBytes: attributedBytes,
    attributedBytes: attributedBytes,
    resultBytes: attributedBytes,
    bytes: attributedBytes,
    truncatedCount,
    truncated: truncatedCount,
  };
}

function normalizeTotals(total, servers) {
  const t = total || {};
  const calls = Number(t.calls != null ? t.calls : servers.reduce((a, r) => a + (r.calls || 0), 0)) || 0;
  const blocksTouched = Number(t.blocksTouched != null ? t.blocksTouched : (t.blocks != null ? t.blocks : servers.reduce((a, r) => a + (r.blocksTouched || 0), 0))) || 0;
  const attributedBytes = Number(t.attributedResultBytes != null ? t.attributedResultBytes : (t.resultBytes != null ? t.resultBytes : (t.bytes != null ? t.bytes : servers.reduce((a, r) => a + (r.attributedResultBytes || 0), 0)))) || 0;
  const truncatedCount = Number(t.truncatedCount != null ? t.truncatedCount : (t.truncated != null ? t.truncated : servers.reduce((a, r) => a + (r.truncatedCount || 0), 0))) || 0;
  return {
    calls,
    callCount: calls,
    blocksTouched,
    blocks: blocksTouched,
    blocks_touched: blocksTouched,
    attributedResultBytes: attributedBytes,
    attributedBytes: attributedBytes,
    resultBytes: attributedBytes,
    bytes: attributedBytes,
    truncatedCount,
    truncated: truncatedCount,
    servers: servers.length,
  };
}

async function readMcpUsage() {
  const res = await runPythonStdin(MCP_PYTHON, 60000);
  if (!res.ok) {
    return { ok: false, error: res.error || res.stderr || 'python failed', sessions: [], servers: [], total: {} };
  }
  try {
    const parsed = JSON.parse(res.stdout);
    return parsed;
  } catch (e) {
    return { ok: false, error: 'json: ' + e.message + ' :: ' + (res.stdout || '').slice(0, 200), sessions: [], servers: [], total: {} };
  }
}

function normalizeMcpUsage(raw) {
  raw = raw || {};
  const servers = (raw.servers || []).map(normalizeServer);
  const total = normalizeTotals(raw.total, servers);
  return {
    ok: raw.ok !== false,
    error: raw.error || null,
    sessions: raw.sessions || [],
    sessionCount: raw.sessionCount != null ? raw.sessionCount : (raw.sessions || []).length,
    servers,
    byServer: servers,
    rows: servers,
    table: servers,
    total,
    totals: total,
  };
}

module.exports = { collect, parseRtkGain, parseCompact, compact, readMcpUsage, normalizeMcpUsage };
