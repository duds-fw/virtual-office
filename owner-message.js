'use strict';
/**
 * owner-message.js — the Telegram HTML dialect of the owner channel.
 *
 * This module owns the TEXT RULES of the owner channel and knows nothing
 * about the board: no tasks, no sprints, no roles, no budget. It knows three
 * things:
 *
 *   1. which tags Telegram accepts, and which attributes each tag may carry;
 *   2. how to escape a value that came from the board, so it can be placed
 *      inside an HTML body;
 *   3. how to repair and clip a body that Telegram would otherwise reject.
 *
 * Why this is its own module: Telegram rejects the WHOLE message when it
 * meets an unescaped '&', '<' or '>'. A single task title containing '&'
 * used to cost the owner every message in that batch — silence, not a
 * mangled line. The composition sites (client.js, briefing.js,
 * provider-availability.js) escape board values with escapeHtml(); the
 * transport repairs and clips every body before it is sent.
 */

/**
 * The supported tags and the attributes each one may carry.
 * A tag outside this table is neutralised by sanitizeHtml().
 */
const TELEGRAM_TAGS = {
  b: [], strong: [], i: [], em: [], u: [], ins: [], s: [], strike: [], del: [],
  blockquote: [], 'tg-spoiler': [],
  span: ['class'], code: ['class'], pre: ['class'],
  a: ['href', 'title'],
  'tg-emoji-custom-emoji': ['custom-emoji-id'],
};

/** The entities Telegram understands. Anything else after '&' is text. */
const KNOWN_ENTITIES = ['&amp;', '&lt;', '&gt;', '&quot;', '&#123;', '&#x1F;'];

/**
 * Escape a value for use inside an HTML body.
 * '&' first, then '<', then '>' — the order matters, otherwise the
 * ampersands of the escapes would be escaped again.
 */
function escapeHtml(value) {
  const s = String(value == null ? '' : value);
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** The known entity starting at i, or null. */
function matchEntity(s, i) {
  for (const e of KNOWN_ENTITIES) if (s.startsWith(e, i)) return e;
  return null;
}

/** Escape the '&' of a text that already holds entities, keeping them. */
function escapeBareAmp(text) {
  let out = '';
  let i = 0;
  while (i < text.length) {
    if (text[i] === '&') {
      const ent = matchEntity(text, i);
      if (ent) { out += ent; i += ent.length; continue; }
      out += '&amp;';
      i += 1;
      continue;
    }
    out += text[i];
    i += 1;
  }
  return out;
}

/**
 * Parse a tag at position i.
 * Returns null when the '<' does not start a supported tag — the caller
 * then escapes it as text.
 */
function parseTag(s, i) {
  if (s[i] !== '<') return null;
  let j = i + 1;
  let closing = false;
  if (s[j] === '/') { closing = true; j += 1; }
  const nameMatch = /^[A-Za-z0-9_-]+/.exec(s.slice(j));
  if (!nameMatch) return null;
  const name = nameMatch[0];
  if (!Object.prototype.hasOwnProperty.call(TELEGRAM_TAGS, name)) return null;
  j += name.length;
  const allowed = TELEGRAM_TAGS[name];

  if (closing) {
    while (s[j] === ' ' || s[j] === '\t' || s[j] === '\n') j += 1;
    if (s[j] !== '>') return null;
    return { name, closing, end: j + 1 };
  }

  for (;;) {
    while (s[j] === ' ' || s[j] === '\t' || s[j] === '\n') j += 1;
    if (j >= s.length) return null;
    if (s[j] === '>') return { name, closing, end: j + 1 };
    const attrMatch = /^[A-Za-z0-9_-]+/.exec(s.slice(j));
    if (!attrMatch) return null;
    const attr = attrMatch[0];
    if (!allowed.includes(attr)) return null;
    j += attr.length;
    const beforeEq = j;
    while (s[j] === ' ' || s[j] === '\t' || s[j] === '\n') j += 1;
    if (s[j] !== '=') { j = beforeEq; continue; }
    j += 1;
    while (s[j] === ' ' || s[j] === '\t' || s[j] === '\n') j += 1;
    const quote = s[j];
    if (quote === '"' || quote === "'") {
      const close = s.indexOf(quote, j + 1);
      if (close === -1) return null;
      j = close + 1;
    } else {
      j += /^[^\s>]*/.exec(s.slice(j))[0].length;
    }
  }
}

/**
 * The text of a tag, safe to copy: a bare '&' and a '<' inside an
 * attribute value would make Telegram reject the whole body.
 */
function renderTag(s, tag) {
  const inner = s.slice(tag.at + 1, tag.end - 1);
  return '<' + escapeBareAmp(inner).replace(/</g, '&lt;') + '>';
}

/**
 * Repair an HTML body so Telegram accepts it.
 *
 * Known tags are kept; unknown tags and stray characters become text;
 * a closing tag that does not match the tag on top of the stack is
 * neutralised; every tag left open at the end is closed.
 */
function sanitizeHtml(body) {
  const s = String(body == null ? '' : body);
  let out = '';
  const stack = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === '&') {
      const ent = matchEntity(s, i);
      if (ent) { out += ent; i += ent.length; continue; }
      out += '&amp;';
      i += 1;
      continue;
    }
    if (ch === '<') {
      const tag = parseTag(s, i);
      if (tag) {
        tag.at = i;
        const text = renderTag(s, tag);
        if (tag.closing) {
          if (stack.length && stack[stack.length - 1] === tag.name) {
            out += text;
            stack.pop();
          } else {
            // A closing tag that matches nothing is text, not markup.
            out += '&lt;' + s.slice(i + 1, tag.end - 1) + '&gt;';
          }
        } else {
          out += text;
          stack.push(tag.name);
        }
        i = tag.end;
        continue;
      }
      out += '&lt;';
      i += 1;
      continue;
    }
    if (ch === '>') { out += '&gt;'; i += 1; continue; }
    out += ch;
    i += 1;
  }
  for (let k = stack.length - 1; k >= 0; k--) out += `</${stack[k]}>`;
  return out;
}

/** The closing tags for a stack, in reverse order. */
function closeTags(stack) {
  let out = '';
  for (let i = stack.length - 1; i >= 0; i--) out += `</${stack[i]}>`;
  return out;
}

/** How many characters the closing tags of a stack need. */
function closingLength(stack) {
  let n = 0;
  for (const t of stack) n += t.length + 3;
  return n;
}

/**
 * Cut a body to at most `limit` characters without breaking it.
 *
 * The cut is placed on a boundary that is neither inside a tag nor inside
 * an entity, and the tags still open at that point are closed. A body cut
 * in half is a body Telegram throws away.
 */
function clipHtml(body, limit) {
  const lim = Math.max(0, Number(limit) || 0);
  const s = sanitizeHtml(body);
  if (s.length <= lim) return s;

  const bounds = [];
  let stack = [];
  let i = 0;
  const mark = (pos) => bounds.push({ pos, stack: stack.slice() });
  while (i < s.length) {
    const ch = s[i];
    if (ch === '&') {
      const ent = matchEntity(s, i);
      if (ent) { i += ent.length; mark(i); continue; }
      i += 1;
      continue;
    }
    if (ch === '<') {
      const tag = parseTag(s, i);
      if (tag) {
        i = tag.end;
        if (tag.closing) {
          const at = stack.lastIndexOf(tag.name);
          if (at !== -1) stack.length = at;
        } else {
          stack.push(tag.name);
        }
        mark(i);
        continue;
      }
      i += 1;
      continue;
    }
    i += 1;
    mark(i);
  }

  let best = null;
  for (const b of bounds) {
    if (b.pos + closingLength(b.stack) > lim) continue;
    if (!best || b.pos > best.pos) best = b;
  }
  if (!best) return '';
  return s.slice(0, best.pos) + closeTags(best.stack);
}

module.exports = { escapeHtml, sanitizeHtml, clipHtml, TELEGRAM_TAGS };
