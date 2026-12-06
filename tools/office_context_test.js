'use strict';
const assert = require('assert');
const ctx = require('../office-context');
assert.strictEqual(ctx.OFFICE_ID, 'foundry');
assert.deepStrictEqual(ctx.PEER_OFFICES, ['harbor']);
assert(ctx.memoryNamespace('foundry','be') === 'foundry:be');
assert(ctx.isPeer('harbor') === true);
assert(ctx.isPeer('foundry') === false);
console.log('office_context tests pass (foundry)');
