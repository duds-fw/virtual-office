'use strict';
/**
 * token-savings.js — measures what the token optimisation layer actually saves.
 *
 * Two independent sources, both read from their own authoritative stores:
 *   RTK     — its own counter (`rtk gain -p`), per proxied command
 *   Caveman — its recovery database (tokens_before / tokens_after per record)
 *
 * The report is period-scoped. "Saved" is measured over one local day — the
 * same period as the office's own spend. The global, all-time RTK counter
 * (millions of tokens over five weeks, every project on the host) was being
 * divided by today's office spend and reported to the owner as "73% of
 * spend": two numbers that never shared a period.
 *
 * The payload keeps the two views apart:
 *   rtk / caveman          the period figures — the ones the percentage is
 *                          computed from
 *   rtk.allTime            the all-time, project-scoped context, including
 *                          the per-command rows (rtk.allTime.byCommand)
 *   caveman.allTime        the all-time recovery context
 *   scope                  names the period, the date and the tree RTK read
 *
 * A read that fails says so. A silent zero is a claim the office never
 * measured.
 */

const { execFile, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const { OFFICE_ROOT, STATE_DIR } = require('./office-paths.js');

const CAVEMAN_DIR = process.env.CAVEMAN_DIR || '/root/.caveman';
const CCR_DB = path.join(CAVEMAN_DIR, 'ccr.db');
const RTK_BIN = '/usr/local/bin/rtk';
const SQLITE_BIN = '/usr/bin/sqlite3';
const CAVEMAN_QUERY = 'SELECT content_type, compressor, tokens_before, tokens_after, created_at FROM recoveries';

function run(cmd, args, timeoutMs = 20000, opts = {}) {
  return new Promise((resolve) => {
    execFile(cmd, args, { timeout: timeoutMs, maxBuffer: 4 * 1024 * 1024, cwd: opts.cwd }, (err, stdout, stderr) => {
      if (err) return resolve({ ok: false, error: (stderr || err.message || '').slice(0, 160), stdout: stdout || '' });
      resolve({ ok: true, stdout: stdout || '' });
    });
  });
}

/**
 * The local day a timestamp belongs to. The host runs on Asia/Shanghai and
 * caveman stores UTC, so the bucket has to be the host's local date — the
 * same one the office's spend is counted in.
 */
function localDay(value) {
  const d = value === undefined ? new Date() : (value instanceof Date ? value : new Date(value));
  if (!d || Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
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
    scopePath: null,
  };
  if (!text) return out;

  // "Scope: /home/opencode/virtual-office" — the tree the counter measured.
  const scope = text.match(/^Scope:\s*(.+)$/m);
  if (scope) out.scopePath = scope[1].trim();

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
  // These rows come from the all-time, project-scoped summary, so they belong
  // with the all-time figures and not with a single day.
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

/**
 * `rtk gain -p -d -f json` — the per-day rows of the project-scoped counter.
 * This is the only place the day's own figure exists: the text summary is
 * all-time.
 */
function parseRtkDaily(text) {
  const out = { summary: null, daily: [], error: null };
  if (!text) { out.error = 'empty output'; return out; }
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) { out.error = 'no json object in output'; return out; }
  let parsed;
  try {
    parsed = JSON.parse(text.slice(start, end + 1));
  } catch (e) {
    out.error = 'json: ' + e.message;
    return out;
  }
  out.summary = parsed.summary || null;
  out.daily = Array.isArray(parsed.daily) ? parsed.daily : [];
  return out;
}

/** The row of one local day, or null when that day has no row. */
function pickDailyRow(daily, date) {
  if (!Array.isArray(daily)) return null;
  return daily.find((r) => r && r.date === date) || null;
}

/**
 * RTK, measured over the office's own tree. `-p` scopes the counter to the
 * working directory's tree, so the cwd is part of the measurement — not an
 * accident of where the server happens to run.
 */
async function readRtkSavings({ cwd = OFFICE_ROOT } = {}) {
  const scopeRes = await run(RTK_BIN, ['gain', '-p'], 20000, { cwd });
  const dailyRes = await run(RTK_BIN, ['gain', '-p', '-d', '-f', 'json'], 20000, { cwd });
  const text = scopeRes.ok
    ? parseRtkGain(scopeRes.stdout)
    : { commands: 0, tokensSaved: 0, percent: 0, byCommand: [], error: scopeRes.error };
  const daily = parseRtkDaily(dailyRes.ok ? dailyRes.stdout : '');
  if (!dailyRes.ok && !daily.error) daily.error = dailyRes.error;
  const summary = daily.summary || {};
  return {
    error: text.error || daily.error || null,
    scopePath: text.scopePath || cwd,
    daily: daily.daily,
    allTime: {
      commands: Number(summary.total_commands) || text.commands || 0,
      tokensSaved: Number(summary.total_saved) || text.tokensSaved || 0,
      percent: Number(summary.avg_savings_pct) || text.percent || 0,
      scope: 'project',
      scopePath: text.scopePath || cwd,
      // The per-command rows are parsed from the all-time text summary: they
      // are the all-time, project-scoped breakdown and travel with those
      // figures, never with the day's.
      byCommand: text.byCommand || [],
    },
  };
}

function emptyCavemanAgg() {
  return { records: 0, tokensBefore: 0, tokensAfter: 0, tokensSaved: 0, percent: 0, byType: [] };
}

function addRecovery(agg, types, key, before, after) {
  const saved = Math.max(0, before - after);
  agg.records++;
  agg.tokensBefore += before;
  agg.tokensAfter += after;
  agg.tokensSaved += saved;
  const e = types.get(key) || { type: key, records: 0, saved: 0 };
  e.records++;
  e.saved += saved;
  types.set(key, e);
}

/**
 * Fold the recovery rows into two views: the rows of one local day, and all
 * of them. The office's report is period-scoped; the all-time view is the
 * context it carries alongside.
 */
function aggregateCaveman(rows, date) {
  const period = emptyCavemanAgg();
  const allTime = emptyCavemanAgg();
  const periodTypes = new Map();
  const allTypes = new Map();
  for (const r of rows || []) {
    const before = Number(r.tokens_before) || 0;
    const after = Number(r.tokens_after) || 0;
    const key = r.content_type || r.compressor || 'unknown';
    addRecovery(allTime, allTypes, key, before, after);
    if (date && localDay(r.created_at) === date) addRecovery(period, periodTypes, key, before, after);
  }
  for (const agg of [period, allTime]) {
    agg.percent = agg.tokensBefore ? agg.tokensSaved / agg.tokensBefore : 0;
    agg.byType = [...(agg === period ? periodTypes : allTypes).values()].sort((a, b) => b.saved - a.saved);
  }
  return { period, allTime };
}

/**
 * Caveman's recovery records: each one is one compressed payload.
 *
 * `node:sqlite` is a builtin only from Node 22 and the office runs Node 20,
 * so the reader falls back to the sqlite3 CLI. Without that fallback the read
 * failed and the office reported "0 tokens saved, no error" while the
 * database held fifteen recoveries.
 */
async function readCavemanSavings({ db = CCR_DB, date = localDay() } = {}) {
  const out = { period: emptyCavemanAgg(), allTime: emptyCavemanAgg(), error: null, source: null };
  if (!fs.existsSync(db)) {
    out.error = 'caveman database not found: ' + db;
    return out;
  }
  let rows = null;
  let sqlite = null;
  try {
    sqlite = require('node:sqlite');
  } catch (e) {
    sqlite = null;
  }
  if (sqlite) {
    try {
      const handle = new sqlite.DatabaseSync(db, { readOnly: true });
      rows = handle.prepare(CAVEMAN_QUERY).all();
      handle.close();
      out.source = 'node:sqlite';
    } catch (e) {
      out.error = e.message;
      return out;
    }
  } else {
    const res = await run(SQLITE_BIN, ['-readonly', '-json', db, CAVEMAN_QUERY], 20000);
    if (!res.ok) {
      out.error = res.error || 'sqlite3 failed';
      return out;
    }
    try {
      rows = JSON.parse(res.stdout || '[]');
    } catch (e) {
      out.error = 'json: ' + e.message;
      return out;
    }
    if (!Array.isArray(rows)) {
      out.error = 'unexpected row shape';
      return out;
    }
    out.source = 'sqlite3-cli';
  }
  const agg = aggregateCaveman(rows, date);
  out.period = agg.period;
  out.allTime = agg.allTime;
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
 * Assemble the report from what the two readers measured.
 *
 * Every figure the percentage is computed from belongs to one period — the
 * local day named in `scope`. The all-time views travel beside it, labelled,
 * and are never mixed into the period maths.
 *
 * The period rule this function enforces: a figure sits with the other
 * figures of the period it belongs to, and the block it sits in names that
 * period. The rtk per-command rows are parsed from the all-time, project-
 * scoped summary (`rtk gain -p`) — the per-day rows carry no breakdown at
 * all — so they travel in `rtk.allTime.byCommand` beside the all-time
 * totals. Publishing them in the day block made a consumer read 13,793
 * all-time commands as today's, next to `rtk.commands: 0` for the same day.
 */
function buildReport({ spentTokens = 0, rtk = {}, caveman = {}, date = localDay() } = {}) {
  const row = pickDailyRow(rtk.daily, date);
  const rtkPeriod = {
    commands: Number(row && row.commands) || 0,
    tokensSaved: Number(row && row.saved_tokens) || 0,
    percent: Math.round((Number(row && row.savings_pct) || 0) * 10) / 10,
    inputTokens: Number(row && row.input_tokens) || 0,
    outputTokens: Number(row && row.output_tokens) || 0,
  };
  const rtkAll = rtk.allTime || { commands: 0, tokensSaved: 0, percent: 0, byCommand: [] };
  const cav = caveman.period || emptyCavemanAgg();
  const cavAll = caveman.allTime || emptyCavemanAgg();

  const totalSaved = rtkPeriod.tokensSaved + cav.tokensSaved;

  // Savings relative to what the work would have cost unoptimised.
  const baseline = spentTokens + totalSaved;
  const percentOfSpend = baseline ? totalSaved / baseline : 0;

  return {
    ok: true,
    totalSaved,
    totalSavedLabel: compact(totalSaved),
    percentOfSpend,
    spentTokens,
    baselineTokens: baseline,
    scope: {
      period: 'day',
      date,
      label: date === localDay() ? 'today' : date,
      rtkScope: 'project',
      rtkPath: rtk.scopePath || OFFICE_ROOT,
    },
    rtk: {
      commands: rtkPeriod.commands,
      tokensSaved: rtkPeriod.tokensSaved,
      tokensSavedLabel: compact(rtkPeriod.tokensSaved),
      percent: rtkPeriod.percent,
      allTime: {
        commands: rtkAll.commands || 0,
        tokensSaved: rtkAll.tokensSaved || 0,
        tokensSavedLabel: compact(rtkAll.tokensSaved || 0),
        percent: Math.round((rtkAll.percent || 0) * 10) / 10,
        scope: rtkAll.scope || 'project',
        scopePath: rtkAll.scopePath || rtk.scopePath || OFFICE_ROOT,
        // The all-time per-command breakdown, with the all-time figures it
        // belongs to. The day block above carries day figures only.
        byCommand: (rtkAll.byCommand || []).slice(0, 5),
      },
      error: rtk.error || null,
    },
    caveman: {
      records: cav.records || 0,
      tokensBefore: cav.tokensBefore || 0,
      tokensAfter: cav.tokensAfter || 0,
      tokensSaved: cav.tokensSaved || 0,
      tokensSavedLabel: compact(cav.tokensSaved || 0),
      percent: cav.percent || 0,
      byType: cav.byType || [],
      allTime: {
        records: cavAll.records || 0,
        tokensBefore: cavAll.tokensBefore || 0,
        tokensAfter: cavAll.tokensAfter || 0,
        tokensSaved: cavAll.tokensSaved || 0,
        tokensSavedLabel: compact(cavAll.tokensSaved || 0),
        percent: cavAll.percent || 0,
        byType: cavAll.byType || [],
      },
      error: caveman.error || null,
    },
    collectedAt: Date.now(),
  };
}

/**
 * Combined savings from both optimisation tools, for one period.
 * `spentTokens` is what the office spent in that period.
 */
async function collect({ spentTokens = 0 } = {}) {
  const rtk = await readRtkSavings();
  const caveman = await readCavemanSavings();
  const mcpRaw = await readMcpUsage();

  const mcp = normalizeMcpUsage(mcpRaw);
  const report = buildReport({ spentTokens, rtk, caveman });

  return {
    ...report,
    mcp,
    mcpServers: mcp.servers,
    mcpUsage: mcp,
    mcpTable: mcp.servers,
    tools: ['rtk', 'caveman-native', 'mcp'],
  };
}

const MCP_DB_PATH = process.env.OPCODE_DB_PATH || process.env.OPENCODE_DB_PATH || process.env.MCP_DB_PATH || '/root/.local/share/opencode/opencode.db';
const MCP_STATE_PATH = path.join(STATE_DIR, 'autopilot_session.json');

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

module.exports = {
  collect,
  buildReport,
  readRtkSavings,
  readCavemanSavings,
  aggregateCaveman,
  parseRtkGain,
  parseRtkDaily,
  pickDailyRow,
  parseCompact,
  compact,
  localDay,
  readMcpUsage,
  normalizeMcpUsage,
};
