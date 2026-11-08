'use strict';
/**
 * mcp_acceptance.js — the MCP path of the browser verification.
 *
 * The office's rule is that a change a client can see is not accepted until it
 * has been looked at in a real browser, and that the acceptance evidence must
 * be a browser check through the Playwright MCP server. The repeatable sweep
 * (tools/ui_verify.js) and this script read the same screen definitions
 * (tools/ui_screens.js); this one runs them through the MCP server itself.
 *
 *   node tools/ui_verify.js                 # writes .playwright-mcp/owner-console.js
 *   node tools/mcp_acceptance.js            # runs that script through the MCP server
 *
 * The MCP server is spawned over stdio and driven with plain JSON-RPC: the
 * generated script is handed to the server's code-runner tool, and the JSON it
 * returns is the acceptance evidence, written to
 * .playwright-mcp/evidence/foundry-acceptance.json.
 *
 * No owner credential crosses this path. The generated script carries a
 * console session cookie; the credential stays in the file the office reads.
 */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPO = path.join(__dirname, '..');
const SCRIPT = process.argv[2] || path.join(REPO, '.playwright-mcp/owner-console.js');
const OUT = process.argv[3] || path.join(REPO, '.playwright-mcp/evidence/foundry-acceptance.json');

function rpc(proc, method, params, id) {
  return new Promise((resolve, reject) => {
    const msg = { jsonrpc: '2.0', method, params: params || {} };
    if (id) msg.id = id;
    const timer = setTimeout(() => reject(new Error(`timeout: ${method}`)), 300000);
    const onData = (d) => {
      const text = d.toString();
      let obj = null;
      try { obj = JSON.parse(text); } catch (e) { return; }
      if (obj.id !== id) return;
      clearTimeout(timer);
      proc.stdout.off('data', onData);
      resolve(obj);
    };
    proc.stdout.on('data', onData);
    proc.stdin.write(JSON.stringify(msg) + '\n');
  });
}

(async () => {
  const proc = spawn('npx', ['-y', '@playwright/mcp@latest', '--headless', '--allowed-origins', '*'], {
    cwd: REPO,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  let stderr = '';
  proc.stderr.on('data', (d) => { stderr += d.toString(); });

  try {
    const init = await rpc(proc, 'initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'office-acceptance', version: '1.0.0' },
    }, 1);
    if (init.error) throw new Error('initialize failed: ' + JSON.stringify(init.error));
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }) + '\n');

    const tools = await rpc(proc, 'tools/list', {}, 2);
    const names = (tools.result && tools.result.tools ? tools.result.tools : []).map((t) => t.name);
    const runner = names.includes('browser_run_code_unsafe') ? 'browser_run_code_unsafe' : 'browser_run_code';
    if (!names.includes(runner)) throw new Error('no code runner is offered by the MCP server: ' + names.join(', '));

    const code = fs.readFileSync(SCRIPT, 'utf8');
    const res = await rpc(proc, 'tools/call', { name: runner, arguments: { code } }, 3);
    if (res.error) throw new Error('tool call failed: ' + JSON.stringify(res.error));
    const text = (res.result && res.result.content ? res.result.content : [])
      .filter((c) => c.type === 'text')
      .map((c) => c.text)
      .join('\n');
    let payload = null;
    // The MCP tool wraps the value it returns: "### Result" followed by the
    // string the script returned, in a JSON-quoted form. Unwrap it.
    const quoted = text.match(/"(?:[^"\\]|\\.)*"/);
    const body = quoted ? quoted[0] : text.replace(/^### Result\s*/m, '').trim();
    try {
      payload = JSON.parse(body);
    } catch (e) {
      payload = { raw: body.slice(0, 4000) };
    }
    if (typeof payload === 'string') {
      try { payload = JSON.parse(payload); } catch (e) { payload = { raw: payload.slice(0, 4000) }; }
    }

    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(payload, null, 2));

    const screens = payload.screens || {};
    const failed = Object.entries(screens).filter(([, s]) => !s.ok);
    process.stdout.write(`MCP acceptance: ${Object.keys(screens).length - failed.length}/${Object.keys(screens).length} screens passed\n`);
    for (const [name, s] of failed) {
      process.stdout.write(`  FAIL ${name}: ${(s.failures || []).join('; ')} ${(s.consoleErrors || []).join('; ')}\n`);
    }
    if (payload.error) process.stdout.write(`  MCP error: ${payload.error}\n`);
    process.stdout.write(`evidence: ${OUT}\n`);
    process.exit(failed.length ? 1 : 0);
  } catch (e) {
    process.stderr.write(String(e && e.message ? e.message : e) + '\n' + stderr.slice(-1500) + '\n');
    process.exit(2);
  } finally {
    proc.kill('SIGTERM');
  }
})();
