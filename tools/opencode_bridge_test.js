'use strict';
// opencode_bridge_test.js — a new employee session is filed in the office's
// own tree, and a deleted session is really gone.
//
// The OpenCode runtime is shared and its cwd does not decide the session's
// project, so the bridge must send the directory itself. A delete answers with
// an empty body and exit 0: reading that answer as JSON made every successful
// delete look like a failed one, so the office kept sessions it believed it
// had removed. Only a non-zero exit is a failure.
const assert = require('assert');
const path = require('path');
const { createOpencodeBridge } = require(path.join(__dirname, '..', 'opencode-bridge.js'));

(async () => {
  const calls = [];
  const bridge = createOpencodeBridge({
    cwd: '/home/opencode/virtual-office',
    run: async (args) => {
      calls.push(args);
      if (args[0] === 'session.create') return { data: { id: 'ses_test', metadata: {} } };
      throw new Error(`unexpected call: ${args[0]}`);
    },
  });
  assert.strictEqual(bridge.directory, '/home/opencode/virtual-office', 'the bridge names the office directory');
  await bridge.createSession({ employeeId: 'orch', title: 'test' });
  const create = calls.find((a) => a[0] === 'session.create');
  const body = JSON.parse(create[create.indexOf('--data') + 1]);
  assert.deepStrictEqual(body.location, { directory: '/home/opencode/virtual-office' }, 'the session is created in the office tree');

  console.log('--- a delete that exits 0 with an empty body is a delete that happened ---');
  const delCalls = [];
  const deleter = createOpencodeBridge({
    cwd: '/home/opencode/virtual-office',
    run: async (args, opts = {}) => {
      delCalls.push({ args, opts });
      if (args[0] === 'delete') return '';   // exit 0, nothing on stdout
      throw new Error(`unexpected call: ${args[0]}`);
    },
  });
  assert.strictEqual(await deleter.deleteSession('ses_gone'), true, 'an empty answer is a successful delete');
  assert.deepStrictEqual(delCalls[0].args, ['delete', '/api/session/ses_gone'], 'the delete names the session');
  assert.strictEqual(delCalls[0].opts.raw, true, 'the delete is read raw, not parsed as JSON');
  assert.strictEqual(delCalls.length, 1, 'a delete is not retried');

  console.log('--- a delete the runtime refuses is not a delete ---');
  let refused = 0;
  const refusing = createOpencodeBridge({
    cwd: '/home/opencode/virtual-office',
    run: async () => {
      refused += 1;
      throw Object.assign(new Error('{"error":{"name":"SessionNotFoundError"}}'), { code: 'opencode_call_failed' });
    },
  });
  assert.strictEqual(await refusing.deleteSession('ses_missing'), false, 'a refused delete reports false');
  assert.strictEqual(refused, 1, 'a refused delete is not retried either');

  console.log('--- a session the runtime does not know is absent; a failed read is not ---');
  const reader = createOpencodeBridge({
    cwd: path.join(__dirname, '..'),
    run: async (args) => {
      if (args[0] !== 'session.get') throw new Error(`unexpected call: ${args[0]}`);
      if (args.includes('sessionID=ses_missing')) {
        throw Object.assign(new Error('HTTP 404 Not Found'), {
          code: 'opencode_call_failed',
          stdout: '{"_tag":"SessionNotFoundError","message":"Session not found: ses_missing"}',
          stderr: 'HTTP 404 Not Found',
        });
      }
      throw Object.assign(new Error('Could not reach server at http://127.0.0.1:4099'), {
        code: 'opencode_call_failed',
        stderr: 'Could not reach server at http://127.0.0.1:4099',
      });
    },
  });
  assert.strictEqual(await reader.session('ses_missing'), null, 'a session the runtime does not know is absent');
  await assert.rejects(() => reader.session('ses_unreadable'), /Could not reach server/, 'a failed read is thrown, not read as absence');

  console.log('opencode_bridge_test: ok');
})().catch((e) => { console.error(e); process.exit(1); });
