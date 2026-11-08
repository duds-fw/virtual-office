'use strict';
/**
 * tool_auth_test.js — no tool of the office may call the office unauthenticated.
 *
 * Two proofs, in one harness:
 *
 *   1. A static sweep over tools/*.js, tools/*.py, tools/*.sh. A file that
 *      mentions an office route (/api/agency/, /api/client/, /api/autonomy/)
 *      AND issues an HTTP request is a caller of the office. Such a file must
 *      carry a credential marker (X-Agency-Token, owner_token, ownerToken),
 *      otherwise it would call the office with no credential and get a 401.
 *      A file that only mentions office routes and issues no request is not a
 *      caller and is not flagged.
 *
 *   2. A dynamic check: tools/token_report.py is run against the live office
 *      with the office's own owner secret file, and must exit 0, print
 *      "TOKEN BUDGET" and show no unauthorized answer. The secret is never
 *      printed: only its path is used, and it is handed over as a path.
 *
 * A missing prerequisite — an office that cannot be reached, a credential that
 * cannot be read — is a FAIL, never a skip and never an uncaught exception:
 * a green run always means the property was proved.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const TOOLS = __dirname;
const ROOT = path.join(TOOLS, '..');

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/* --- the rule of the static sweep ------------------------------------- */

const ROUTE = /\/api\/(?:agency|client|autonomy)\//;
const REQUEST = /curl\b|fetch\(|http\.request|https\.request/;
const MARKER = /X-Agency-Token|owner_token|ownerToken/;

/** The first line that issues an HTTP request, 1-based. 0 when there is none. */
function requestLine(content) {
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (REQUEST.test(lines[i])) return i + 1;
  }
  return 0;
}

/** Is this file a caller of the office, and does it carry a credential? */
function classify(content) {
  const route = ROUTE.test(content);
  const request = REQUEST.test(content);
  return { caller: route && request, route, request, marked: MARKER.test(content) };
}

const SWEEP_FILES = fs.readdirSync(TOOLS)
  .filter((f) => /\.(js|py|sh)$/.test(f))
  .sort();

console.log('  TOOL AUTH — every tool that calls the office must send a credential');

for (const file of SWEEP_FILES) {
  const full = path.join(TOOLS, file);
  let content = '';
  try {
    content = fs.readFileSync(full, 'utf8');
  } catch (err) {
    check(`static sweep  tools/${file} could be read`, false, String(err && err.message));
    continue;
  }
  const c = classify(content);
  if (!c.caller) continue; // not a caller: nothing to prove
  const line = requestLine(content);
  check(
    `static sweep  tools/${file} authenticates its office calls`,
    c.marked,
    `tools/${file}:${line} issues a request to the office without a credential marker `
    + '(X-Agency-Token, owner_token or ownerToken)',
  );
}

/* The sweep itself is a check, not an assumption. */
{
  const route = '/api/' + 'agency/state';
  const req = "curl -s http://127.0.0.1:9012" + route;
  const caller = classify(`${route}\n${req}`);
  const routeOnly = classify(`${route}\nconsole.log('nothing to call')`);
  const requestOnly = classify(`curl -s http://example.invalid/x\n`);
  const marked = classify(`${route}\n${req}\n-H 'X-Agency-Token: owner.$SECRET'`);
  check('sweep rule  a route mention with a request is a caller', caller.caller && !caller.marked);
  check('sweep rule  a route mention without a request is not a caller', !routeOnly.caller);
  check('sweep rule  a request without an office route is not a caller', !requestOnly.caller);
  check('sweep rule  a caller with a credential marker is accepted', marked.caller && marked.marked);
}

/* --- the dynamic proof ------------------------------------------------- */

/** The office's own owner secret file. Only its path is used, never the secret. */
function ownerSecretFile() {
  try {
    const paths = require(path.join(ROOT, 'office-paths.js'));
    if (paths && paths.OWNER_SECRET_FILE) return paths.OWNER_SECRET_FILE;
  } catch (_) { /* office-paths is optional; fall back to the default path */ }
  return path.join(os.homedir(), '.config', 'virtual-office', 'owner.secret');
}

{
  const secretFile = ownerSecretFile();
  const label = 'dynamic  tools/token_report.py reaches the office as the owner';
  const problems = [];

  if (!fs.existsSync(secretFile)) {
    check(label, false, `the owner credential ${secretFile} could not be read`);
  } else {
    const res = spawnSync('python3', [path.join(TOOLS, 'token_report.py')], {
      cwd: ROOT,
      env: Object.assign({}, process.env, { AGENCY_OWNER_SECRET: secretFile }),
      encoding: 'utf8',
      timeout: 120000,
    });

    if (res.error) {
      check(label, false, `could not run python3 tools/token_report.py: ${res.error.message}`);
    } else {
      const stdout = res.stdout || '';
      const stderr = (res.stderr || '').trim();
      const all = `${stdout}\n${stderr}`;
      if (res.status !== 0) problems.push(`exit code ${res.status}`);
      if (!/TOKEN BUDGET/.test(stdout)) problems.push('the output does not contain "TOKEN BUDGET"');
      if (/unauthorized/i.test(all)) problems.push('the output says unauthorized');
      if (/\b401\b/.test(all)) problems.push('the output says 401');
      const reason = stderr ? stderr.split('\n').slice(0, 3).join(' ').slice(0, 240) : '';
      const detail = problems.length
        ? [problems.join('; '), reason].filter(Boolean).join(' :: ')
        : reason;
      check(label, problems.length === 0, detail);
    }
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
