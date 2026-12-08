#!/usr/bin/env node
'use strict';

/**
 * permission_stuck_check.js — read-only check for an opencode session stuck
 * waiting on a pending permission with no client attached.
 *
 * Usage: node tools/permission_stuck_check.js [--url http://127.0.0.1:4099] [--json]
 * Exit: 0 no findings, 2 pending/stuck permissions found, 1 usage/internal error.
 */

const http = require('http');
const https = require('https');

function usage() {
  return 'usage: node tools/permission_stuck_check.js [--url http://127.0.0.1:4099] [--json]';
}

function parseArgs(argv) {
  let url = 'http://127.0.0.1:4099';
  let json = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--url') {
      url = argv[++i];
      if (!url) throw new Error('missing value for --url');
    } else if (a === '--json') {
      json = true;
    } else if (a === '-h' || a === '--help') {
      process.stdout.write(usage() + '\n');
      process.exit(0);
    } else {
      throw new Error('unknown argument: ' + a);
    }
  }
  url = String(url).replace(/\/+$/, '');
  if (!/^https?:\/\//.test(url)) throw new Error('invalid --url: ' + url);
  return { url, json };
}

function request(rawUrl) {
  return new Promise((resolve) => {
    let u;
    try { u = new URL(rawUrl); } catch (e) { resolve({ status: 0, error: 'bad_url', body: '' }); return; }
    const lib = u.protocol === 'https:' ? https : http;
    const req = lib.request({
      hostname: u.hostname,
      port: u.port || (u.protocol === 'https:' ? 443 : 80),
      path: u.pathname + u.search,
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, (res) => {
      let data = '';
      res.on('data', (c) => { data += c; });
      res.on('end', () => resolve({ status: res.statusCode || 0, body: data }));
    });
    req.on('error', (e) => resolve({ status: 0, error: e.message, body: '' }));
    req.setTimeout(5000, () => { try { req.destroy(); } catch (_) {} resolve({ status: 0, error: 'timeout', body: '' }); });
    req.end();
  });
}

function tryJson(res) {
  if (!res || typeof res.status !== 'number' || res.status < 200 || res.status >= 300) return null;
  try { return JSON.parse(res.body); } catch (_) { return null; }
}

function extractClientAttached(o) {
  if (!o || typeof o !== 'object') return 'unknown';
  if (typeof o.clientAttached === 'boolean') return o.clientAttached;
  if (typeof o.client_attached === 'boolean') return o.client_attached;
  if (typeof o.hasClient === 'boolean') return o.hasClient;
  if (typeof o.client === 'boolean') return o.client;
  if (o.client && typeof o.client === 'object') {
    if (typeof o.client.attached === 'boolean') return o.client.attached;
    if (typeof o.client.connected === 'boolean') return o.client.connected;
  }
  if (typeof o.clientCount === 'number') return o.clientCount > 0;
  if (typeof o.clients === 'number') return o.clients > 0;
  return 'unknown';
}

function asEntries(data) {
  if (Array.isArray(data)) return data.map((x) => ({ key: (x && (x.id || x.sessionID || x.sessionId || x.session)) || null, val: x }));
  if (data && typeof data === 'object') {
    if (Array.isArray(data.sessions)) return data.sessions.map((x) => ({ key: (x && (x.id || x.sessionID || x.sessionId)) || null, val: x }));
    if (Array.isArray(data.data)) return data.data.map((x) => ({ key: (x && (x.id || x.sessionID || x.sessionId)) || null, val: x }));
    if (Array.isArray(data.items)) return data.items.map((x) => ({ key: (x && (x.id || x.sessionID || x.sessionId)) || null, val: x }));
    return Object.entries(data).map(([k, v]) => ({ key: k, val: v }));
  }
  return [];
}

function isPendingPermissionState(state) {
  const s = String(state == null ? '' : state).toLowerCase();
  return /ask|permission|pending/.test(s);
}

async function main() {
  const { url, json } = parseArgs(process.argv.slice(2));
  const checkedAt = new Date().toISOString();
  const errors = [];
  const endpoints = {};

  for (const p of ['/session/status', '/permission', '/session']) {
    const res = await request(url + p);
    const parsed = tryJson(res);
    if (parsed === null) {
      errors.push({ endpoint: p, status: res.status, error: res.error || 'unavailable_or_non_json' });
      endpoints[p] = null;
    } else {
      endpoints[p] = parsed;
    }
  }

  const pending = [];
  let sessionsChecked = 0;

  // /permission endpoint
  const permData = endpoints['/permission'];
  if (permData) {
    let list = null;
    if (Array.isArray(permData)) list = permData;
    else if (permData && Array.isArray(permData.permissions)) list = permData.permissions;
    else if (permData && Array.isArray(permData.data)) list = permData.data;
    else if (permData && Array.isArray(permData.items)) list = permData.items;
    if (list) {
      for (const p of list) {
        if (!p || typeof p !== 'object') continue;
        const sid = p.sessionID || p.sessionId || p.session || (p.session && (p.session.id || p.session.ID)) || p.id;
        const perm = p.permission || p.name || p.type || p.action || p.tool || p.method || 'unknown';
        pending.push({ sessionId: sid != null ? String(sid) : null, permission: perm, clientAttached: extractClientAttached(p), source: '/permission' });
      }
    } else if (permData && typeof permData === 'object') {
      for (const [k, v] of Object.entries(permData)) {
        if (!v || typeof v !== 'object') continue;
        if (v.permission || v.ask || isPendingPermissionState(v.status || v.state)) {
          pending.push({ sessionId: String(k), permission: v.permission || v.ask || v.name || 'unknown', clientAttached: extractClientAttached(v), source: '/permission' });
        }
      }
    }
  }

  // /session/status endpoint
  const statusData = endpoints['/session/status'];
  if (statusData) {
    const entries = asEntries(statusData);
    sessionsChecked = Math.max(sessionsChecked, entries.length);
    for (const { key, val } of entries) {
      if (val == null) continue;
      if (typeof val === 'string') {
        if (isPendingPermissionState(val)) {
          pending.push({ sessionId: key != null ? String(key) : null, permission: val, clientAttached: 'unknown', source: '/session/status' });
        }
        continue;
      }
      if (typeof val !== 'object') continue;
      const state = val.status || val.state || val.type || val.phase || val.result;
      const hasPerm = val.permission || val.permissionAsked || val.ask || val.pendingPermission;
      if (hasPerm || isPendingPermissionState(state)) {
        pending.push({
          sessionId: (val.id || val.sessionID || val.sessionId || key) != null ? String(val.id || val.sessionID || val.sessionId || key) : null,
          permission: val.permission || val.permissionAsked || val.ask || val.pendingPermission || state || 'unknown',
          clientAttached: extractClientAttached(val),
          source: '/session/status',
        });
      }
    }
  }

  // If no status endpoint, at least count sessions from the list (no per-session fetch).
  const sessionList = endpoints['/session'];
  if (!statusData && sessionList) {
    sessionsChecked = Math.max(sessionsChecked, asEntries(sessionList).length);
  }

  // If sessionsChecked still 0 but we have a session list, use its count
  if (sessionsChecked === 0 && sessionList) {
    sessionsChecked = asEntries(sessionList).length;
  }

  // dedup
  const seen = new Set();
  const deduped = [];
  for (const p of pending) {
    const key = (p.sessionId || '') + '|' + JSON.stringify(p.permission);
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(p);
  }

  const findings = deduped.map((p) => ({
    type: 'pending_permission',
    sessionId: p.sessionId,
    permission: p.permission,
    clientAttached: p.clientAttached,
  }));

  const stuckCount = findings.filter((f) => f.clientAttached !== true).length;

  const summary = {
    ok: findings.length === 0,
    url,
    checkedAt,
    sessionsChecked,
    pendingPermissions: findings.length,
    stuck: stuckCount,
    findings,
    errors,
  };

  if (json) {
    process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
  } else {
    console.log(`permission_stuck_check: ${url}`);
    console.log(`checkedAt: ${checkedAt}`);
    console.log(`sessionsChecked: ${sessionsChecked}`);
    console.log(`pendingPermissions: ${findings.length}`);
    console.log(`stuck: ${stuckCount}`);
    if (findings.length) {
      for (const f of findings) {
        console.log(`- session=${f.sessionId} permission=${JSON.stringify(f.permission)} clientAttached=${f.clientAttached}`);
      }
    } else {
      console.log('no pending permission findings');
    }
    if (errors.length) {
      for (const e of errors) console.log(`endpoint_unavailable: ${e.endpoint} status=${e.status} ${e.error}`);
    }
  }

  process.exit(findings.length > 0 ? 2 : 0);
}

(async () => {
  try {
    await main();
  } catch (e) {
    const msg = e && e.stack ? e.stack : String(e);
    process.stderr.write('permission_stuck_check: internal error: ' + msg + '\n');
    process.exit(1);
  }
})();
