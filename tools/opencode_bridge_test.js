'use strict';
// opencode_bridge_test.js — a new employee session is filed in the office's
// own tree. The OpenCode runtime is shared and its cwd does not decide the
// session's project, so the bridge must send the directory itself.
const assert = require('assert');
const path = require('path');
const { createOpencodeBridge } = require(path.join(__dirname, '..', 'opencode-bridge.js'));

(async () => {
  const calls = [];
  const bridge = createOpencodeBridge({
    cwd: '/home/stocks/virtual-office',
    run: async (args) => {
      calls.push(args);
      if (args[0] === 'session.create') return { data: { id: 'ses_test', metadata: {} } };
      throw new Error(`unexpected call: ${args[0]}`);
    },
  });
  assert.strictEqual(bridge.directory, '/home/stocks/virtual-office', 'the bridge names the office directory');
  await bridge.createSession({ employeeId: 'orch', title: 'test' });
  const create = calls.find((a) => a[0] === 'session.create');
  const body = JSON.parse(create[create.indexOf('--data') + 1]);
  assert.deepStrictEqual(body.location, { directory: '/home/stocks/virtual-office' }, 'the session is created in the office tree');
  console.log('opencode_bridge_test: ok');
})().catch((e) => { console.error(e); process.exit(1); });
