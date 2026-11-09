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
 *     answered with 413 and `payload_too_large`, the fetch resolves, and no
 *     unhandled rejection is raised;
 *   - a body under the cap is answered as it always was, not with 413;
 *   - a request that declares a Content-Length over the cap is refused with
 *     the same 413, on the declaration, before a body byte is sent;
 *   - the office is still answering after all of that.
 *
 * The office's own API serves the requests, in this process: a second office
 * process would keep its own copy of the board. The board is scratch.
 */

const fs = require('fs');
const net = require('net');
const path = require('path');

const ROOT = path.join(__dirname, '..');

const { prepareState } = require('./test-state');
// The board is scratch: the harness must not empty the office's live book.
const STATE = prepareState('/tmp/agency-body-cap-harness');

const office = require(path.join(ROOT, 'server.js'));

/** The office's body cap, in bytes. */
const CAP = 1_000_000;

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

/**
 * An oversize body as JSON, sent in pieces.
 *
 * A stream body is sent with chunked transfer encoding, so no length is
 * declared and the cap can only be enforced on the bytes that arrive.
 */
function oversizeStream() {
  const json = JSON.stringify({ title: 'x'.repeat(2 * CAP) });
  const pieces = [];
  for (let i = 0; i < json.length; i += 64 * 1024) pieces.push(json.slice(i, i + 64 * 1024));
  let at = 0;
  return new ReadableStream({
    pull(controller) {
      if (at >= pieces.length) { controller.close(); return; }
      controller.enqueue(new TextEncoder().encode(pieces[at]));
      at += 1;
    },
  });
}

/** The body of a chunked HTTP response, as text. */
function dechunk(body) {
  let out = '';
  let rest = body;
  for (;;) {
    const at = rest.indexOf('\r\n');
    if (at === -1) return null;
    const size = parseInt(rest.slice(0, at), 16);
    if (!Number.isFinite(size)) return null;
    if (size === 0) return out;
    const start = at + 2;
    out += rest.slice(start, start + size);
    rest = rest.slice(start + size + 2);
  }
}

/**
 * A request that declares a Content-Length over the cap and sends no body at
 * all: the office must refuse it on the declaration.
 *
 * A raw socket is used because a client library will not send a body that
 * does not match its own declared length, and the point of the check is that
 * the office answers before a single body byte arrives.
 */
function declaredOversize(port) {
  return new Promise((resolve) => {
    const socket = net.connect(port, '127.0.0.1', () => {
      socket.write(
        'POST /api/agency/task HTTP/1.1\r\n' +
        `Host: 127.0.0.1:${port}\r\n` +
        `X-Agency-Token: ${ownerToken()}\r\n` +
        'Content-Type: application/json\r\n' +
        `Content-Length: ${CAP + 1}\r\n` +
        '\r\n'
      );
      // The body is never sent: the office must answer on the declaration.
    });
    let raw = '';
    let finished = false;
    const guard = setTimeout(() => done(), 5000);
    const done = () => {
      if (finished) return;
      finished = true;
      clearTimeout(guard);
      socket.destroy();
      const head = raw.split('\r\n\r\n')[0] || '';
      const status = Number((head.match(/^HTTP\/1\.1 (\d+)/) || [])[1] || 0);
      const at = raw.indexOf('\r\n\r\n');
      let json = null;
      if (at !== -1) {
        const body = raw.slice(at + 4);
        const text = /transfer-encoding:\s*chunked/i.test(raw.slice(0, at)) ? dechunk(body) : body;
        if (text !== null) { try { json = JSON.parse(text); } catch (e) { json = null; } }
      }
      resolve({ status, json });
    };
    socket.on('data', (c) => {
      raw += c.toString('utf8');
      const at = raw.indexOf('\r\n\r\n');
      if (at === -1) return;
      const head = raw.slice(0, at);
      const body = raw.slice(at + 4);
      const len = Number((head.match(/Content-Length:\s*(\d+)/i) || [])[1] || 0);
      const chunked = /transfer-encoding:\s*chunked/i.test(head);
      if (chunked ? body.includes('0\r\n\r\n') : (len ? body.length >= len : false)) done();
    });
    socket.on('error', done);
    socket.on('close', done);
  });
}

(async () => {
  office.initCredentialStore();
  await new Promise((resolve) => office.server.listen(0, '127.0.0.1', resolve));
  const port = office.server.address().port;
  const base = `http://127.0.0.1:${port}`;

  console.log('\nAn oversize body is refused with a status, not a reset');

  // An unhandled rejection takes the office down, so one is a failure of the
  // trust boundary even when the client saw its 413.
  const rejections = [];
  const onRejection = (reason) => rejections.push(reason);
  process.on('unhandledRejection', onRejection);

  let res = null;
  let thrown = null;
  try {
    res = await fetch(`${base}/api/agency/task`, {
      method: 'POST',
      headers: headers(),
      body: oversizeStream(),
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

  await new Promise((resolve) => setTimeout(resolve, 100));
  process.off('unhandledRejection', onRejection);
  check('the refusal raised no unhandled rejection', rejections.length === 0,
    rejections.map((r) => (r && r.message) || String(r)).join('; '));

  console.log('\nA declared length over the cap is refused on the declaration');

  const declared = await declaredOversize(port);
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
    body: JSON.stringify({ title: 'a task under the cap' }),
  });
  check('a small body is not answered with 413',
    small.status !== 413 && small.status >= 200 && small.status < 500,
    String(small.status));

  console.log('\nThe office is still answering');

  const state = await fetch(`${base}/api/agency/state`, { headers: headers() });
  check('the office still answers GET /api/agency/state with 200', state.status === 200,
    String(state.status));

  if (typeof office.server.closeAllConnections === 'function') office.server.closeAllConnections();
  await new Promise((resolve) => office.server.close(resolve));
  fs.rmSync(STATE, { recursive: true, force: true });
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
