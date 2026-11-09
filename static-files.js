'use strict';
/**
 * static-files.js — the one rule that decides whether a request names a
 * console asset.
 *
 * The console's static handler used to join the request path onto the public
 * directory and ask whether the result started with that directory. That test
 * is wrong in three ways: a path that does not decode crashed the handler, a
 * sibling directory whose name begins with the public directory's name
 * ("public-secret" next to "public") passed the prefix test, and any file
 * inside the tree was served — dotfiles and source maps included.
 *
 * This module owns that decision. It answers one question: does this request
 * name a file of the console's own? The answer is the absolute path of that
 * file, or null when the request must be refused.
 *
 * The rules, in the order they are applied:
 *   1. the pathname must decode
 *   2. "/" is the console page itself
 *   3. the resolved path must stay inside the public root (path.relative, so
 *      a sibling directory sharing the root's name prefix is refused too)
 *   4. no path component may start with "." (no dotfiles, no .git, no .env)
 *   5. the extension must be one the console loads
 *   6. the file must exist and be a regular file
 *   7. the file's real path must still be inside the public root, so a
 *      symlink cannot point out of the tree
 */

/** The file extensions the console actually loads. */
const fs = require('fs');
const path = require('path');

/** The file extensions the console actually loads. */
const ASSET_EXTENSIONS = new Set([
  '.html', '.js', '.css', '.svg', '.png', '.jpg', '.jpeg',
  '.webp', '.gif', '.ico', '.webmanifest',
]);

/** True when `rel` leaves the directory it was computed against. */
function escapes(rel) {
  if (!rel) return true;
  if (path.isAbsolute(rel)) return true;
  return rel === '..' || rel.startsWith('..' + path.sep);
}

/**
 * Resolve a request path to a console asset.
 *
 * @param {string} publicRoot  the directory that holds the console's files
 * @param {string} requestPathname  the path from the request, still encoded
 * @returns {string|null} the absolute path of the file to serve, or null
 */
function resolveStaticFile(publicRoot, requestPathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(String(requestPathname || ''));
  } catch (e) {
    // A path that does not decode names nothing.
    return null;
  }
  if (decoded === '/') decoded = '/index.html';

  const root = path.resolve(publicRoot);
  const candidate = path.join(root, decoded);

  // Containment: the resolved path must be the root or below it. path.relative
  // is what refuses "public-secret" next to "public", which a prefix test on
  // the string would let through.
  if (escapes(path.relative(root, candidate))) return null;

  // No component may be a dotfile.
  const parts = decoded.split('/').filter(Boolean);
  if (parts.some((part) => part.startsWith('.'))) return null;

  // Only the console's own asset types are served.
  if (!ASSET_EXTENSIONS.has(path.extname(candidate).toLowerCase())) return null;

  // The file must be there, and it must be a file.
  let stat;
  try {
    stat = fs.statSync(candidate);
  } catch (e) {
    return null;
  }
  if (!stat.isFile()) return null;

  // A symlink may point anywhere, so the real path is checked against the real
  // path of the root.
  let realRoot;
  let realFile;
  try {
    realRoot = fs.realpathSync(root);
    realFile = fs.realpathSync(candidate);
  } catch (e) {
    return null;
  }
  if (escapes(path.relative(realRoot, realFile))) return null;

  return candidate;
}

module.exports = { resolveStaticFile };
