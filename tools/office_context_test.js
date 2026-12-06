'use strict';
const assert = require('assert');
const ctx = require('../office-context');
assert.strictEqual(ctx.OFFICE_ID, 'harbor');
assert.deepStrictEqual(ctx.PEER_OFFICES, ['foundry']);
assert(ctx.isPeer('foundry') === true);
console.log('office_context tests pass (harbor)');
