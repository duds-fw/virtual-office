'use strict';
/**
 * task_evidence.js — attach a file to a task as evidence.
 *
 * The office stores the file under `evidence/<taskId>/` in the office root and
 * records the attachment on the task. The office then serves the file over
 * its own credentialed route:
 *
 *   GET /api/agency/task/<taskId>/attachment/<name>
 *
 * The file never goes into git (evidence/ is ignored) and is never served as a
 * static file: the office can be reachable from the internet through a
 * tunnel.
 *
 * Usage:
 *   node tools/task_evidence.js <taskId> <file> [--kind screenshot|file]
 *                              [--summary "what this shows"]
 *                              [--base http://127.0.0.1:9013]
 *                              [--secret-file /path/to/owner.secret]
 *                              [--replace]
 */
const fs = require('fs');
const path = require('path');

const OFFICE_ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = { positional: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--kind') args.kind = argv[++i];
    else if (a === '--summary') args.summary = argv[++i];
    else if (a === '--base') args.base = argv[++i];
    else if (a === '--secret-file') args.secretFile = argv[++i];
    else if (a === '--replace') args.replace = true;
    else args.positional.push(a);
  }
  return args;
}

function ownerToken(secretFile) {
  const file = secretFile
    ? path.resolve(secretFile)
    : (require('fs').existsSync('/home/stocks/owner.secret') ? '/home/stocks/owner.secret' : path.join(process.env.HOME || '/root', '.config', 'virtual-office', 'owner.secret'));
  let secret = '';
  try {
    secret = fs.readFileSync(file, 'utf8').trim();
  } catch (e) {
    return '';
  }
  if (!secret) return '';
  return secret.indexOf('.') > 0 ? secret : `owner.${secret}`;
}

(async () => {
  const args = parseArgs(process.argv.slice(2));
  const [taskId, file] = args.positional;
  if (!taskId || !file) {
    console.error('usage: node tools/task_evidence.js <taskId> <file> [--kind screenshot] [--summary "..."] [--base URL] [--replace]');
    process.exit(2);
  }
  const source = path.resolve(file);
  if (!fs.existsSync(source) || !fs.statSync(source).isFile()) {
    console.error(`no such file: ${source}`);
    process.exit(2);
  }
  const base = (args.base || process.env.AGENCY_BASE_URL || 'http://127.0.0.1:9013').replace(/\/+$/, '');
  const token = ownerToken(args.secretFile);
  if (!token) {
    console.error('no owner credential found (pass --secret-file)');
    process.exit(2);
  }
  const name = path.basename(source).replace(/[^A-Za-z0-9._-]/g, '_');
  const dir = path.join(OFFICE_ROOT, 'evidence', taskId);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(source, path.join(dir, name));

  const headers = { 'X-Agency-Token': token, 'Content-Type': 'application/json' };
  const stateRes = await fetch(`${base}/api/agency/state`, { headers });
  if (!stateRes.ok) {
    console.error(`cannot read the board: ${stateRes.status}`);
    process.exit(1);
  }
  const payload = await stateRes.json();
  const board = payload.state || payload;
  const task = (board.tasks || []).find((t) => t.id === taskId);
  if (!task) {
    console.error(`unknown task ${taskId}`);
    process.exit(2);
  }
  const existing = args.replace ? [] : (task.attachments || []).filter((a) => a && a.name !== name);
  const attachments = existing.concat([{
    kind: args.kind || 'screenshot',
    name,
    summary: args.summary || `evidence file ${name}`,
  }]);
  const res = await fetch(`${base}/api/agency/task/${encodeURIComponent(taskId)}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ attachments }),
  });
  const body = await res.json();
  if (!res.ok || !body.ok) {
    console.error(`the board refused the attachment: ${JSON.stringify(body)}`);
    process.exit(1);
  }
  console.log(`attached ${name} to ${taskId}`);
  console.log(`  file:   evidence/${taskId}/${name}`);
  console.log(`  served: ${base}/api/agency/task/${taskId}/attachment/${name}`);
})().catch((e) => { console.error('FAILED', e && e.message ? e.message : e); process.exit(1); });
