'use strict';
/**
 * ui_degraded_check.js — the proof that the console needs no GPU.
 *
 * The console that ships is a DOM console. There is no canvas, no WebGL and
 * no scene anywhere in public/ — the retired JARVIS command centre and its
 * three.js renderer are gone. So the honest degraded promise is not "the
 * office still draws itself in 3D without a GPU"; it is "the office needs no
 * GPU at all, and still shows the office when the GPU is gone".
 *
 * This file proves that promise in a real browser. It blocks every WebGL
 * context before the page loads and counts the attempts, opens the console,
 * and asserts that:
 *
 *   - the office is reachable;
 *   - the console published its status surface;
 *   - the console mounted its content;
 *   - the console renders the office without a GPU: the home screen has
 *     panels, and the status surface says the office is live and connected;
 *   - the console asked for no GPU context: the blocked getContext counter is
 *     still zero and the document holds no <canvas> element;
 *   - and nothing was logged as an error — the console must not reach for a
 *     renderer it does not need.
 *
 * It does not start or stop the office: the office at http://127.0.0.1:9012
 * must already be running, and this script says so plainly when it is not.
 *
 * How to run it:
 *
 *   node tools/ui_degraded_check.js
 *
 * It exits non-zero when any assertion fails, so it can be used as a check.
 */

const http = require('http');
const { launchBrowser, openConsole } = require('./ui_browser.js');

const BASE_URL = (process.env.OFFICE_BASE_URL || 'http://127.0.0.1:9012').replace(/\/+$/, '');

/** The results of the run, in the order they were checked. */
const results = [];

/** Record one assertion and print its line. */
function assert(label, ok, detail) {
  results.push({ label, ok: !!ok, detail: detail || '' });
  const line = `${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`;
  console.log(line);
  return !!ok;
}

/**
 * Is the office answering?
 *
 * A plain GET of the console's own root. The office is a running service and
 * this script neither starts nor stops it.
 */
function probeOffice(baseUrl) {
  return new Promise((resolve) => {
    const req = http.get(`${baseUrl}/`, { timeout: 5000 }, (res) => {
      res.resume();
      resolve({ reachable: res.statusCode < 500, status: res.statusCode });
    });
    req.on('error', (e) => resolve({ reachable: false, status: 0, error: e.code || e.message }));
    req.on('timeout', () => { req.destroy(); resolve({ reachable: false, status: 0, error: 'timeout' }); });
  });
}

async function main() {
  // Everything the page logs as an error, collected apart so the summary can
  // say which kind it was.
  const errors = [];
  let browser = null;
  try {
    const probe = await probeOffice(BASE_URL);
    if (!probe.reachable) {
      assert('the office is reachable', false,
        `${BASE_URL} did not answer (${probe.error || `HTTP ${probe.status}`}). Start the office first — this script does not start it.`);
      return 1;
    }
    assert('the office is reachable', true, `${BASE_URL} answered HTTP ${probe.status}`);

    browser = await launchBrowser();
    const { page } = await openConsole(browser, {
      baseUrl: BASE_URL,
      onPage: async (p) => {
        // Block the GPU before the page navigates and count the attempts.
        // The console that ships is DOM-only, so the honest assertion is
        // that it never asks for a context at all — the counter has to stay
        // at zero. Every other context type still works, so the page is
        // otherwise ordinary.
        await p.addInitScript(() => {
          window.__glRequests = 0;
          const original = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (type) {
            const t = String(type == null ? '' : type).toLowerCase();
            if (t === 'webgl' || t === 'webgl2' || t === 'experimental-webgl') {
              window.__glRequests++;
              return null;
            }
            return original.apply(this, arguments);
          };
        });
        p.on('console', (msg) => {
          if (msg.type() !== 'error') return;
          const loc = typeof msg.location === 'function' ? (msg.location() || {}) : {};
          errors.push({ kind: 'console', text: String(msg.text() || '').slice(0, 300), url: loc.url || '' });
        });
        p.on('pageerror', (err) => {
          errors.push({ kind: 'page', text: String(err || '').slice(0, 300), url: '' });
        });
      },
    });

    // The console publishes its status surface only once its module has run.
    const published = await page
      .waitForFunction(() => typeof window.officeStatus === 'function', { timeout: 20000 })
      .then(() => true)
      .catch(() => false);
    assert('the console published its status surface', published,
      published ? 'window.officeStatus() is a function' : 'window.officeStatus never appeared');
    if (!published) return 1;

    // The console mounted its content: the content region exists and holds
    // at least one rendered child.
    await page.waitForFunction(() => {
      const el = document.getElementById('fdContent');
      return !!(el && el.children.length > 0);
    }, { timeout: 20000 }).catch(() => {});
    const mounted = await page.evaluate(() => {
      const el = document.getElementById('fdContent');
      return { exists: !!el, children: el ? el.children.length : 0 };
    }).catch(() => ({ exists: false, children: 0 }));
    assert('the console mounted its content', mounted.exists && mounted.children >= 1,
      `#fdContent holds ${mounted.children} child element(s)`);

    // The office renders without a GPU: the home screen has panels and the
    // status surface says the office is live and connected. The console
    // settles after its first sync, so the check waits rather than guessing.
    await page.waitForFunction(() => {
      try {
        const s = window.officeStatus();
        const panels = document.querySelectorAll('#fdContent .fd-panel').length;
        return panels >= 1 && !!(s && s.live && s.connected);
      } catch (e) {
        return false;
      }
    }, { timeout: 20000 }).catch(() => {});
    const rendered = await page.evaluate(() => {
      try {
        const s = window.officeStatus();
        return {
          panels: document.querySelectorAll('#fdContent .fd-panel').length,
          live: !!(s && s.live),
          connected: !!(s && s.connected),
        };
      } catch (e) {
        return { panels: 0, live: false, connected: false };
      }
    }).catch(() => ({ panels: 0, live: false, connected: false }));
    assert('the console renders the office without a GPU',
      rendered.panels >= 1 && rendered.live && rendered.connected,
      `#fdContent .fd-panel holds ${rendered.panels} element(s); live=${rendered.live}, connected=${rendered.connected}`);

    // The console never reached for a GPU: no blocked context request, and no
    // canvas element left in the document.
    const gpu = await page.evaluate(() => ({
      counted: typeof window.__glRequests === 'number',
      requests: Number(window.__glRequests) || 0,
      canvases: document.querySelectorAll('canvas').length,
    })).catch(() => ({ counted: false, requests: -1, canvases: -1 }));
    // A missing counter means the block never ran, and an unblocked GPU would
    // make this assertion meaningless — so an uncounted run fails.
    assert('the console asked for no GPU context',
      gpu.counted && gpu.requests === 0 && gpu.canvases === 0,
      `blocked WebGL getContext calls: ${gpu.requests}; <canvas> elements: ${gpu.canvases}`);

    // Nothing was logged as an error. A missing favicon is the browser's own
    // noise, not the console's, so it does not count.
    const real = errors.filter((e) => {
      if (e.kind === 'page') return true;
      if (/favicon\.ico(\?|$)/.test(e.url)) return false;
      return true;
    });
    assert('nothing was logged as an error', real.length === 0,
      real.length ? real.map((e) => `${e.kind}: ${e.text}`).join(' | ') : 'no console error, no page error');

    return results.every((r) => r.ok) ? 0 : 1;
  } catch (e) {
    assert('the degraded console could be opened', false, String(e && e.message ? e.message : e));
    return 1;
  } finally {
    if (browser) {
      try { await browser.close(); } catch (e) { /* the browser is gone either way */ }
    }
    const failed = results.filter((r) => !r.ok);
    console.log(`\n${results.length - failed.length}/${results.length} assertions passed` +
      (failed.length ? `, ${failed.length} failed` : ''));
  }
}

main().then((code) => {
  process.exitCode = code;
}).catch((e) => {
  console.log(`FAIL  the degraded check itself failed — ${e && e.message ? e.message : e}`);
  process.exitCode = 1;
});
