'use strict';
/**
 * Verifies the request-body trust boundary of the office's own API.
 *
 * The cap is a limit on bytes that crossed the socket, so it is enforced on
 * the bytes as they arrive — not on a body that was buffered first. A body
 * over the cap is refused with HTTP 413 and the office's own error shape, and
 * the request is settled: the client reads a status, not a connection reset.
 *
 *   - an oversize body sent with chunked transfer encoding (no declared
 *     length, so the cap can only be checked on the arriving bytes) is
 *     answered with 413 and `payload_too_large`, and the fetch resolves;
 *   - a request that declares a Content-Length over the cap is refused with
 *     the same 413, on the declaration;
 *   - a body under the cap is answered as it always was, not with 413;
 *   - the office is still answering after all of that.
 *
 * The office's own API serves the requests, in this process: a second office
 * process would keep its own copy of the board. The board is scratch.
 */

const fs = require('fs');
const http = require('http');
const path = require('path');

const ROOT = path.join(__dirname, '..');

const { prepareState } = require('./test-state');
// The board is scratch: the harness must not empty the office's live book.
const STATE = prepareState('/tmp/agency-body-cap-harness');

const office = require(path.join(ROOT, 'server.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/** The owner's credential of the scratch office; the store writes it on first start. */
function ownerToken() {
  return `owner.${fs.readFileSync(path.join(STATE, 'owner.secret'), 'utf8').trim()}`;
}

function headers() {
  return { 'X-Agency-Token': ownerToken(), 'Content-Type': 'application/json' };
}

/** A body that is over the cap, as raw bytes. */
function oversizeBody() {
  return JSON.stringify({ title: 'x'.repeat(2_000_000) });
}

/** A body that is under the cap. */
function smallBody() {
  return JSON.stringify({ title: 'a task under the cap' });
}

/**
 * A request that declares a Content-Length over the cap and sends almost
 * nothing: the office must refuse it on the declaration.
 */
function declaredOversize(port) {
  return new Promise((resolve) => {
    const req = http.request({
      host: '127.0.0.1',
      port,
      method: 'POST',
      path: '/api/agency/task',
      headers: { ...headers(), 'Content-Length': String(2_000_000) },
    });
    req.on('response', (res) => {
      let raw = '';
      res.on('data', (c) => { raw += c; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(raw); } catch (e) { json = null; }
        resolve({ status: res.statusCode, json, settled: true });
      });
    });
    req.on('error', (e) => resolve({ status: 0, json: null, settled: false, error: e.message }));
    req.end('{"title":"short');
  });
}

(async () => {
  office.initCredentialStore();
  await new Promise((resolve) => office.server.listen(0, '127.0.0.1', resolve));
  const port = office.server.address().port;
  const base = `http://127.0.0.1:${port}`;

  console.log('\nAn oversize body is refused with a status, not a reset');

  // Chunked: no declared length, so the cap can only be checked on the
  // bytes that arrive.
  const chunked = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(oversizeBody()));
      controller.close();
    },
  });
  let res = null;
  let thrown = null;
  try {
    res = await fetch(`${base}/api/agency/task`, {
      method: 'POST',
      headers: headers(),
      body: chunked,
      duplex: 'half',
    });
  } catch (e) {
    thrown = e;
  }
  check('the request settles instead of resetting the connection', thrown === null,
    thrown ? `${thrown.name}: ${thrown.message}` : '');
  check('an oversize body is answered with 413', res && res.status === 413,
    res ? String(res.status) : 'no response');
  let json = null;
  try { json = res ? await res.json() : null; } catch (e) { json = null; }
  check('the answer carries the office error shape with payload_too_large',
    json && json.ok === false && json.error && json.error.code === 'payload_too_large',
    JSON.stringify(json));

  console.log('\nA declared length over the cap is refused on the declaration');

  const declared = await declaredOversize(port);
  check('the declared oversize request settles', declared.settled === true,
    declared.error || 'connection broken');
  check('a declared oversize body is answered with 413', declared.status === 413,
    String(declared.status));
  check('the declared oversize answer carries payload_too_large',
    declared.json && declared.json.ok === false &&
    declared.json.error && declared.json.error.code === 'payload_too_large',
    JSON.stringify(declared.json));

  console.log('\nA body under the cap is answered as it always was');

  const small = await fetch(`${base}/api/agency/task`, {
    method: 'POST',
    headers: headers(),
    body: smallBody(),
  });
  check('a small body is not answered with 413', small.status !== 413, String(small.status));

  console.log('\nThe office is still answering');

  const state = await fetch(`${base}/api/agency/state`, { headers: headers() });
  check('the office still answers GET /api/agency/state with 200', state.status === 200,
    String(state.status));

  await new Promise((resolve) => office.server.close(resolve));
  fs.rmSync(STATE, { recursive: true, force: true });
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
